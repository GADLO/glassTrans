import {
  API_KEYS_KEY,
  BUBBLE_GLASS_DEFAULTS,
  BUBBLE_GLASS_FIELDS,
  DEEPSEEK_MODELS,
  DEFAULT_SETTINGS,
  ENGINES,
  ENGINE_IDS,
  LANGUAGES,
  SELECTION_MODES,
  SELECTION_MODE_OPTIONS,
  SETTINGS_KEY,
  MESSAGE,
  normalizeBubbleGlass,
} from '../shared/constants.js';
import { mountLiquidGlass } from '../shared/liquid-glass.js';

const els = {
  versionPill: document.getElementById('versionPill'),
  targetLang: document.getElementById('targetLang'),
  engine: document.getElementById('engine'),
  selectionMode: document.getElementById('selectionMode'),
  selectionModeHint: document.getElementById('selectionModeHint'),
  bubbleGlassGrid: document.getElementById('bubbleGlassGrid'),
  resetBubbleGlass: document.getElementById('resetBubbleGlass'),
  deeplKey: document.getElementById('deeplKey'),
  deeplStatus: document.getElementById('deeplStatus'),
  removeDeeplKey: document.getElementById('removeDeeplKey'),
  deepseekKey: document.getElementById('deepseekKey'),
  deepseekModel: document.getElementById('deepseekModel'),
  deepseekStatus: document.getElementById('deepseekStatus'),
  removeDeepseekKey: document.getElementById('removeDeepseekKey'),
  openaiBaseUrl: document.getElementById('openaiBaseUrl'),
  openaiModel: document.getElementById('openaiModel'),
  openaiKey: document.getElementById('openaiKey'),
  openaiStatus: document.getElementById('openaiStatus'),
  removeOpenaiKey: document.getElementById('removeOpenaiKey'),
  openaiPermissionNote: document.getElementById('openaiPermissionNote'),
  saveButton: document.getElementById('saveButton'),
  saveLabel: document.getElementById('saveLabel'),
  toast: document.getElementById('toast'),
};

const state = {
  settings: { ...DEFAULT_SETTINGS },
  keys: {},
  saving: false,
  openaiPermissionGranted: false,
  openaiPermissionBase: '',
  toastTimer: 0,
  removeTimers: new Map(),
};

const REQUIRED_OPENAI_ORIGIN = 'https://api.openai.com/*';

function sendMessage(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }
      resolve(response);
    });
  });
}

function setStatus(element, kind, text) {
  element.classList.toggle('is-empty', kind !== 'ready');
  const textNode = element.querySelector('.status-text');
  if (textNode) textNode.textContent = text;
}

function showToast(message, type = 'info') {
  window.clearTimeout(state.toastTimer);
  els.toast.textContent = message;
  els.toast.classList.toggle('is-error', type === 'error');
  els.toast.classList.add('is-visible');
  state.toastTimer = window.setTimeout(() => {
    els.toast.classList.remove('is-visible');
  }, 2800);
}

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

function permissionPatternForUrl(value) {
  const normalized = normalizeBaseUrl(value);
  if (!normalized) return '';
  try {
    return `${new URL(normalized).origin}/*`;
  } catch {
    return '';
  }
}

function populateSelects() {
  for (const language of LANGUAGES) {
    const option = document.createElement('option');
    option.value = language.code;
    option.textContent = `${language.name} · ${language.enName}`;
    els.targetLang.append(option);
  }

  for (const engine of ENGINES) {
    const option = document.createElement('option');
    option.value = engine.id;
    option.textContent = engine.name;
    els.engine.append(option);
  }

  for (const mode of SELECTION_MODE_OPTIONS) {
    const option = document.createElement('option');
    option.value = mode.id;
    option.textContent = mode.label;
    els.selectionMode.append(option);
  }

  for (const model of DEEPSEEK_MODELS) {
    const option = document.createElement('option');
    option.value = model.id;
    option.textContent = model.label;
    els.deepseekModel.append(option);
  }
}

function formatGlassValue(field, value) {
  return Number(value).toFixed(field.decimals);
}

