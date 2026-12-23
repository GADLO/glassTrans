/**
 * glassTrans service worker.
 *
 * Every outbound translation request lives here. content scripts and the
 * popup are deliberately kept off the network: in MV3 only the extension
 * origin can make cross-origin requests without the host page's CORS rules.
 */

import {
  API_KEYS_KEY,
  DEEPSEEK_BASE_URL,
  DEEPSEEK_MODELS,
  DEFAULT_SETTINGS,
  ENGINES,
  ENGINE_IDS,
  LANGUAGES,
  MAX_TEXT_LENGTH,
  SELECTION_MODES,
  SETTINGS_KEY,
  TRANSLATION_TIMEOUT_MS,
  MESSAGE,
  detectLanguageFromLocale,
  getLanguage,
  normalizeBubbleGlass,
} from './shared/constants.js';

const CONTEXT_MENU_ID = 'glasstrans:translate-selection';

class TranslationError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = 'TranslationError';
    this.code = options.code || 'TRANSLATION_FAILED';
    this.retryable = options.retryable !== false;
  }
}

/* -------------------------------------------------------------------------- */
/* Storage                                                                    */
/* -------------------------------------------------------------------------- */

async function readRawSettings() {
  try {
    const result = await chrome.storage.local.get(SETTINGS_KEY);
    return result[SETTINGS_KEY] && typeof result[SETTINGS_KEY] === 'object'
      ? result[SETTINGS_KEY]
      : {};
  } catch {
    return {};
  }
}

function normalizeSettings(raw) {
  const merged = { ...DEFAULT_SETTINGS, ...raw };
  if (!LANGUAGES.some((language) => language.code === merged.targetLang)) {
    merged.targetLang = DEFAULT_SETTINGS.targetLang;
  }
  if (!ENGINES.some((engine) => engine.id === merged.engine)) {
    merged.engine = DEFAULT_SETTINGS.engine;
  }
  if (!Object.values(SELECTION_MODES).includes(merged.selectionMode)) {
    merged.selectionMode = DEFAULT_SETTINGS.selectionMode;
  }
  if (typeof merged.openaiBaseUrl !== 'string' || !merged.openaiBaseUrl.trim()) {
    merged.openaiBaseUrl = DEFAULT_SETTINGS.openaiBaseUrl;
  }
  if (typeof merged.openaiModel !== 'string' || !merged.openaiModel.trim()) {
    merged.openaiModel = DEFAULT_SETTINGS.openaiModel;
  }
  if (!DEEPSEEK_MODELS.some((model) => model.id === merged.deepseekModel)) {
    merged.deepseekModel = DEFAULT_SETTINGS.deepseekModel;
  }
  merged.bubbleGlass = normalizeBubbleGlass(merged.bubbleGlass);
  return merged;
}

async function readSettings() {
  const stored = await readRawSettings();
  const normalized = normalizeSettings(stored);
  const needsWrite =
    !stored.targetLang ||
    stored.targetLang !== normalized.targetLang ||
    !stored.engine ||
    stored.engine !== normalized.engine ||
    !stored.selectionMode ||
    stored.selectionMode !== normalized.selectionMode ||
    !stored.openaiBaseUrl ||
    stored.openaiBaseUrl !== normalized.openaiBaseUrl ||
    !stored.openaiModel ||
    stored.openaiModel !== normalized.openaiModel;

  if (needsWrite) {
    await chrome.storage.local.set({ [SETTINGS_KEY]: normalized });
  }
  return normalized;
}

async function saveSettings(settings) {
  const normalized = normalizeSettings(settings);
  await chrome.storage.local.set({ [SETTINGS_KEY]: normalized });
  return normalized;
}

async function readApiKeys() {
  try {
    const result = await chrome.storage.local.get(API_KEYS_KEY);
    const keys = result[API_KEYS_KEY];
    return keys && typeof keys === 'object' ? keys : {};
  } catch {
    return {};
  }
}

async function initializeDefaults() {
  const stored = await readRawSettings();
  if (!stored.targetLang || !stored.engine) {
    const locale = chrome.i18n?.getUILanguage?.() || 'en';
    await saveSettings({
      ...normalizeSettings(stored),
      targetLang: stored.targetLang || detectLanguageFromLocale(locale),
    });
  } else {
    await readSettings();
  }
}

