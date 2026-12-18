/**
 * Live tuner for the selection card glass, shown only in the preview.
 * It mirrors the playground sliders and writes `bubbleGlass` into the mock
 * storage; the real content script listens and applies the values live.
 * Preview-only values live in localStorage and do not change extension
 * settings; the extension Options page exposes the same controls.
 */
(() => {
  const SETTINGS_KEY = 'glasstrans:settings';
  const DEFAULTS = {
    width: 360,
    height: 98,
    radius: 80,
    refraction: 28,
    bezel: 0.6,
    curvature: 4.5,
    chroma: 0.15,
    blur: 1,
    specular: 0.5,
  };
  const FIELDS = [
    { key: 'width', label: '宽度', min: 280, max: 480, step: 1, decimals: 0 },
    { key: 'height', label: '高度', min: 80, max: 240, step: 1, decimals: 0 },
    { key: 'radius', label: '圆角', min: 0, max: 120, step: 1, decimals: 0 },
    { key: 'refraction', label: '折射', min: 0, max: 48, step: 1, decimals: 0 },
    { key: 'bezel', label: '边缘宽度', min: 0.2, max: 1, step: 0.05, decimals: 2 },
    { key: 'curvature', label: '曲率', min: 2, max: 8, step: 0.5, decimals: 1 },
    { key: 'chroma', label: '色散', min: 0, max: 0.4, step: 0.05, decimals: 2 },
    { key: 'blur', label: '磨砂', min: 0, max: 12, step: 0.5, decimals: 1 },
    { key: 'specular', label: '高光', min: 0, max: 1, step: 0.05, decimals: 2 },
  ];

  const normalize = (value) => {
    const source = value && typeof value === 'object' ? value : {};
    const out = {};
    for (const field of FIELDS) {
      const raw = Number(source[field.key]);
      const next = Number.isFinite(raw) ? raw : DEFAULTS[field.key];
      out[field.key] = Math.min(field.max, Math.max(field.min, next));
    }
    return out;
  };

  const format = (field, value) => Number(value).toFixed(field.decimals);

  const paint = (input, field) => {
    const min = Number(input.min);
    const max = Number(input.max);
    const value = Number(input.value);
    const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct))}%`);
    const out = document.getElementById(`tuner-${field.key}-value`);
    if (out) out.textContent = format(field, value);
  };

  let settings = { bubbleGlass: { ...DEFAULTS } };
  let pending = 0;

  const readControls = () => {
    const raw = {};
    for (const field of FIELDS) {
      const input = document.getElementById(`tuner-${field.key}`);
      raw[field.key] = input ? Number(input.value) : DEFAULTS[field.key];
    }
    return normalize(raw);
  };

  const persist = () => {
    const glass = readControls();
    const next = { ...settings, bubbleGlass: glass };
    settings = next;
    try {
      chrome.storage.local.set({ [SETTINGS_KEY]: next });
    } catch {
      // The preview may be served without the mock; sliders still update locally.
    }
  };

  const schedulePersist = () => {
    if (pending) return;
    pending = window.setTimeout(() => {
      pending = 0;
      persist();
    }, 40);
  };

  const applyToControls = (glass) => {
    const normalized = normalize(glass);
    for (const field of FIELDS) {
      const input = document.getElementById(`tuner-${field.key}`);
      if (!input) continue;
      input.value = String(normalized[field.key]);
      paint(input, field);
    }
  };

  const build = () => {
    const root = document.createElement('div');
    root.className = 'glass-tuner-root';
    root.innerHTML = `
      <button class="glass-tuner-toggle" id="glassTunerToggle" type="button" aria-expanded="true">调参</button>
      <aside class="glass-tuner" id="glassTuner" aria-label="划词卡片玻璃参数">
        <header class="glass-tuner-head">
          <div>
            <span class="glass-tuner-kicker">SELECTION CARD</span>
            <strong>玻璃参数</strong>
          </div>
          <button class="glass-tuner-close" id="glassTunerClose" type="button" aria-label="收起调参面板">收起</button>
        </header>
        <div class="glass-tuner-grid">
          ${FIELDS.map((field) => `
            <label class="tuner-field" for="tuner-${field.key}">
              <span class="tuner-head">
                <span class="tuner-label">${field.label}</span>
                <span class="tuner-value" id="tuner-${field.key}-value"></span>
              </span>
              <input class="tuner-range" id="tuner-${field.key}" type="range"
                min="${field.min}" max="${field.max}" step="${field.step}" />
            </label>`).join('')}
        </div>
        <footer class="glass-tuner-foot">
          <span>实时生效 · 仅当前预览；高度为最小值</span>
          <button class="glass-tuner-reset" id="glassTunerReset" type="button">恢复默认</button>
        </footer>
      </aside>
    `;
    document.body.append(root);

    const panel = root.querySelector('#glassTuner');
    const toggle = root.querySelector('#glassTunerToggle');
    const close = root.querySelector('#glassTunerClose');
    const setOpen = (open) => {
      panel.classList.toggle('is-collapsed', !open);
      toggle.classList.toggle('is-visible', !open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setOpen(true));
    close.addEventListener('click', () => setOpen(false));

    for (const field of FIELDS) {
      const input = root.querySelector(`#tuner-${field.key}`);
      paint(input, field);
      input.addEventListener('input', () => {
        paint(input, field);
        schedulePersist();
      });
    }

    root.querySelector('#glassTunerReset').addEventListener('click', () => {
      applyToControls(DEFAULTS);
      if (pending) {
        window.clearTimeout(pending);
        pending = 0;
      }
      persist();
    });
    setOpen(true);
  };

  const start = () => {
    build();
    try {
      chrome.storage.local.get(SETTINGS_KEY, (result) => {
        const stored = result?.[SETTINGS_KEY] || {};
        settings = { ...stored, bubbleGlass: normalize(stored.bubbleGlass) };
        applyToControls(settings.bubbleGlass);
        persist();
      });
    } catch {
      applyToControls(DEFAULTS);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
