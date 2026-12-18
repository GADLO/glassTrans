/**
 * Browser mock for the glassTrans live preview.
 *
 * The popup page is the real extension page. Only the `chrome.*` APIs it
 * calls are stubbed here, so edits to popup.html/popup.css/popup.js appear in
 * the preview without a separate card implementation.
 */
(() => {
  const SETTINGS_KEY = 'glasstrans:preview-settings';
  const MAX_TEXT_LENGTH = 5000;

  const languageNames = {
    'zh-CN': '简体中文',
    'zh-TW': '繁體中文',
    en: '英语',
    ja: '日语',
    ko: '韩语',
    fr: '法语',
    de: '德语',
    es: '西班牙语',
    ru: '俄语',
    it: '意大利语',
    pt: '葡萄牙语',
    ar: '阿拉伯语',
    th: '泰语',
    vi: '越南语',
    id: '印尼语',
    tr: '土耳其语',
    nl: '荷兰语',
    pl: '波兰语',
    hi: '印地语',
  };

  const demoTranslations = new Map([
    [
      'The best interfaces disappear. They leave only the thing you wanted to do.',
      '最好的界面是隐形的。它们只留下您想做的事情。',
    ],
    ['Hello world', '你好世界'],
    ['Hello, glassTrans.', '你好，glassTrans。'],
  ]);

  const defaults = {
    targetLang: 'zh-CN',
    engine: 'free',
    selectionMode: 'button',
    openaiBaseUrl: 'https://api.openai.com/v1',
    openaiModel: 'gpt-4o-mini',
    deepseekModel: 'deepseek-chat',
    bubbleGlass: {
      width: 360,
      height: 98,
      radius: 80,
      refraction: 28,
      bezel: 0.6,
      curvature: 4.5,
      chroma: 0.15,
      blur: 1,
      specular: 0.5,
    },
  };

  let settings = { ...defaults };
  try {
    const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    if (stored && typeof stored === 'object') {
      settings = { ...settings, ...stored };
    }
  } catch {
    // A corrupt preview preference simply starts from defaults.
  }

  const persist = () => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // localStorage can be unavailable in a restricted sandbox; the current
      // preview interaction still works for this page load.
    }
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));

  const translatedText = (text, targetLang) => {
    const known = demoTranslations.get(text);
    if (targetLang === 'zh-CN' && known) return known;
    if (targetLang === 'zh-CN') {
      return `这是 glassTrans 的实时预览译文。原文共 ${text.length} 个字符。`;
    }
    const name = languageNames[targetLang] || targetLang;
    return `[${name} preview] ${text}`;
  };

  const isDictionarySelection = (text) => {
    const value = String(text || '').trim();
    if (!value || value.length > 48) return false;
    if (/[.!?。！？…]$/.test(value)) return false;
    return value.split(/\s+/).length <= 4;
  };

  const previewDictionary = (text) => {
    const entry = String(text || '').trim();

    // Mirror the rich "word" payload requested by the real DeepSeek prompt
    // (other_forms, en_summary, en_definitions with phrase/synonyms) so the
    // preview renders the same dictionary sections as the built extension.
    if (/^quick$/i.test(entry)) {
      return {
        mode: 'word',
        entry: 'quick',
        phonetics: { us: '/kwɪk/', uk: '/kwɪk/' },
        other_forms: ['quicker', 'quickest', 'quicks'],
        en_summary:
          'If you are quick, you move with speed. You may be a quick runner or "a quick study" — if you tend to learn things quickly.',
        definitions: [
          { pos: 'adj.', meaning: '快的；迅速的' },
          { pos: 'n.', meaning: '指甲下的嫩肉' },
        ],
        en_definitions: [
          {
            pos: 'adjective',
            meaning: 'moving quickly and lightly',
            phrase: 'quick of foot',
            synonyms: ['agile', 'nimble', 'spry', 'active'],
          },
          {
            pos: 'adjective',
            meaning: 'hurried and brief',
            phrase: 'a quick inspection',
            synonyms: ['fast', 'speedy', 'swift'],
          },
        ],
        examples: [
          {
            en: "A quick start surely can't be much to ask...",
            hl_en: 'quick',
            zh: '一个快速的开局当然少不了……',
            hl_zh: '快速',
            source: 'bbs.qieerxi.com',
          },
        ],
      };
    }

    if (/^quick start$/i.test(entry)) {
      return {
        mode: 'word',
        entry: 'quick start',
        phonetics: { us: '/kwɪk stɑːrt/', uk: '/kwɪk stɑːt/' },
        other_forms: [],
        en_summary:
          'A quick start is a fast, easy way to begin something, especially a project, course or guide.',
        definitions: [
          { pos: 'un.', meaning: '快速启动' },
          { pos: '网络', meaning: '快速入门；快速开始' },
        ],
        en_definitions: [
          {
            pos: 'noun phrase',
            meaning: 'a fast and easy way to begin something',
            phrase: 'a quick start guide',
            synonyms: ['fast start', 'easy start', 'jump start'],
          },
        ],
        examples: [
          {
            en: "A quick start surely can't be much to ask...",
            hl_en: 'quick start',
            zh: '一个快速的开局当然少不了……',
            hl_zh: '快速',
            source: 'preview.local',
          },
        ],
      };
    }

    // Generic short word: keep the same rich shape so any selected word shows
    // the complete CN + EN dictionary layout. The copy is clearly placeholder.
    return {
      mode: 'word',
      entry,
      phonetics: { us: '', uk: '' },
      other_forms: [],
      en_summary: `This is a preview English summary for “${entry}”. The real DeepSeek response supplies the actual definition.`,
      definitions: [{ pos: 'n.', meaning: `「${entry}」的预览释义` }],
      en_definitions: [
        {
          pos: 'noun',
          meaning: `a preview English sense of “${entry}”`,
          phrase: `a ${entry} example`,
          synonyms: [],
        },
      ],
      examples: [
        {
          en: `This is a preview example with ${entry}.`,
          hl_en: entry,
          zh: `这是包含「${entry}」的预览例句。`,
          hl_zh: entry,
          source: '',
        },
      ],
    };
  };


  const stateResponse = () => ({
    success: true,
    state: {
      ...clone(settings),
      engines: {
        free: true,
        deepl: false,
        deepseek: false,
        'openai-compatible': false,
      },
    },
  });

  const handleRuntimeMessage = (message) => {
    if (!message || typeof message !== 'object') {
      return { success: false, error: { code: 'BAD_MESSAGE', message: 'Invalid message.' } };
    }

    switch (message.type) {
      case 'glasstrans:getPopupState':
        return stateResponse();
      case 'glasstrans:updateSetting': {
        const patch = message.patch && typeof message.patch === 'object' ? message.patch : {};
        if (typeof patch.targetLang === 'string') settings.targetLang = patch.targetLang;
        if (typeof patch.engine === 'string') settings.engine = patch.engine;
        persist();
        return { success: true, settings: { targetLang: settings.targetLang, engine: settings.engine } };
      }
      case 'glasstrans:translate': {
        const text = String(message.text || '').trim();
        if (!text) {
          return {
            success: false,
            error: { code: 'EMPTY_TEXT', message: '请输入要翻译的文本。', retryable: false },
          };
        }
        if (text.length > MAX_TEXT_LENGTH) {
          return {
            success: false,
            error: { code: 'TEXT_TOO_LONG', message: `文本不能超过 ${MAX_TEXT_LENGTH} 个字符。`, retryable: false },
          };
        }
        const targetLang = typeof message.targetLang === 'string' ? message.targetLang : settings.targetLang;
        const targetLanguageName = languageNames[targetLang] || targetLang;
        if (message.scene === 'selection') {
          // The selection preview simulates the DeepSeek engine: short words
          // become dictionary cards and whole sentences become translations.
          // This mirrors the real extension when DeepSeek is selected, so the
          // preview shows the same card types and footer as the loaded build.
          const structured = isDictionarySelection(text) ? previewDictionary(text) : null;
          return {
            success: true,
            data: {
              translation: structured
                ? structured.definitions[0]?.meaning || text
                : translatedText(text, targetLang),
              structured,
              targetLang,
              targetLanguageName,
              engine: 'deepseek',
              engineName: 'DeepSeek',
              provider: 'DeepSeek',
              detectedSourceLang: null,
              characterCount: text.length,
            },
          };
        }
        return {
          success: true,
          data: {
            translation: translatedText(text, targetLang),
            targetLang,
            targetLanguageName,
            engine: message.engine || settings.engine,
            engineName: '免费引擎',
            provider: 'Preview',
            detectedSourceLang: null,
            characterCount: text.length,
          },
        };
      }
      default:
        return { success: false, error: { code: 'UNKNOWN_ACTION', message: 'Preview mock does not know this action.' } };
    }
  };

  const toast = (message) => {
    if (typeof document === 'undefined') return;
    let node = document.querySelector('.preview-toast');
    if (!node) {
      node = document.createElement('div');
      node.className = 'preview-toast';
      document.body.append(node);
    }
    node.textContent = message;
    node.classList.add('is-visible');
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => node?.classList.remove('is-visible'), 2400);
  };

  const runtimeMessageListeners = new Set();
  const storageChangeListeners = new Set();

  const runtime = {
    id: 'glasstrans-live-preview',
    lastError: undefined,
    onMessage: {
      addListener: (listener) => {
        if (typeof listener === 'function') runtimeMessageListeners.add(listener);
      },
      removeListener: (listener) => {
        runtimeMessageListeners.delete(listener);
      },
      hasListener: (listener) => runtimeMessageListeners.has(listener),
    },
    getManifest: () => ({ name: 'glassTrans', version: '1.0.0-preview' }),
    getURL: (resource) => new URL(`/${String(resource).replace(/^\/+/, '')}`, location.origin).href,
    openOptionsPage: () => {
      toast('实时预览模式：设置页请在扩展中打开');
    },
    sendMessage: (message, callback) => {
      const delay = message?.type === 'glasstrans:translate' ? 650 : 40;
      const response = handleRuntimeMessage(message);
      const promise = new Promise((resolve) => {
        window.setTimeout(() => resolve(response), delay);
      });
      if (typeof callback === 'function') {
        promise.then(callback, () => callback(undefined));
        return undefined;
      }
      return promise;
    },
  };

  const tabs = {
    getCurrent: (callback) => {
      window.setTimeout(() => callback?.(undefined), 0);
    },
    query: (_query, callback) => {
      window.setTimeout(
        () => callback?.([{ id: 1, windowId: 1, active: true, url: 'https://example.com/' }]),
        0
      );
    },
    sendMessage: (_tabId, message, callback) => {
      const response =
        message?.type === 'glasstrans:ping'
          ? { ready: true, selectionMode: settings.selectionMode }
          : undefined;
      window.setTimeout(() => callback?.(response), 0);
    },
  };

  const storage = {
    local: {
      get(keys, callback) {
        const requested =
          typeof keys === 'string'
            ? [keys]
            : Array.isArray(keys)
              ? keys
              : keys && typeof keys === 'object'
                ? Object.keys(keys)
                : ['glasstrans:settings', SETTINGS_KEY];
        const result = {};
        for (const key of requested) {
          if (key === 'glasstrans:settings' || key === SETTINGS_KEY) {
            result[key] = clone(settings);
          }
        }
        const promise = Promise.resolve(result);
        if (typeof callback === 'function') {
          promise.then(callback);
          return undefined;
        }
        return promise;
      },
      set(values, callback) {
        const incoming =
          values && typeof values === 'object'
            ? values['glasstrans:settings'] || values[SETTINGS_KEY]
            : undefined;
        if (incoming) {
          const oldSettings = clone(settings);
          settings = { ...settings, ...incoming };
          persist();
          const changes = {
            'glasstrans:settings': { oldValue: oldSettings, newValue: clone(settings) },
          };
          for (const listener of storageChangeListeners) {
            try {
              listener(changes, 'local');
            } catch {
              // A broken preview listener must not block the storage write.
            }
          }
        }
        const promise = Promise.resolve();
        if (typeof callback === 'function') {
          promise.then(callback);
          return undefined;
        }
        return promise;
      },
    },
    onChanged: {
      addListener: (listener) => {
        if (typeof listener === 'function') storageChangeListeners.add(listener);
      },
      removeListener: (listener) => {
        storageChangeListeners.delete(listener);
      },
      hasListener: (listener) => storageChangeListeners.has(listener),
    },
  };

  window.chrome = window.chrome || {};
  for (const [name, value] of Object.entries({ runtime, tabs, storage })) {
    try {
      Object.defineProperty(window.chrome, name, {
        value,
        configurable: true,
        writable: true,
      });
    } catch {
      try {
        window.chrome[name] = value;
      } catch {
        // A non-extensible chrome object means we are not running as the
        // preview page; the extension path is unaffected.
      }
    }
  }

  // The settings button closes the Chrome popup after opening options. In the
  // preview there is no options page, so keep the iframe alive.
  window.close = () => {};
})();