/* -------------------------------------------------------------------------- */
/* Permissions and engine readiness                                           */
/* -------------------------------------------------------------------------- */

function normalizeBaseUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'https:' && !isLocalHttpUrl(url)) return '';
    return url.toString().replace(/\/+$/, '');
  } catch {
    return '';
  }
}

function isLocalHttpUrl(url) {
  return (
    url.protocol === 'http:' &&
    (url.hostname === 'localhost' || url.hostname === '127.0.0.1')
  );
}

function originPatternForUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && !isLocalHttpUrl(url)) return '';
    return `${url.origin}/*`;
  } catch {
    return '';
  }
}

async function hasHostPermission(originPattern) {
  if (!originPattern) return true;
  try {
    return await chrome.permissions.contains({ origins: [originPattern] });
  } catch {
    return false;
  }
}

async function getEngineStatuses(settings, keys) {
  const openaiBaseUrl = normalizeBaseUrl(settings.openaiBaseUrl);
  const openaiOrigin = originPatternForUrl(openaiBaseUrl);
  const openaiPermission = await hasHostPermission(openaiOrigin);
  const deepseekOrigin = originPatternForUrl(DEEPSEEK_BASE_URL);
  const deepseekPermission = await hasHostPermission(deepseekOrigin);

  return {
    [ENGINE_IDS.FREE]: true,
    [ENGINE_IDS.DEEPL]: Boolean(String(keys.deepl || '').trim()),
    [ENGINE_IDS.DEEPSEEK]: Boolean(
      String(keys.deepseek || '').trim() &&
      DEEPSEEK_MODELS.some((model) => model.id === settings.deepseekModel) &&
      deepseekPermission
    ),
    [ENGINE_IDS.OPENAI]: Boolean(
      String(keys.openaiCompatible || '').trim() &&
      openaiBaseUrl &&
      String(settings.openaiModel || '').trim() &&
      openaiPermission
    ),
  };
}

async function getPopupState() {
  const keys = await readApiKeys();
  let settings = await readSettings();
  const engines = await getEngineStatuses(settings, keys);
  let changed = false;

  if (
    (settings.engine === ENGINE_IDS.DEEPL && !engines[ENGINE_IDS.DEEPL]) ||
    (settings.engine === ENGINE_IDS.DEEPSEEK && !engines[ENGINE_IDS.DEEPSEEK]) ||
    (settings.engine === ENGINE_IDS.OPENAI && !engines[ENGINE_IDS.OPENAI])
  ) {
    settings = await saveSettings({ ...settings, engine: ENGINE_IDS.FREE });
    changed = true;
  }

  return {
    targetLang: settings.targetLang,
    engine: settings.engine,
    selectionMode: settings.selectionMode,
    openaiBaseUrl: settings.openaiBaseUrl,
    openaiModel: settings.openaiModel,
    deepseekModel: settings.deepseekModel,
    engines,
    changed,
  };
}

/* -------------------------------------------------------------------------- */
/* Network helpers                                                            */
/* -------------------------------------------------------------------------- */

