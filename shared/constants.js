/**
 * glassTrans shared constants and tiny helpers.
 *
 * This module is imported by the service worker, popup and options page.
 * The content script intentionally stays dependency-free, so it duplicates
 * the handful of string literals it needs.
 */

export const SETTINGS_KEY = 'glasstrans:settings';
export const API_KEYS_KEY = 'glasstrans:apiKeys';
export const CACHE_KEY = 'glasstrans:cache';
export const PAGE_TASK_PREFIX = 'glasstrans:pageTask:';

export const MAX_TEXT_LENGTH = 5000;
export const TRANSLATION_TIMEOUT_MS = 9000;

export const ENGINE_IDS = Object.freeze({
  FREE: 'free',
  DEEPL: 'deepl',
  DEEPSEEK: 'deepseek',
  OPENAI: 'openai-compatible',
});

export const DEEPSEEK_BASE_URL = 'https://api.deepseek.com';

export const DEEPSEEK_MODELS = Object.freeze([
  { id: 'deepseek-chat', label: 'deepseek-chat（通用对话）' },
  { id: 'deepseek-reasoner', label: 'deepseek-reasoner（推理）' },
]);

export const SELECTION_MODES = Object.freeze({
  AUTO: 'auto',
  BUTTON: 'button',
});

export const SELECTION_MODE_OPTIONS = Object.freeze([
  {
    id: SELECTION_MODES.BUTTON,
    label: '悬停「译」卡片翻译',
    description: '松开鼠标后显示「译」卡片，悬停或点击即可翻译',
  },
  {
    id: SELECTION_MODES.AUTO,
    label: '选中后自动翻译',
    description: '松开鼠标后直接显示译文气泡',
  },
]);

export const BUBBLE_GLASS_DEFAULTS = Object.freeze({
  width: 360,
  height: 98,
  radius: 80,
  refraction: 28,
  bezel: 0.6,
  curvature: 4.5,
  chroma: 0.15,
  blur: 1,
  specular: 0.5,
});

/** Range + label metadata shared by the Options page and the live preview tuner. */
export const BUBBLE_GLASS_FIELDS = Object.freeze([
  { key: 'width', label: '宽度', min: 280, max: 480, step: 1, decimals: 0, unit: 'px' },
  { key: 'height', label: '高度', min: 80, max: 240, step: 1, decimals: 0, unit: 'px' },
  { key: 'radius', label: '圆角', min: 0, max: 120, step: 1, decimals: 0, unit: 'px' },
  { key: 'refraction', label: '折射', min: 0, max: 48, step: 1, decimals: 0, unit: 'px' },
  { key: 'bezel', label: '边缘宽度', min: 0.2, max: 1, step: 0.05, decimals: 2 },
  { key: 'curvature', label: '曲率', min: 2, max: 8, step: 0.5, decimals: 1 },
  { key: 'chroma', label: '色散', min: 0, max: 0.4, step: 0.05, decimals: 2 },
  { key: 'blur', label: '磨砂', min: 0, max: 12, step: 0.5, decimals: 1, unit: 'px' },
  { key: 'specular', label: '高光', min: 0, max: 1, step: 0.05, decimals: 2 },
]);

export function normalizeBubbleGlass(value) {
  const source = value && typeof value === 'object' ? value : {};
  const output = {};
  for (const field of BUBBLE_GLASS_FIELDS) {
    const fallback = BUBBLE_GLASS_DEFAULTS[field.key];
    const raw = Number(source[field.key]);
    const next = Number.isFinite(raw) ? raw : fallback;
    output[field.key] = Math.min(field.max, Math.max(field.min, next));
  }
  return output;
}

export const DEFAULT_SETTINGS = Object.freeze({
  targetLang: 'zh-CN',
  engine: ENGINE_IDS.FREE,
  selectionMode: SELECTION_MODES.BUTTON,
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiModel: 'gpt-4o-mini',
  deepseekModel: 'deepseek-chat',
  bubbleGlass: BUBBLE_GLASS_DEFAULTS,
});

