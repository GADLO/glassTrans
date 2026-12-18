import {
  ENGINES,
  ENGINE_IDS,
  LANGUAGES,
  MAX_TEXT_LENGTH,
  MESSAGE,
  getEngine,
  getLanguage,
} from '../shared/constants.js';
import { mountGlassCard } from '../shared/glass-card.js';

// The action popup is a separate Chrome window with no webpage behind it.
// In the real popup, paint a dark ambient page behind the transparent card so
// white copy stays readable and the glass has something to refract. The DSH
// preview page supplies its own mock webpage instead.
if (!new URLSearchParams(location.search).has('preview')) {
  document.body.classList.add('is-extension-popup');
}

const els = {
  app: document.getElementById('app'),
  settingsButton: document.getElementById('settingsButton'),
  sourceText: document.getElementById('sourceText'),
  charCount: document.getElementById('charCount'),
  clearButton: document.getElementById('clearButton'),
  translateButton: document.getElementById('translateButton'),
  buttonLabel: document.querySelector('#translateButton .button-label'),
  shortcutHint: document.getElementById('shortcutHint'),
  resultPanel: document.getElementById('resultPanel'),
  resultScroll: document.getElementById('resultScroll'),
  placeholderView: document.getElementById('placeholderView'),
  selectionHint: document.getElementById('selectionHint'),
  loadingView: document.getElementById('loadingView'),
  translationView: document.getElementById('translationView'),
  translationText: document.getElementById('translationText'),
  errorView: document.getElementById('errorView'),
  errorMessage: document.getElementById('errorMessage'),
  retryButton: document.getElementById('retryButton'),
  errorSettingsButton: document.getElementById('errorSettingsButton'),
  resultMeta: document.getElementById('resultMeta'),
  copyButton: document.getElementById('copyButton'),
  copyLabel: document.getElementById('copyLabel'),
  langGroup: document.getElementById('langGroup'),
  engineGroup: document.getElementById('engineGroup'),
  langChip: document.getElementById('langChip'),
  engineChip: document.getElementById('engineChip'),
  langValue: document.getElementById('langValue'),
  engineValue: document.getElementById('engineValue'),
  langPanel: document.getElementById('langPanel'),
  enginePanel: document.getElementById('enginePanel'),
  languageList: document.getElementById('languageList'),
  languageCount: document.getElementById('languageCount'),
  engineList: document.getElementById('engineList'),
  toast: document.getElementById('toast'),
};

const state = {
  targetLang: 'zh-CN',
  engine: ENGINE_IDS.FREE,
  engines: {
    [ENGINE_IDS.FREE]: true,
    [ENGINE_IDS.DEEPL]: false,
    [ENGINE_IDS.DEEPSEEK]: false,
    [ENGINE_IDS.OPENAI]: false,
  },
  expandedChip: null,
  busy: false,
  requestSeq: 0,
  lastResult: '',
  toastTimer: 0,
  copyTimer: 0,
};

const CONFIG_ERROR_CODES = new Set([
  'ENGINE_NOT_CONFIGURED',
  'PERMISSION_REQUIRED',
  'AUTH_ERROR',
  'INVALID_CONFIG',
]);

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

function sendTabMessage(tabId, message) {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, message, (response) => {
      const error = chrome.runtime.lastError;
      if (error) {
        reject(new Error(error.message));
        return;
      }
      resolve(response);
    });
  });
}

function getCurrentTab() {
  return new Promise((resolve) => {
    chrome.tabs.getCurrent((tab) => resolve(tab || null));
  });
}

async function checkSelectionAvailability() {
  // When this page is opened directly in a tab (for development/screenshots),
  // there is no "current webpage" to ping and the hint stays neutral.
  if (await getCurrentTab()) return;

  let tab;
  try {
    [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  } catch {
    return;
  }
  if (!tab?.id) return;

  try {
    const response = await sendTabMessage(tab.id, { type: MESSAGE.PING });
    if (!response?.ready) throw new Error('Content script not ready');
    const isButtonMode = response.selectionMode === 'button';
    els.selectionHint.textContent = isButtonMode
      ? '选中网页文字，悬停「译」卡片即可翻译'
      : '选中网页文字，松开鼠标即可翻译';
    els.selectionHint.classList.remove('is-warning');
  } catch {
    els.selectionHint.textContent =
      '当前页面无法划词：请刷新页面或检查站点访问权限';
    els.selectionHint.classList.add('is-warning');
  }
}

function withTimeout(promise, milliseconds, message) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), milliseconds);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function setShortcutHint() {
  const isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  els.shortcutHint.textContent = isApple ? '⌘ ↵' : 'Ctrl ↵';
}