async function fetchWithTimeout(url, options = {}, timeoutMs = TRANSLATION_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeout = Math.max(1000, Math.min(timeoutMs, 60000));
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new TranslationError('翻译超时，请检查网络后重试。', {
        code: 'TIMEOUT',
        retryable: true,
      });
    }
    throw new TranslationError('网络连接失败，请检查网络后重试。', {
      code: 'NETWORK_ERROR',
      retryable: true,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function readResponsePayload(response) {
  const raw = await response.text();
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function providerHttpError(provider, status, payload) {
  const detail =
    payload && typeof payload === 'object'
      ? String(payload.message || payload.error?.message || '')
      : '';
  const suffix = detail ? ` (${detail.slice(0, 120)})` : '';

  if (status === 401 || status === 403) {
    return new TranslationError(`${provider} API Key 无效或权限不足，请检查设置。`, {
      code: 'AUTH_ERROR',
      retryable: false,
    });
  }
  if (status === 456) {
    return new TranslationError('DeepL 本月翻译额度已用完，请稍后重试或切换引擎。', {
      code: 'QUOTA_EXCEEDED',
      retryable: false,
    });
  }
  if (status === 429) {
    return new TranslationError(`${provider} 请求过于频繁或额度已用完，请稍后重试。`, {
      code: 'RATE_LIMITED',
      retryable: true,
    });
  }
  if (status >= 500) {
    return new TranslationError(`${provider} 服务暂时不可用，请稍后重试。${suffix}`, {
      code: 'PROVIDER_UNAVAILABLE',
      retryable: true,
    });
  }
  return new TranslationError(`${provider} 请求失败（HTTP ${status}）。${suffix}`, {
    code: 'PROVIDER_ERROR',
    retryable: true,
  });
}

async function requestJson(url, options, provider, timeoutMs) {
  const response = await fetchWithTimeout(url, options, timeoutMs);
  const payload = await readResponsePayload(response);
  if (!response.ok) {
    throw providerHttpError(provider, response.status, payload);
  }
  return payload;
}

/* -------------------------------------------------------------------------- */
/* Free engine: Google web endpoint, then MyMemory as a fallback              */
/* -------------------------------------------------------------------------- */

function splitText(text, maxLength) {
  if (text.length <= maxLength) return [text];
  const chunks = [];
  let remaining = text;

  while (remaining.length > maxLength) {
    const windowText = remaining.slice(0, maxLength);
    const candidates = [
      windowText.lastIndexOf('\n'),
      windowText.lastIndexOf('。'),
      windowText.lastIndexOf('！'),
      windowText.lastIndexOf('？'),
      windowText.lastIndexOf('. '),
      windowText.lastIndexOf('! '),
      windowText.lastIndexOf('? '),
      windowText.lastIndexOf('，'),
      windowText.lastIndexOf(', '),
      windowText.lastIndexOf(' '),
    ];
    const best = Math.max(...candidates);
    const cut = best > maxLength * 0.55 ? best + 1 : maxLength;
    chunks.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut);
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

function detectSourceLanguage(text) {
  if (/[\u3040-\u30ff]/.test(text)) return 'ja';
  if (/[\uac00-\ud7af]/.test(text)) return 'ko';
  if (/[\u0400-\u04ff]/.test(text)) return 'ru';
  if (/[\u0600-\u06ff]/.test(text)) return 'ar';
  if (/[\u0e00-\u0e7f]/.test(text)) return 'th';
  if (/[\u4e00-\u9fff]/.test(text)) return 'zh-CN';
  if (/[\u0900-\u097f]/.test(text)) return 'hi';
  return 'en';
}

async function translateWithGoogle(text, targetLanguage, deadline) {
  const chunks = splitText(text, 3600);
  const translatedChunks = [];
  let sourceLanguage = '';

  for (const chunk of chunks) {
    const remaining = deadline - Date.now();
    if (remaining < 900) {
      throw new TranslationError('翻译超时，请重试。', {
        code: 'TIMEOUT',
        retryable: true,
      });
    }

    const url =
      'https://translate.googleapis.com/translate_a/single' +
      `?client=gtx&sl=auto&tl=${encodeURIComponent(targetLanguage.google)}` +
      `&dt=t&q=${encodeURIComponent(chunk)}`;

    const data = await requestJson(
      url,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        cache: 'no-store',
      },
      'Google 翻译',
      Math.min(6000, remaining)
    );

    if (!Array.isArray(data?.[0])) {
      throw new TranslationError('免费翻译服务返回了无法识别的结果。', {
        code: 'INVALID_RESPONSE',
        retryable: true,
      });
    }

    const translated = data[0]
      .map((segment) => (Array.isArray(segment) ? segment[0] || '' : ''))
      .join('')
      .trim();

    if (!translated) {
      throw new TranslationError('免费翻译服务没有返回译文。', {
        code: 'EMPTY_RESPONSE',
        retryable: true,
      });
    }

    translatedChunks.push(translated);
    if (!sourceLanguage && typeof data[2] === 'string') {
      sourceLanguage = data[2];
    }
  }

  return {
    translation: translatedChunks.join(''),
    provider: 'Google',
    detectedSourceLang: sourceLanguage || undefined,
  };
}

async function translateWithMyMemory(text, targetLanguage, deadline) {
  const target = targetLanguage.myMemory;
  let source = detectSourceLanguage(text);

  if (source === target) {
    return {
      translation: text,
      provider: '直通',
      detectedSourceLang: source,
    };
  }
  if (source === 'zh-TW') source = 'zh-CN';

  const chunks = splitText(text, 460);
  const translatedChunks = [];

  for (const chunk of chunks) {
    const remaining = deadline - Date.now();
    if (remaining < 900) {
      throw new TranslationError('翻译超时，请重试。', {
        code: 'TIMEOUT',
        retryable: true,
      });
    }

    const url =
      'https://api.mymemory.translated.net/get' +
      `?q=${encodeURIComponent(chunk)}&langpair=${encodeURIComponent(`${source}|${target}`)}`;
    const data = await requestJson(
      url,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        cache: 'no-store',
      },
      'MyMemory',
      Math.min(4500, remaining)
    );

    const translated = String(data?.responseData?.translatedText || '').trim();
    if (
      !translated ||
      /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR/i.test(translated)
    ) {
      throw new TranslationError('免费翻译服务暂时不可用，请稍后重试。', {
        code: 'FREE_ENGINE_UNAVAILABLE',
        retryable: true,
      });
    }
    translatedChunks.push(translated);
  }

  return {
    translation: translatedChunks.join(''),
    provider: 'MyMemory',
    detectedSourceLang: source,
  };
}

async function translateWithFree(text, targetLanguage) {
  const deadline = Date.now() + TRANSLATION_TIMEOUT_MS;
  let firstError;

  const order =
    text.length <= 460 ? ['mymemory', 'google'] : ['google', 'mymemory'];

  for (const provider of order) {
    if (Date.now() > deadline - 700 && provider === order[1]) break;

    try {
      if (provider === 'mymemory') {
        return await translateWithMyMemory(text, targetLanguage, deadline);
      }
      return await translateWithGoogle(text, targetLanguage, deadline);
    } catch (error) {
      firstError = firstError || error;
    }
  }

  if (firstError instanceof TranslationError && !firstError.retryable) {
    throw firstError;
  }
  throw new TranslationError('免费翻译服务暂时不可用，请稍后重试。', {
    code: 'FREE_ENGINE_UNAVAILABLE',
    retryable: true,
  });
}

/* -------------------------------------------------------------------------- */
/* BYOK engines                                                               */
/* -------------------------------------------------------------------------- */

async function translateWithDeepL(text, targetLanguage, keys) {
  const key = String(keys.deepl || '').trim();
  if (!key) {
    throw new TranslationError('DeepL 尚未配置 API Key，请前往设置。', {
      code: 'ENGINE_NOT_CONFIGURED',
      retryable: false,
    });
  }

  const endpoint = key.endsWith(':fx')
    ? 'https://api-free.deepl.com/v2/translate'
    : 'https://api.deepl.com/v2/translate';

  const data = await requestJson(
    endpoint,
    {
      method: 'POST',
      headers: {
        Authorization: `DeepL-Auth-Key ${key}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        text: [text],
        target_lang: targetLanguage.deepL,
        preserve_formatting: true,
      }),
      credentials: 'omit',
      cache: 'no-store',
    },
    'DeepL',
    TRANSLATION_TIMEOUT_MS
  );

  const translation = data?.translations?.[0]?.text;
  if (!translation) {
    throw new TranslationError('DeepL 没有返回译文，请重试。', {
      code: 'EMPTY_RESPONSE',
      retryable: true,
    });
  }

  return {
    translation: String(translation),
    provider: 'DeepL',
    detectedSourceLang: data?.translations?.[0]?.detected_source_language,
  };
}

function buildChatCompletionsEndpoint(baseUrl) {
  const normalized = normalizeBaseUrl(baseUrl);
  if (!normalized) {
    throw new TranslationError('OpenAI 兼容接口的 Base URL 无效，请检查设置。', {
      code: 'INVALID_CONFIG',
      retryable: false,
    });
  }
  const url = new URL(normalized);
  if (/\/chat\/completions$/i.test(url.pathname)) return url.toString();
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/chat/completions`;
  return url.toString();
}

async function translateWithOpenAI(text, targetLanguage, settings, keys) {
  const key = String(keys.openaiCompatible || '').trim();
  if (!key) {
    throw new TranslationError('OpenAI 兼容接口尚未配置 API Key，请前往设置。', {
      code: 'ENGINE_NOT_CONFIGURED',
      retryable: false,
    });
  }

  const permissionPattern = originPatternForUrl(settings.openaiBaseUrl);
  if (!(await hasHostPermission(permissionPattern))) {
    throw new TranslationError('尚未授权访问该 API 域名，请在设置页保存并授予权限。', {
      code: 'PERMISSION_REQUIRED',
      retryable: false,
    });
  }

  const endpoint = buildChatCompletionsEndpoint(settings.openaiBaseUrl);
  const model = String(settings.openaiModel || '').trim();
  const systemPrompt =
    'You are a precise translation engine. Translate the user text into ' +
    `${targetLanguage.name} (${targetLanguage.enName}). ` +
    'Preserve formatting, line breaks, tone and proper nouns. ' +
    'Return only the translation, with no explanation, quotes or markdown fences.';

  const data = await requestJson(
    endpoint,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: text },
        ],
      }),
      credentials: 'omit',
      cache: 'no-store',
    },
    'OpenAI 兼容接口',
    TRANSLATION_TIMEOUT_MS
  );

  const content = data?.choices?.[0]?.message?.content;
  const translation = Array.isArray(content)
    ? content.map((part) => part?.text || '').join('')
    : String(content || '');

  if (!translation.trim()) {
    throw new TranslationError('OpenAI 兼容接口没有返回译文，请重试。', {
      code: 'EMPTY_RESPONSE',
      retryable: true,
    });
  }

  return {
    translation: translation.trim(),
    provider: 'OpenAI 兼容',
  };
}