export const LANGUAGES = Object.freeze([
  {
    code: 'zh-CN',
    name: '简体中文',
    enName: 'Chinese (Simplified)',
    google: 'zh-CN',
    deepL: 'ZH-HANS',
    myMemory: 'zh-CN',
  },
  {
    code: 'zh-TW',
    name: '繁體中文',
    enName: 'Chinese (Traditional)',
    google: 'zh-TW',
    deepL: 'ZH-HANT',
    myMemory: 'zh-TW',
  },
  {
    code: 'en',
    name: '英语',
    enName: 'English',
    google: 'en',
    deepL: 'EN-US',
    myMemory: 'en',
  },
  {
    code: 'ja',
    name: '日语',
    enName: 'Japanese',
    google: 'ja',
    deepL: 'JA',
    myMemory: 'ja',
  },
  {
    code: 'ko',
    name: '韩语',
    enName: 'Korean',
    google: 'ko',
    deepL: 'KO',
    myMemory: 'ko',
  },
  {
    code: 'fr',
    name: '法语',
    enName: 'French',
    google: 'fr',
    deepL: 'FR',
    myMemory: 'fr',
  },
  {
    code: 'de',
    name: '德语',
    enName: 'German',
    google: 'de',
    deepL: 'DE',
    myMemory: 'de',
  },
  {
    code: 'es',
    name: '西班牙语',
    enName: 'Spanish',
    google: 'es',
    deepL: 'ES',
    myMemory: 'es',
  },
  {
    code: 'ru',
    name: '俄语',
    enName: 'Russian',
    google: 'ru',
    deepL: 'RU',
    myMemory: 'ru',
  },
  {
    code: 'it',
    name: '意大利语',
    enName: 'Italian',
    google: 'it',
    deepL: 'IT',
    myMemory: 'it',
  },
  {
    code: 'pt',
    name: '葡萄牙语',
    enName: 'Portuguese',
    google: 'pt',
    deepL: 'PT-PT',
    myMemory: 'pt',
  },
  {
    code: 'ar',
    name: '阿拉伯语',
    enName: 'Arabic',
    google: 'ar',
    deepL: 'AR',
    myMemory: 'ar',
  },
  {
    code: 'th',
    name: '泰语',
    enName: 'Thai',
    google: 'th',
    deepL: 'TH',
    myMemory: 'th',
  },
  {
    code: 'vi',
    name: '越南语',
    enName: 'Vietnamese',
    google: 'vi',
    deepL: 'VI',
    myMemory: 'vi',
  },
  {
    code: 'id',
    name: '印尼语',
    enName: 'Indonesian',
    google: 'id',
    deepL: 'ID',
    myMemory: 'id',
  },
  {
    code: 'tr',
    name: '土耳其语',
    enName: 'Turkish',
    google: 'tr',
    deepL: 'TR',
    myMemory: 'tr',
  },
  {
    code: 'nl',
    name: '荷兰语',
    enName: 'Dutch',
    google: 'nl',
    deepL: 'NL',
    myMemory: 'nl',
  },
  {
    code: 'pl',
    name: '波兰语',
    enName: 'Polish',
    google: 'pl',
    deepL: 'PL',
    myMemory: 'pl',
  },
  {
    code: 'hi',
    name: '印地语',
    enName: 'Hindi',
    google: 'hi',
    deepL: 'HI',
    myMemory: 'hi',
  },
]);

export const ENGINES = Object.freeze([
  {
    id: ENGINE_IDS.FREE,
    name: '免费引擎',
    enName: 'Free',
    description: '无需配置，开箱即用',
  },
  {
    id: ENGINE_IDS.DEEPL,
    name: 'DeepL',
    enName: 'DeepL API',
    description: '需要 DeepL API Key',
  },
  {
    id: ENGINE_IDS.DEEPSEEK,
    name: 'DeepSeek',
    enName: 'DeepSeek API',
    description: '官方 DeepSeek API',
  },
  {
    id: ENGINE_IDS.OPENAI,
    name: 'OpenAI 兼容',
    enName: 'BYOK',
    description: '自定义 Base URL 与模型',
  },
]);

export const MESSAGE = Object.freeze({
  TRANSLATE: 'glasstrans:translate',
  GET_POPUP_STATE: 'glasstrans:getPopupState',
  UPDATE_SETTING: 'glasstrans:updateSetting',
  OPEN_OPTIONS: 'glasstrans:openOptions',
  TRANSLATE_SELECTION: 'glasstrans:translateSelection',
  PING: 'glasstrans:ping',
});

export function getLanguage(code) {
  return LANGUAGES.find((language) => language.code === code) || LANGUAGES[0];
}

export function getEngine(id) {
  return ENGINES.find((engine) => engine.id === id) || ENGINES[0];
}

/**
 * Pick a sensible first-run target language from the browser UI locale.
 */
export function detectLanguageFromLocale(locale) {
  const normalized = String(locale || 'en').replace(/_/g, '-').toLowerCase();
  if (normalized === 'zh-hk' || normalized === 'zh-mo') return 'zh-TW';
  if (normalized.startsWith('zh')) return 'zh-CN';

  const base = normalized.split('-')[0];
  const match = LANGUAGES.find((language) => language.code === base);
  return match ? match.code : 'en';
}