function paintRange(input, field) {
  const min = Number(input.min);
  const max = Number(input.max);
  const value = Number(input.value);
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  input.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct))}%`);
  const valueEl = document.getElementById(input.dataset.valueTarget);
  if (valueEl) valueEl.textContent = formatGlassValue(field, value);
}

function buildBubbleGlassControls() {
  const grid = els.bubbleGlassGrid;
  if (!grid) return;
  grid.replaceChildren();
  for (const field of BUBBLE_GLASS_FIELDS) {
    const valueId = `bubble-glass-${field.key}-value`;
    const inputId = `bubble-glass-${field.key}`;
    const label = document.createElement('label');
    label.className = 'range-field';
    label.htmlFor = inputId;
    label.innerHTML = `
      <span class="range-head">
        <span class="range-label">${field.label}</span>
        <span class="range-value" id="${valueId}"></span>
      </span>
      <input class="range-input" type="range" id="${inputId}"
        min="${field.min}" max="${field.max}" step="${field.step}"
        data-glass-key="${field.key}" data-value-target="${valueId}" />
    `;
    const input = label.querySelector('input');
    input.value = String(BUBBLE_GLASS_DEFAULTS[field.key]);
    input.addEventListener('input', () => paintRange(input, field));
    grid.append(label);
    paintRange(input, field);
  }
}

function renderBubbleGlassControls(glass) {
  const normalized = normalizeBubbleGlass(glass);
  for (const field of BUBBLE_GLASS_FIELDS) {
    const input = document.querySelector(`[data-glass-key="${field.key}"]`);
    if (!input) continue;
    input.value = String(normalized[field.key]);
    paintRange(input, field);
  }
}

function readBubbleGlassForm() {
  const raw = {};
  for (const field of BUBBLE_GLASS_FIELDS) {
    const input = document.querySelector(`[data-glass-key="${field.key}"]`);
    raw[field.key] = input ? Number(input.value) : BUBBLE_GLASS_DEFAULTS[field.key];
  }
  return normalizeBubbleGlass(raw);
}

function resetBubbleGlassForm() {
  renderBubbleGlassControls(BUBBLE_GLASS_DEFAULTS);
}

function renderSelectionModeHint() {
  const mode = SELECTION_MODE_OPTIONS.find(
    (item) => item.id === els.selectionMode.value
  );
  els.selectionModeHint.textContent = mode?.description || '';
}

function renderKeyPlaceholders(hasDeepl, hasOpenai, hasDeepseek) {
  els.deeplKey.placeholder = hasDeepl
    ? '已保存 · 输入新 Key 可替换'
    : '粘贴 DeepL API Key';
  els.deepseekKey.placeholder = hasDeepseek
    ? '已保存 · 输入新 Key 可替换'
    : 'sk-…';
  els.openaiKey.placeholder = hasOpenai
    ? '已保存 · 输入新 Key 可替换'
    : 'sk-…';

  els.removeDeeplKey.hidden = !hasDeepl;
  els.removeDeepseekKey.hidden = !hasDeepseek;
  els.removeOpenaiKey.hidden = !hasOpenai;
}

async function updateOpenAiPermissionNote() {
  const keyPresent = Boolean(
    String(els.openaiKey.value.trim() || state.keys.openaiCompatible || '').trim()
  );
  const normalized = normalizeBaseUrl(els.openaiBaseUrl.value);

  if (!normalized) {
    els.openaiPermissionNote.textContent =
      '需要有效的 HTTPS 地址，或 http://localhost / 127.0.0.1 本地地址。';
    return;
  }

  const origin = new URL(normalized).origin;
  if (!keyPresent) {
    state.openaiPermissionBase = origin;
    state.openaiPermissionGranted = false;
    els.openaiPermissionNote.textContent =
      `启用后需访问 ${origin}，保存 Key 时按需授权。`;
    return;
  }

  try {
    const granted = await chrome.permissions.contains({
      origins: [`${origin}/*`],
    });
    state.openaiPermissionBase = origin;
    state.openaiPermissionGranted = granted;
    els.openaiPermissionNote.textContent = granted
      ? `已授权访问 ${origin}。`
      : `尚未授权 ${origin}，保存时将请求权限。`;
  } catch {
    state.openaiPermissionBase = origin;
    state.openaiPermissionGranted = false;
    els.openaiPermissionNote.textContent = `保存时会请求访问 ${origin} 的权限。`;
  }
}

function markInvalid(element) {
  element.setAttribute('aria-invalid', 'true');
  element.focus();
  window.setTimeout(() => element.removeAttribute('aria-invalid'), 1600);
}

async function hydrate() {
  let settings = { ...DEFAULT_SETTINGS };
  let keys = {};

  try {
    const stored = await chrome.storage.local.get([SETTINGS_KEY, API_KEYS_KEY]);
    if (stored[SETTINGS_KEY] && typeof stored[SETTINGS_KEY] === 'object') {
      settings = { ...settings, ...stored[SETTINGS_KEY] };
    }
    if (stored[API_KEYS_KEY] && typeof stored[API_KEYS_KEY] === 'object') {
      keys = stored[API_KEYS_KEY];
    }
  } catch {
    // The form still works with defaults; saving may report a clearer error.
  }

  let popupState = null;
  try {
    const response = await sendMessage({ type: MESSAGE.GET_POPUP_STATE });
    if (response?.success) popupState = response.state;
  } catch {
    // Background may still be waking up; stored settings are enough to render.
  }

  if (popupState) {
    settings = {
      ...settings,
      targetLang: popupState.targetLang || settings.targetLang,
      engine: popupState.engine || settings.engine,
      selectionMode: popupState.selectionMode || settings.selectionMode,
    };
  }

  settings.bubbleGlass = normalizeBubbleGlass(settings.bubbleGlass);
  state.settings = settings;
  state.keys = keys;

  els.targetLang.value = settings.targetLang;
  els.engine.value = settings.engine;
  els.selectionMode.value = settings.selectionMode;
  renderSelectionModeHint();
  els.openaiBaseUrl.value = settings.openaiBaseUrl;
  els.openaiModel.value = settings.openaiModel;
  els.deepseekModel.value = settings.deepseekModel;
  renderBubbleGlassControls(settings.bubbleGlass);

  const hasDeepl = Boolean(String(keys.deepl || '').trim());
  const hasDeepseek = Boolean(String(keys.deepseek || '').trim());
  const hasOpenai = Boolean(String(keys.openaiCompatible || '').trim());
  const deepseekReady = Boolean(popupState?.engines?.[ENGINE_IDS.DEEPSEEK]);
  const openaiReady = Boolean(popupState?.engines?.[ENGINE_IDS.OPENAI]);

  setStatus(
    els.deeplStatus,
    hasDeepl ? 'ready' : 'empty',
    hasDeepl ? '已保存' : '未配置'
  );
  setStatus(
    els.deepseekStatus,
    deepseekReady ? 'ready' : hasDeepseek ? 'ready' : 'empty',
    deepseekReady || hasDeepseek ? '已保存' : '未配置'
  );
  setStatus(
    els.openaiStatus,
    openaiReady ? 'ready' : 'empty',
    openaiReady ? '已保存' : hasOpenai ? '待授权' : '未配置'
  );

  renderKeyPlaceholders(hasDeepl, hasOpenai, hasDeepseek);
  await updateOpenAiPermissionNote();
}

function setSaving(saving) {
  state.saving = saving;
  els.saveButton.disabled = saving;
  els.saveButton.classList.toggle('is-saving', saving);
  els.saveButton.setAttribute('aria-busy', String(saving));
  els.saveLabel.textContent = saving ? '保存中…' : '保存设置';
  for (const input of document.querySelectorAll('input, select')) {
    input.disabled = saving;
  }
}

function clearKeyFields() {
  els.deeplKey.value = '';
  els.deepseekKey.value = '';
  els.openaiKey.value = '';
}

async function handleSave() {
  if (state.saving) return;

  const targetLang = els.targetLang.value;
  const engine = els.engine.value;
  const selectionMode = els.selectionMode.value;
  const bubbleGlass = readBubbleGlassForm();
  const baseUrl = normalizeBaseUrl(els.openaiBaseUrl.value);
  const model = els.openaiModel.value.trim();
  const deepseekModel = els.deepseekModel.value;
  const newDeeplKey = els.deeplKey.value.trim();
  const newDeepseekKey = els.deepseekKey.value.trim();
  const newOpenaiKey = els.openaiKey.value.trim();
  const resolvedDeepl = newDeeplKey || String(state.keys.deepl || '').trim();
  const resolvedDeepseek =
    newDeepseekKey || String(state.keys.deepseek || '').trim();
  const resolvedOpenai =
    newOpenaiKey || String(state.keys.openaiCompatible || '').trim();

  if (!LANGUAGES.some((language) => language.code === targetLang)) {
    showToast('请选择有效的目标语言。', 'error');
    return;
  }
  if (!ENGINES.some((item) => item.id === engine)) {
    showToast('请选择有效的翻译引擎。', 'error');
    return;
  }
  if (!Object.values(SELECTION_MODES).includes(selectionMode)) {
    showToast('请选择有效的划词行为。', 'error');
    return;
  }

  if (engine === ENGINE_IDS.DEEPL && !resolvedDeepl) {
    showToast('请先填写 DeepL API Key。', 'error');
    markInvalid(els.deeplKey);
    return;
  }

  if (engine === ENGINE_IDS.DEEPSEEK && !resolvedDeepseek) {
    showToast('请先填写 DeepSeek API Key。', 'error');
    markInvalid(els.deepseekKey);
    return;
  }

  if (!DEEPSEEK_MODELS.some((item) => item.id === deepseekModel)) {
    showToast('请选择有效的 DeepSeek 模型。', 'error');
    markInvalid(els.deepseekModel);
    return;
  }

  if (
    (engine === ENGINE_IDS.OPENAI || resolvedOpenai) &&
    (!baseUrl || !model)
  ) {
    showToast('OpenAI 兼容接口需要有效的 Base URL 与模型名。', 'error');
    markInvalid(!baseUrl ? els.openaiBaseUrl : els.openaiModel);
    return;
  }

  if (engine === ENGINE_IDS.OPENAI && !resolvedOpenai) {
    showToast('请先填写 OpenAI 兼容接口的 API Key。', 'error');
    markInvalid(els.openaiKey);
    return;
  }

  const permissionPattern = permissionPatternForUrl(baseUrl);
  const currentPermissionPattern = permissionPatternForUrl(
    state.settings.openaiBaseUrl
  );
  let currentOrigin = '';
  try {
    currentOrigin = new URL(baseUrl).origin;
  } catch {
    currentOrigin = '';
  }

  // Origins listed in manifest host_permissions are already granted and
  // chrome.permissions.request() reports false for them. Only prompt for the
  // optional, user-supplied endpoint origins.
  const permissionAlreadyGranted = Boolean(
    permissionPattern &&
      (permissionPattern === REQUIRED_OPENAI_ORIGIN ||
        (permissionPattern === currentPermissionPattern &&
          state.openaiPermissionBase === currentOrigin &&
          state.openaiPermissionGranted))
  );

  const shouldRequestPermission = Boolean(
    resolvedOpenai &&
      permissionPattern &&
      !permissionAlreadyGranted &&
      (engine === ENGINE_IDS.OPENAI ||
        Boolean(newOpenaiKey) ||
        baseUrl !== normalizeBaseUrl(state.settings.openaiBaseUrl))
  );

  setSaving(true);
  let permissionGranted = true;
  let permissionDenied = false;

  try {
    if (shouldRequestPermission) {
      try {
        permissionGranted = await chrome.permissions.request({
          origins: [permissionPattern],
        });
        permissionDenied = !permissionGranted;
      } catch {
        permissionGranted = false;
        permissionDenied = true;
      }
    }

    if (!permissionGranted && engine === ENGINE_IDS.OPENAI) {
      showToast('未获得该 API 域名访问权限，设置未保存。', 'error');
      return;
    }

    const nextSettings = {
      ...state.settings,
      targetLang,
      engine,
      selectionMode,
      openaiBaseUrl: baseUrl || DEFAULT_SETTINGS.openaiBaseUrl,
      openaiModel: model || DEFAULT_SETTINGS.openaiModel,
      deepseekModel,
      bubbleGlass,
    };

    const nextKeys = { ...state.keys };
    if (newDeeplKey) nextKeys.deepl = newDeeplKey;
    if (newDeepseekKey) nextKeys.deepseek = newDeepseekKey;
    if (newOpenaiKey) nextKeys.openaiCompatible = newOpenaiKey;

    await chrome.storage.local.set({
      [SETTINGS_KEY]: nextSettings,
      [API_KEYS_KEY]: nextKeys,
    });

    state.settings = nextSettings;
    state.keys = nextKeys;
    clearKeyFields();
    await hydrate();

    showToast(
      permissionDenied
        ? '设置已保存，但 OpenAI 域名尚未授权。'
        : '设置已保存。',
      permissionDenied ? 'error' : 'info'
    );
  } catch {
    showToast('保存失败，请稍后重试。', 'error');
  } finally {
    setSaving(false);
    await updateOpenAiPermissionNote();
  }
}

function resetRemoveButton(button) {
  window.clearTimeout(state.removeTimers.get(button.id));
  state.removeTimers.delete(button.id);
  button.classList.remove('is-confirming');
  button.textContent = button.id === 'removeDeeplKey' ? '移除已保存的 Key' : '移除已保存的 Key';
}

function armRemoveButton(button) {
  button.classList.add('is-confirming');
  button.textContent = '再次点击确认移除';
  window.clearTimeout(state.removeTimers.get(button.id));
  state.removeTimers.set(
    button.id,
    window.setTimeout(() => resetRemoveButton(button), 3200)
  );
}

async function removeKey(kind, button) {
  if (state.saving) return;
  if (!button.classList.contains('is-confirming')) {
    armRemoveButton(button);
    return;
  }

  resetRemoveButton(button);
  setSaving(true);

  try {
    const nextKeys = { ...state.keys };
    if (kind === 'deepl') delete nextKeys.deepl;
    if (kind === 'deepseek') delete nextKeys.deepseek;
    if (kind === 'openai') delete nextKeys.openaiCompatible;

    const nextSettings = { ...state.settings };
    if (kind === 'deepl' && nextSettings.engine === ENGINE_IDS.DEEPL) {
      nextSettings.engine = ENGINE_IDS.FREE;
    }
    if (kind === 'deepseek' && nextSettings.engine === ENGINE_IDS.DEEPSEEK) {
      nextSettings.engine = ENGINE_IDS.FREE;
    }
    if (kind === 'openai' && nextSettings.engine === ENGINE_IDS.OPENAI) {
      nextSettings.engine = ENGINE_IDS.FREE;
    }

    await chrome.storage.local.set({
      [SETTINGS_KEY]: nextSettings,
      [API_KEYS_KEY]: nextKeys,
    });

    state.keys = nextKeys;
    state.settings = nextSettings;
    clearKeyFields();
    await hydrate();
    showToast('Key 已移除，相关引擎已回退到免费引擎。');
  } catch {
    showToast('移除失败，请稍后重试。', 'error');
  } finally {
    setSaving(false);
  }
}

function bindEvents() {
  els.saveButton.addEventListener('click', () => {
    void handleSave();
  });

  els.selectionMode.addEventListener('change', renderSelectionModeHint);

  els.resetBubbleGlass?.addEventListener('click', () => {
    resetBubbleGlassForm();
    showToast('已恢复默认玻璃参数，点击保存生效。', 'info');
  });

  els.removeDeeplKey.addEventListener('click', () => {
    void removeKey('deepl', els.removeDeeplKey);
  });
  els.removeDeepseekKey.addEventListener('click', () => {
    void removeKey('deepseek', els.removeDeepseekKey);
  });
  els.removeOpenaiKey.addEventListener('click', () => {
    void removeKey('openai', els.removeOpenaiKey);
  });

  els.openaiBaseUrl.addEventListener('change', () => {
    void updateOpenAiPermissionNote();
  });
  els.openaiKey.addEventListener('input', () => {
    void updateOpenAiPermissionNote();
  });

  for (const input of document.querySelectorAll('input')) {
    input.addEventListener('input', () => input.removeAttribute('aria-invalid'));
  }

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      void handleSave();
    }
  });
}

function init() {
  els.versionPill.textContent = `v${chrome.runtime.getManifest().version}`;
  populateSelects();
  buildBubbleGlassControls();
  bindEvents();
  mountLiquidGlass(document.querySelector('.settings-card'), { shine: 0.18 });
  for (const card of document.querySelectorAll('.side-card')) {
    mountLiquidGlass(card, { shine: 0.12 });
  }
  void hydrate();
}

init();