/* -------------------------------------------------------------------------- */
/* DeepSeek + structured dictionary parser                                    */
/* -------------------------------------------------------------------------- */

function extractJsonCandidate(raw) {
  let text = String(raw || '').trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start >= 0 && end > start) return text.slice(start, end + 1);
  return text;
}

function normalizeDictionaryPayload(raw) {
  if (!raw || typeof raw !== 'object') return null;

  if (raw.mode === 'sentence') {
    const translation = String(raw.translation || '').trim();
    return translation ? { mode: 'sentence', translation } : null;
  }

  const entry = String(raw.entry || '').trim();

  const otherForms = (Array.isArray(raw.other_forms) ? raw.other_forms : [])
    .map((item) => String(item || '').trim())
    .filter(Boolean)
    .slice(0, 5);

  const enSummary = String(raw.en_summary || '').trim();

  const definitions = (Array.isArray(raw.definitions) ? raw.definitions : [])
    .map((item) => ({
      pos: String(item?.pos || '').trim(),
      meaning: String(item?.meaning || '').trim(),
    }))
    .filter((item) => item.meaning)
    .slice(0, 6);

  const enDefinitions = (Array.isArray(raw.en_definitions) ? raw.en_definitions : [])
    .map((item) => ({
      pos: String(item?.pos || '').trim(),
      meaning: String(item?.meaning || '').trim(),
      phrase: String(item?.phrase || '').trim(),
      synonyms: (Array.isArray(item?.synonyms) ? item.synonyms : [])
        .map((syn) => String(syn || '').trim())
        .filter(Boolean)
        .slice(0, 4),
    }))
    .filter((item) => item.meaning)
    .slice(0, 3);

  const examples = (Array.isArray(raw.examples) ? raw.examples : [])
    .map((item) => ({
      en: String(item?.en || '').trim(),
      hl_en: String(item?.hl_en || '').trim(),
      zh: String(item?.zh || '').trim(),
      hl_zh: String(item?.hl_zh || '').trim(),
      source: String(item?.source || '').trim(),
    }))
    .filter((item) => item.en || item.zh)
    .slice(0, 4);

  if (!entry && !definitions.length && !enDefinitions.length && !examples.length) {
    return null;
  }

  return {
    mode: 'word',
    entry,
    phonetics: {
      us: String(raw.phonetics?.us || '').trim(),
      uk: String(raw.phonetics?.uk || '').trim(),
    },
    other_forms: otherForms,
    en_summary: enSummary,
    definitions,
    en_definitions: enDefinitions,
    examples,
  };
}