function showToast(message) {
  window.clearTimeout(state.toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add('is-visible');
  state.toastTimer = window.setTimeout(() => {
    els.toast.classList.remove('is-visible');
  }, 2200);
}

function openOptions() {
  try {
    chrome.runtime.openOptionsPage();
    window.close();
  } catch {
    window.open(chrome.runtime.getURL('options/options.html'), '_blank');
  }
}

function updateComposerState() {
  const length = els.sourceText.value.length;
  els.charCount.textContent = `${length} / ${MAX_TEXT_LENGTH}`;
  els.charCount.style.color =
    length >= MAX_TEXT_LENGTH * 0.9 ? 'rgba(255, 190, 160, 0.68)' : '';
  els.clearButton.disabled = state.busy || length === 0;
  els.translateButton.disabled = state.busy || els.sourceText.value.trim().length === 0;
}

function setBusy(busy) {
  state.busy = busy;
  els.translateButton.classList.toggle('is-loading', busy);
  els.buttonLabel.textContent = busy ? '翻译中' : '翻译';
  els.sourceText.readOnly = busy;
  els.resultPanel.setAttribute('aria-busy', String(busy));
  updateComposerState();
}

function switchResultView(view) {
  els.placeholderView.hidden = view !== 'placeholder';
  els.loadingView.hidden = view !== 'loading';
  els.translationView.hidden = view !== 'translation';
  els.errorView.hidden = view !== 'error';
  els.copyButton.hidden = view !== 'translation';
  els.resultMeta.hidden = view !== 'translation';
  els.resultScroll.scrollTop = 0;
}

function showLoading() {
  switchResultView('loading');
}

function showTranslation(data) {
  state.lastResult = data.translation;
  els.translationText.textContent = data.translation;
  els.resultMeta.textContent = `${data.engineName} · ${data.provider} → ${data.targetLanguageName}`;
  switchResultView('translation');
}

function showError(error) {
  const code = error?.code || 'UNKNOWN_ERROR';
  const message = error?.message || '翻译失败，请稍后重试。';
  const retryable = error?.retryable !== false;

  state.lastResult = '';
  els.errorMessage.textContent = message;
  els.retryButton.hidden = !retryable;
  els.errorSettingsButton.hidden = !CONFIG_ERROR_CODES.has(code);
  switchResultView('error');
}

function showPlaceholder() {
  state.lastResult = '';
  els.translationText.textContent = '';
  els.resultMeta.textContent = '';
  els.copyLabel.textContent = '复制';
  switchResultView('placeholder');
}

function applyStateToChips() {
  const language = getLanguage(state.targetLang);
  const engine = getEngine(state.engine);
  els.langValue.textContent = language.name;
  els.engineValue.textContent = engine.name;
  els.langChip.setAttribute(
    'aria-label',
    `目标语言：${language.name}，点击展开语言列表`
  );
  els.engineChip.setAttribute(
    'aria-label',
    `翻译引擎：${engine.name}，点击展开引擎列表`
  );
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderLanguageOptions() {
  els.languageList.replaceChildren();
  els.languageCount.textContent = `${LANGUAGES.length} 种`;

  for (const language of LANGUAGES) {
    const option = makeElement('button', 'option');
    option.type = 'button';
    option.dataset.code = language.code;
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', String(language.code === state.targetLang));

    if (language.code === state.targetLang) option.classList.add('is-selected');

    const indicator = makeElement('span', 'option-indicator');
    indicator.setAttribute('aria-hidden', 'true');
    const name = makeElement('span', 'option-name', language.name);
    const sub = makeElement('span', 'option-sub', language.enName);

    option.append(indicator, name, sub);
    option.addEventListener('click', () => {
      void selectLanguage(language.code);
    });

    els.languageList.append(option);
  }
}

function renderEngineOptions() {
  els.engineList.replaceChildren();

  for (const engine of ENGINES) {
    const available = Boolean(state.engines[engine.id]);
    const option = makeElement('button', 'option engine-option');
    option.type = 'button';
    option.dataset.engine = engine.id;
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', String(engine.id === state.engine));
    option.setAttribute(
      'aria-label',
      `${engine.name}，${available ? '已配置' : '未配置，点击前往设置'}`
    );

    if (engine.id === state.engine) option.classList.add('is-selected');
    if (!available) option.classList.add('is-unconfigured');

    const indicator = makeElement('span', 'option-indicator');
    indicator.setAttribute('aria-hidden', 'true');

    const copy = makeElement('span', 'option-copy');
    const titleRow = makeElement('span', 'option-title-row');
    titleRow.append(
      makeElement('span', 'option-name', engine.name),
      makeElement('span', 'option-sub', engine.enName)
    );
    const description = makeElement('span', 'option-desc', engine.description);
    copy.append(titleRow, description);

    const status = makeElement(
      'span',
      `engine-status${available ? '' : ' is-missing'}`,
      available ? (engine.id === ENGINE_IDS.FREE ? '可用' : '已配置') : '未配置'
    );

    option.append(indicator, copy, status);
    option.addEventListener('click', () => {
      if (!available) {
        openOptions();
        return;
      }
      void selectEngine(engine.id);
    });

    els.engineList.append(option);
  }
}

function renderOptions() {
  renderLanguageOptions();
  renderEngineOptions();
}

function renderPanelState() {
  const panels = [
    { name: 'lang', group: els.langGroup, chip: els.langChip, panel: els.langPanel },
    { name: 'engine', group: els.engineGroup, chip: els.engineChip, panel: els.enginePanel },
  ];

  for (const item of panels) {
    const expanded = state.expandedChip === item.name;
    item.group.classList.toggle('is-expanded', expanded);
    item.chip.classList.toggle('is-open', expanded);
    item.chip.setAttribute('aria-expanded', String(expanded));
    item.panel.classList.toggle('is-open', expanded);
    item.panel.setAttribute('aria-hidden', String(!expanded));
    item.panel.inert = !expanded;
  }

  if (state.expandedChip) {
    const panel =
      state.expandedChip === 'lang' ? els.langPanel : els.enginePanel;
    const list = panel.querySelector('.option-list');
    const selected = panel.querySelector('.option.is-selected');
    if (selected && list) {
      window.setTimeout(() => {
        const listRect = list.getBoundingClientRect();
        const selectedRect = selected.getBoundingClientRect();
        const offset =
          selectedRect.top - listRect.top - list.clientHeight / 2 + selectedRect.height / 2;
        list.scrollTop = Math.max(0, list.scrollTop + offset);
      }, 60);
    }
  }
}

function setExpandedChip(name) {
  state.expandedChip = state.expandedChip === name ? null : name;
  renderPanelState();
}

function closePanels() {
  if (!state.expandedChip) return;
  state.expandedChip = null;
  renderPanelState();
}

async function commitSetting(patch) {
  const previous = {
    targetLang: state.targetLang,
    engine: state.engine,
  };
  Object.assign(state, patch);
  applyStateToChips();
  renderOptions();
  closePanels();

  try {
    const response = await sendMessage({
      type: MESSAGE.UPDATE_SETTING,
      patch,
    });
    if (!response?.success) {
      throw new Error(response?.error?.message || '设置保存失败。');
    }
  } catch (error) {
    Object.assign(state, previous);
    applyStateToChips();
    renderOptions();
    showToast(error.message || '设置保存失败，请重试。');
  }
}

async function selectLanguage(code) {
  if (code === state.targetLang) {
    closePanels();
    return;
  }
  await commitSetting({ targetLang: code });
}

async function selectEngine(engineId) {
  if (engineId === state.engine) {
    closePanels();
    return;
  }
  await commitSetting({ engine: engineId });
}

async function translateCurrentText() {
  if (state.busy) return;
  const text = els.sourceText.value.trim();
  if (!text) {
    showToast('请先输入要翻译的文本。');
    els.sourceText.focus();
    return;
  }
  if (text.length > MAX_TEXT_LENGTH) {
    showToast(`文本不能超过 ${MAX_TEXT_LENGTH} 个字符。`);
    return;
  }

  const requestId = ++state.requestSeq;
  setBusy(true);
  showLoading();

  try {
    const response = await withTimeout(
      sendMessage({
        type: MESSAGE.TRANSLATE,
        text,
        targetLang: state.targetLang,
        engine: state.engine,
        scene: 'popup',
      }),
      // DeepSeek reasoner can take up to 45 s in the background.
      50000,
      '翻译超时，请检查网络后重试。'
    );

    if (requestId !== state.requestSeq) return;

    if (response?.success && response.data) {
      showTranslation(response.data);
      return;
    }

    showError(
      response?.error || {
        code: 'UNKNOWN_ERROR',
        message: '翻译失败，请稍后重试。',
        retryable: true,
      }
    );
  } catch (error) {
    if (requestId !== state.requestSeq) return;
    showError({
      code: 'NETWORK_ERROR',
      message: error?.message || '翻译失败，请稍后重试。',
      retryable: true,
    });
  } finally {
    if (requestId === state.requestSeq) setBusy(false);
  }
}

function clearAll() {
  if (state.busy) return;
  state.requestSeq += 1;
  els.sourceText.value = '';
  updateComposerState();
  showPlaceholder();
  els.sourceText.focus();
  if (state.expandedChip) closePanels();
}

async function copyResult() {
  if (!state.lastResult) return;

  try {
    await navigator.clipboard.writeText(state.lastResult);
  } catch {
    const helper = document.createElement('textarea');
    helper.value = state.lastResult;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.append(helper);
    helper.select();
    const copied = document.execCommand('copy');
    helper.remove();
    if (!copied) {
      showToast('复制失败，请手动选择译文。');
      return;
    }
  }

  window.clearTimeout(state.copyTimer);
  els.copyLabel.textContent = '已复制';
  state.copyTimer = window.setTimeout(() => {
    els.copyLabel.textContent = '复制';
  }, 1500);
}

async function hydrateState() {
  try {
    const response = await sendMessage({ type: MESSAGE.GET_POPUP_STATE });
    if (!response?.success || !response.state) {
      throw new Error(response?.error?.message || '无法读取设置。');
    }

    const next = response.state;
    state.targetLang = next.targetLang || state.targetLang;
    state.engine = next.engine || state.engine;
    state.engines = {
      ...state.engines,
      ...(next.engines || {}),
    };
  } catch {
    showToast('设置读取失败，已使用默认值。');
  }

  applyStateToChips();
  renderOptions();
  renderPanelState();
}

function bindEvents() {
  els.sourceText.addEventListener('input', updateComposerState);
  els.sourceText.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      void translateCurrentText();
    }
  });

  els.translateButton.addEventListener('click', () => {
    void translateCurrentText();
  });
  els.clearButton.addEventListener('click', clearAll);
  els.copyButton.addEventListener('click', () => {
    void copyResult();
  });
  els.retryButton.addEventListener('click', () => {
    void translateCurrentText();
  });
  els.errorSettingsButton.addEventListener('click', openOptions);
  els.settingsButton.addEventListener('click', openOptions);

  els.langChip.addEventListener('click', (event) => {
    event.stopPropagation();
    setExpandedChip('lang');
  });
  els.engineChip.addEventListener('click', (event) => {
    event.stopPropagation();
    setExpandedChip('engine');
  });

  document.addEventListener('pointerdown', (event) => {
    if (!state.expandedChip) return;
    if (!event.target.closest('.chip-group')) closePanels();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.expandedChip) {
      event.preventDefault();
      closePanels();
    }
  });
}

async function init() {
  setShortcutHint();
  bindEvents();
  applyStateToChips();
  renderOptions();
  renderPanelState();
  updateComposerState();
  mountGlassCard(els.app, {
    radius: 36,
    optics: {
      // Transparent glass: the page/window behind the card is the backdrop.
      refraction: 30,
      bezel: 0.8,
      curvature: 4,
      chroma: 0,
      blur: 4,
      specular: 0.85,
      specularWidth: 2.2,
      lightAngle: -120,
    },
  });
  await hydrateState();
  await checkSelectionAvailability();
}

void init();