function parseStructuredResponse(raw) {
  const text = String(raw || '').trim();
  if (!text) return { translation: '', structured: null };

  const candidate = extractJsonCandidate(text);
  try {
    const parsed = JSON.parse(candidate);
    const structured = normalizeDictionaryPayload(parsed);
    if (structured) {
      const translation =
        structured.mode === 'sentence'
          ? structured.translation
          : structured.definitions[0]?.meaning ||
          structured.examples[0]?.zh ||
          structured.entry ||
          '';
      return { translation, structured };
    }
  } catch {
    // fall through to plain text
  }

  return {
    translation: text.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim(),
    structured: null,
  };
}

const SELECTION_DICTIONARY_PROMPT = `你是英汉双解词典与例句引擎。根据用户输入的英文，严格返回一个 JSON 对象，不要输出 Markdown 代码块标记、解释或多余文字。

输入判断：
- 若输入是单词或短语（通常 <= 4 个词，且不是完整句子），返回词典模式：
{
  "mode": "word",
  "entry": "quick",
  "phonetics": { "us": "/kwɪk/", "uk": "/kwɪk/" },
  "other_forms": ["quicker", "quickest", "quicks"],
  "en_summary": "If you are quick, you move with speed. You may be a quick runner or \\"a quick study\\" — if you tend to learn things quickly.",
  "definitions": [
    { "pos": "adjective", "meaning": "快的；迅速的" },
    { "pos": "noun", "meaning": "指甲下的嫩肉" }
  ],
  "en_definitions": [
    {
      "pos": "adjective",
      "meaning": "moving quickly and lightly",
      "phrase": "quick of foot",
      "synonyms": ["agile", "nimble", "spry", "active"]
    },
    {
      "pos": "adjective",
      "meaning": "hurried and brief",
      "phrase": "a quick inspection",
      "synonyms": ["fast", "speedy", "swift"]
    }
  ],
  "examples": [
    {
      "en": "A quick start surely can't be much to ask...",
      "hl_en": "quick",
      "zh": "一个快速的开局当然少不了……",
      "hl_zh": "快速",
      "source": "bbs.qieerxi.com"
    }
  ]
}

- 若输入是完整句子或段落，返回句子模式：
{
  "mode": "sentence",
  "translation": "中文译文"
}

要求：
1. 目标语言：{targetLanguage}。若为中文，使用简体中文。
2. phonetics 必须同时提供 us 和 uk；无法确定时给空字符串，但不要省略字段。
3. other_forms 填常见屈折/派生形式（比较级、最高级、复数、第三人称单数等），最多 5 个；没有则返回 []。
4. en_summary 用 1–3 句英文解释词条核心含义，像 Vocabulary.com 的概述，不要分点。
5. definitions 最多 4 项；pos 必须是以下 8 个完整英文词性之一：noun、pronoun、adjective、adverb、verb、preposition、conjunction、article；不要缩写，不要用中文或“网络”等标签。
6. en_definitions 最多 3 项：
   - pos 必须是以下 8 个完整英文词性之一：noun、pronoun、adjective、adverb、verb、preposition、conjunction、article；不要缩写；
   - meaning 用简短英文释义；
   - phrase 给一个常见搭配或短语，不带引号，前端会加斜体引号；没有则留空字符串；
   - synonyms 给 2–4 个英文近义词数组，没有则 []。
7. examples 最多 3 到 4 条；每条包含 en、zh、hl_en、hl_zh；source 不确定时留空字符串，不要编造 URL。
8. 只输出合法 JSON，字符串内双引号必须转义，不要换行注释。`;

async function translateWithDeepSeek(text, targetLanguage, settings, keys, scene = 'default') {
  const key = String(keys.deepseek || '').trim();
  if (!key) {
    throw new TranslationError('DeepSeek 尚未配置 API Key，请前往设置。', {
      code: 'ENGINE_NOT_CONFIGURED',
      retryable: false,
    });
  }

  const permissionPattern = originPatternForUrl(DEEPSEEK_BASE_URL);
  if (!(await hasHostPermission(permissionPattern))) {
    throw new TranslationError('尚未授权访问 DeepSeek API 域名，请在设置页保存并重试。', {
      code: 'PERMISSION_REQUIRED',
      retryable: false,
    });
  }

  const model = DEEPSEEK_MODELS.some((item) => item.id === settings.deepseekModel)
    ? settings.deepseekModel
    : DEFAULT_SETTINGS.deepseekModel;

  const endpoint = buildChatCompletionsEndpoint(DEEPSEEK_BASE_URL);

  const targetName = targetLanguage.name || targetLanguage.code || '中文';
  const promptMap = {
    selection: SELECTION_DICTIONARY_PROMPT,
    popup: `你是翻译助手。把用户输入完整翻译为 {targetLanguage}，只输出译文。`,
    default: `You are a translation engine. Translate the user's text into {targetLanguage}. Output only the translation.`,
  };

  const template = promptMap[scene] || promptMap.default;
  const systemPrompt = template.replaceAll('{targetLanguage}', targetName);

  const isReasoner = model === 'deepseek-reasoner';
  const payload = {
    model,
    messages: isReasoner
      ? [{ role: 'user', content: `${systemPrompt}\n\nText to translate:\n${text}` }]
      : [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: text },
      ],
  };

  if (!isReasoner) payload.temperature = 0.2;

  if (!isReasoner && scene === 'selection') {
    payload.response_format = { type: 'json_object' };
  }

  const data = await requestJson(
    endpoint,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      credentials: 'omit',
      cache: 'no-store',
    },
    'DeepSeek',
    isReasoner ? 45000 : 15000
  );

  const content = data?.choices?.[0]?.message?.content;
  const raw = Array.isArray(content)
    ? content.map((part) => part?.text || '').join('')
    : String(content || '');

  if (!raw.trim()) {
    throw new TranslationError('DeepSeek 没有返回译文，请重试。', {
      code: 'EMPTY_RESPONSE',
      retryable: true,
    });
  }

  if (scene === 'selection') {
    const parsed = parseStructuredResponse(raw);
    return {
      translation: parsed.translation || raw.trim(),
      structured: parsed.structured,
      provider: 'DeepSeek',
    };
  }

  return {
    translation: raw.trim(),
    provider: 'DeepSeek',
  };
}

/* -------------------------------------------------------------------------- */
/* Translation router                                                         */
/* -------------------------------------------------------------------------- */

async function translateText({ text, targetLang, engine, scene = 'default' }) {
  const settings = await readSettings();
  const keys = await readApiKeys();
  const requestedText = typeof text === 'string' ? text : '';

  if (!requestedText.trim()) {
    throw new TranslationError('请输入要翻译的文本。', {
      code: 'EMPTY_TEXT',
      retryable: false,
    });
  }
  if (requestedText.length > MAX_TEXT_LENGTH) {
    throw new TranslationError(`文本不能超过 ${MAX_TEXT_LENGTH} 个字符。`, {
      code: 'TEXT_TOO_LONG',
      retryable: false,
    });
  }

  const targetCode = LANGUAGES.some((language) => language.code === targetLang)
    ? targetLang
    : settings.targetLang;
  const targetLanguage = getLanguage(targetCode);
  const engineId = ENGINES.some((item) => item.id === engine)
    ? engine
    : settings.engine;

  const statuses = await getEngineStatuses(settings, keys);
  if (!statuses[engineId]) {
    throw new TranslationError('所选翻译引擎尚未配置完成，请前往设置。', {
      code: 'ENGINE_NOT_CONFIGURED',
      retryable: false,
    });
  }

  let result;
  if (engineId === ENGINE_IDS.FREE) {
    result = await translateWithFree(requestedText, targetLanguage);
  } else if (engineId === ENGINE_IDS.DEEPL) {
    result = await translateWithDeepL(requestedText, targetLanguage, keys);
  } else if (engineId === ENGINE_IDS.DEEPSEEK) {
    result = await translateWithDeepSeek(
      requestedText,
      targetLanguage,
      settings,
      keys,
      scene
    );
  } else {
    result = await translateWithOpenAI(requestedText, targetLanguage, settings, keys);
  }

  return {
    translation: result.translation,
    structured: result.structured || null,
    targetLang: targetLanguage.code,
    targetLanguageName: targetLanguage.name,
    engine: engineId,
    engineName: ENGINES.find((item) => item.id === engineId)?.name || engineId,
    provider: result.provider,
    detectedSourceLang: result.detectedSourceLang || null,
    characterCount: requestedText.length,
  };
}

/* -------------------------------------------------------------------------- */
/* Messaging                                                                  */
/* -------------------------------------------------------------------------- */

async function handleUpdateSetting(message) {
  const settings = await readSettings();
  const patch = message.patch && typeof message.patch === 'object' ? message.patch : {};
  const next = { ...settings };
  let changed = false;

  if (typeof patch.targetLang === 'string') {
    if (!LANGUAGES.some((language) => language.code === patch.targetLang)) {
      return { success: false, error: { code: 'INVALID_LANGUAGE', message: '不支持的目标语言。' } };
    }
    next.targetLang = patch.targetLang;
    changed = true;
  }

  if (typeof patch.engine === 'string') {
    if (!ENGINES.some((item) => item.id === patch.engine)) {
      return { success: false, error: { code: 'INVALID_ENGINE', message: '不支持的翻译引擎。' } };
    }
    const keys = await readApiKeys();
    const statuses = await getEngineStatuses(next, keys);
    if (!statuses[patch.engine]) {
      return {
        success: false,
        error: {
          code: 'ENGINE_NOT_CONFIGURED',
          message: '该翻译引擎尚未配置完成，请前往设置。',
        },
      };
    }
    next.engine = patch.engine;
    changed = true;
  }

  if (changed) await saveSettings(next);
  return { success: true, settings: { targetLang: next.targetLang, engine: next.engine } };
}

function handleTranslateMessage(message, sendResponse) {
  translateText(message)
    .then((data) => sendResponse({ success: true, data }))
    .catch((error) => {
      const normalized =
        error instanceof TranslationError
          ? error
          : new TranslationError('翻译失败，请稍后重试。', {
            code: 'UNKNOWN_ERROR',
            retryable: true,
          });
      sendResponse({
        success: false,
        error: {
          code: normalized.code,
          message: normalized.message,
          retryable: normalized.retryable,
        },
      });
    });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== 'object') return false;

  switch (message.type) {
    case MESSAGE.TRANSLATE:
      handleTranslateMessage(message, sendResponse);
      return true;

    case MESSAGE.GET_POPUP_STATE:
      getPopupState()
        .then((state) => sendResponse({ success: true, state }))
        .catch(() =>
          sendResponse({
            success: false,
            error: { code: 'STATE_ERROR', message: '无法读取扩展设置。' },
          })
        );
      return true;

    case MESSAGE.UPDATE_SETTING:
      handleUpdateSetting(message)
        .then(sendResponse)
        .catch(() =>
          sendResponse({
            success: false,
            error: { code: 'STATE_ERROR', message: '设置保存失败，请重试。' },
          })
        );
      return true;

    case MESSAGE.OPEN_OPTIONS:
      chrome.runtime.openOptionsPage();
      sendResponse({ success: true });
      return false;

    default:
      return false;
  }
});

/* -------------------------------------------------------------------------- */
/* Context menu                                                               */
/* -------------------------------------------------------------------------- */

function ensureContextMenu() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create(
      {
        id: CONTEXT_MENU_ID,
        title: '使用 glassTrans 翻译“%s”',
        contexts: ['selection'],
      },
      () => {
        void chrome.runtime.lastError;
      }
    );
  });
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== CONTEXT_MENU_ID || !tab?.id) return;
  const text = String(info.selectionText || '').trim();
  if (!text) return;

  chrome.tabs
    .sendMessage(tab.id, {
      type: MESSAGE.TRANSLATE_SELECTION,
      text: text.slice(0, MAX_TEXT_LENGTH),
    })
    .catch(() => { });
});

chrome.runtime.onInstalled.addListener(() => {
  initializeDefaults().catch(() => { });
  ensureContextMenu();
});

chrome.runtime.onStartup.addListener(() => {
  ensureContextMenu();
});

initializeDefaults().catch(() => { });