/**
 * glassTrans content script.
 *
 * Captures selections, renders a Shadow DOM translation bubble, and asks the
 * service worker for every translation. It never calls a translation API
 * directly: host pages would apply their own CORS rules to that request.
 */

import cssText from './content.css';
import './shared/liquid-glass-web.js';

(() => {
  if (window.__glassTransContentLoaded) return;
  window.__glassTransContentLoaded = true;

  const MAX_TEXT_LENGTH = 5000;
  const SETTINGS_KEY = 'glasstrans:settings';
  const MESSAGE = {
    TRANSLATE: 'glasstrans:translate',
    OPEN_OPTIONS: 'glasstrans:openOptions',
    TRANSLATE_SELECTION: 'glasstrans:translateSelection',
    PING: 'glasstrans:ping',
  };
  const CONFIG_ERROR_CODES = new Set([
    'ENGINE_NOT_CONFIGURED',
    'PERMISSION_REQUIRED',
    'AUTH_ERROR',
    'INVALID_CONFIG',
  ]);

  const US_FLAG_SVG = `
<svg viewBox="0 0 20 14" width="18" height="12.6" aria-hidden="true">
  <rect width="20" height="14" fill="#fff"/>
  <g fill="#d80027">
    <rect width="20" height="1.08"/>
    <rect y="2.15" width="20" height="1.08"/>
    <rect y="4.31" width="20" height="1.08"/>
    <rect y="6.46" width="20" height="1.08"/>
    <rect y="8.62" width="20" height="1.08"/>
    <rect y="10.77" width="20" height="1.08"/>
    <rect y="12.92" width="20" height="1.08"/>
  </g>
  <rect width="8.5" height="7.54" fill="#0052b4"/>
  <g fill="#fff">
    <circle cx="1.5" cy="1.4" r="0.55"/><circle cx="4.25" cy="1.4" r="0.55"/><circle cx="7" cy="1.4" r="0.55"/>
    <circle cx="2.87" cy="2.5" r="0.55"/><circle cx="5.62" cy="2.5" r="0.55"/>
    <circle cx="1.5" cy="3.6" r="0.55"/><circle cx="4.25" cy="3.6" r="0.55"/><circle cx="7" cy="3.6" r="0.55"/>
    <circle cx="2.87" cy="4.7" r="0.55"/><circle cx="5.62" cy="4.7" r="0.55"/>
    <circle cx="1.5" cy="5.8" r="0.55"/><circle cx="4.25" cy="5.8" r="0.55"/><circle cx="7" cy="5.8" r="0.55"/>
  </g>
</svg>`;

  const UK_FLAG_SVG = `
<svg viewBox="0 0 20 14" width="18" height="12.6" aria-hidden="true">
  <rect width="20" height="14" fill="#012169"/>
  <path d="M0 0L20 14M20 0L0 14" stroke="#fff" stroke-width="2.8"/>
  <path d="M0 0L8.5 5.95M20 0L11.5 5.95M0 14L8.5 8.05M20 14L11.5 8.05" stroke="#c8102e" stroke-width="1.1"/>
  <path d="M10 0V14M0 7H20" stroke="#fff" stroke-width="4.6"/>
  <path d="M10 0V14M0 7H20" stroke="#c8102e" stroke-width="2.8"/>
</svg>`;

  const SPEAKER_SVG = `
<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
  <path d="M3 9v6h4l5 4.5V4.5L7 9H3z" fill="currentColor"/>
  <path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  <path d="M18.4 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
</svg>`;

  const BUBBLE_GLASS_DEFAULTS = {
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
  const BUBBLE_GLASS_LIMITS = {
    width: [280, 480],
    height: [80, 240],
    radius: [0, 120],
    refraction: [0, 48],
    bezel: [0.2, 1],
    curvature: [2, 8],
    chroma: [0, 0.4],
    blur: [0, 12],
    specular: [0, 1],
  };

  function normalizeBubbleGlass(value) {
    const source = value && typeof value === 'object' ? value : {};
    const output = {};
    for (const key of Object.keys(BUBBLE_GLASS_DEFAULTS)) {
      const [min, max] = BUBBLE_GLASS_LIMITS[key];
      const raw = Number(source[key]);
      output[key] = Math.min(
        max,
        Math.max(min, Number.isFinite(raw) ? raw : BUBBLE_GLASS_DEFAULTS[key])
      );
    }
    return output;
  }

  const state = {
    host: null,
    shadow: null,
    ui: null,
    resizeObserver: null,
    phase: 'closed',
    currentText: '',
    anchor: null,
    pointer: null,
    selectionMode: 'button',
    bubbleGlass: { ...BUBBLE_GLASS_DEFAULTS },
    requestSeq: 0,
    translation: '',
    copyTimer: 0,
    hoverTimer: 0,
  };

  let bubbleGlass = null;

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), Math.max(min, max));
  }

  function parseColorValue(value) {
    const match = String(value || '').match(/rgba?\(([^)]+)\)/i);
    if (!match) return null;
    const parts = match[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    if (parts.length < 3 || parts.some((part) => !Number.isFinite(part))) return null;
    return [parts[0], parts[1], parts[2], parts.length > 3 ? parts[3] : 1];
  }

  function compositeColors(fg, bg) {
    const alpha = Math.max(0, Math.min(1, fg[3] ?? 1));
    return [
      fg[0] * alpha + bg[0] * (1 - alpha),
      fg[1] * alpha + bg[1] * (1 - alpha),
      fg[2] * alpha + bg[2] * (1 - alpha),
      1,
    ];
  }

  function relativeLuminance(color) {
    const linear = (value) => {
      const channel = Math.max(0, Math.min(255, value)) / 255;
      return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    };
    return (
      0.2126 * linear(color[0]) +
      0.7152 * linear(color[1]) +
      0.0722 * linear(color[2])
    );
  }

  function averageGradientColor(value) {
    if (!value || value === 'none' || /url\(/i.test(value)) return null;
    const matches = value.match(/rgba?\([^)]*\)/gi) || [];
    if (!matches.length) return null;
    let r = 0;
    let g = 0;
    let b = 0;
    let alpha = 0;
    let total = 0;
    for (const match of matches) {
      const color = parseColorValue(match);
      if (!color) continue;
      const weight = Math.max(0.05, color[3]);
      r += color[0] * weight;
      g += color[1] * weight;
      b += color[2] * weight;
      alpha += color[3] * weight;
      total += weight;
    }
    if (!total) return null;
    return [r / total, g / total, b / total, alpha / total];
  }

  function effectiveBackground(element) {
    const chain = [];
    let node = element;
    while (node) {
      chain.push(node);
      node = node.parentElement;
    }
    let color = [255, 255, 255, 1];
    let known = false;
    let hasImage = false;
    for (let i = chain.length - 1; i >= 0; i -= 1) {
      const style = getComputedStyle(chain[i]);
      const background = parseColorValue(style.backgroundColor);
      if (background && background[3] > 0.01) {
        color = compositeColors(background, color);
        known = true;
      }
      if (style.backgroundImage && style.backgroundImage !== 'none') {
        hasImage = true;
        const gradient = averageGradientColor(style.backgroundImage);
        if (gradient) {
          color = compositeColors(gradient, color);
          known = true;
        }
      }
    }
    return { color, known, hasImage };
  }

  function sampleMediaColor(element) {
    try {
      const tag = element.tagName;
      if (tag !== 'IMG' && tag !== 'VIDEO' && tag !== 'CANVAS') return null;
      if (tag === 'IMG' && (!element.complete || !element.naturalWidth)) return null;
      if (tag === 'VIDEO' && (element.readyState < 2 || !element.videoWidth)) return null;
      if (tag === 'CANVAS' && !element.width) return null;
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) return null;
      context.drawImage(element, 0, 0, 1, 1);
      const data = context.getImageData(0, 0, 1, 1).data;
      return [data[0], data[1], data[2], data[3] / 255];
    } catch {
      return null;
    }
  }

  function isOurElement(element) {
    if (!(element instanceof Element)) return true;
    if (!state.host) return false;
    if (element === state.host || state.host.contains(element)) return true;
    return Boolean(state.shadow && element.getRootNode?.() === state.shadow);
  }

  function luminanceAtPoint(x, y) {
    if (typeof document.elementsFromPoint !== 'function') return null;
    const stack = [...document.elementsFromPoint(x, y)].filter(
      (element) => element instanceof Element && !isOurElement(element)
    );
    for (const element of stack) {
      const mediaColor = sampleMediaColor(element);
      if (mediaColor) return relativeLuminance(mediaColor);
      const background = effectiveBackground(element);
      if (background.hasImage && !background.known) continue;
      if (background.known) return relativeLuminance(background.color);
    }
    return null;
  }

  function inferBubbleTheme() {
    const bubble = state.ui?.bubble;
    if (!bubble) return 'light';
    const rect = bubble.getBoundingClientRect();
    if (!rect.width || !rect.height) return 'light';

    const xs = [0.15, 0.5, 0.85];
    const ys = [0.15, 0.5, 0.85];
    const samples = [];
    let unknownCount = 0;

    for (const ry of ys) {
      for (const rx of xs) {
        const x = Math.min(window.innerWidth - 1, Math.max(0, rect.left + rect.width * rx));
        const y = Math.min(window.innerHeight - 1, Math.max(0, rect.top + rect.height * ry));
        const luminance = luminanceAtPoint(x, y);
        if (luminance === null) unknownCount += 1;
        else samples.push(luminance);
      }
    }

    if (!samples.length || unknownCount >= 5) return 'dark';

    samples.sort((a, b) => a - b);
    const min = samples[0];
    const max = samples[samples.length - 1];
    const median = samples[Math.floor(samples.length / 2)];
    const avg = samples.reduce((sum, v) => sum + v, 0) / samples.length;

    if (max - min > 0.45) return 'dark';
    if (avg > 0.66 && median > 0.62 && min > 0.35) return 'light';
    return 'dark';
  }

  let themeRaf = 0;

  function updateBubbleTheme() {
    const bubble = state.ui?.bubble;
    if (!bubble) return;

    if (themeRaf) cancelAnimationFrame(themeRaf);
    themeRaf = requestAnimationFrame(() => {
      themeRaf = 0;
      const reducedTransparency =
        window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches ||
        window.matchMedia?.('(prefers-contrast: more)').matches;
      bubble.dataset.theme = reducedTransparency ? 'light' : inferBubbleTheme();
    });
  }

  function applySelectionMode(value) {
    state.selectionMode = value === 'button' ? 'button' : 'auto';
  }

  function applyBubbleGlassVars(bubble, glass) {
    if (!bubble) return;
    const sidePad = Math.max(13, Math.round(glass.radius * 0.45));
    bubble.style.setProperty('--bubble-width', `${glass.width}px`);
    bubble.style.setProperty('--bubble-min-height', `${glass.height}px`);
    bubble.style.setProperty('--bubble-radius', `${glass.radius}px`);
    bubble.style.setProperty('--bubble-side-pad', `${sidePad}px`);
  }

  function applyBubbleGlass(value, { live = false } = {}) {
    const next = normalizeBubbleGlass(value);
    state.bubbleGlass = next;
    if (!state.ui?.bubble) return;

    applyBubbleGlassVars(state.ui.bubble, next);
    bubbleGlass?.update({
      radius: next.radius,
      refraction: next.refraction,
      bezel: next.bezel,
      curvature: next.curvature,
      chroma: next.chroma,
      blur: next.blur,
      specular: next.specular,
    });

    if (live && state.host?.isConnected && !state.ui.bubble.hidden) {
      positionBubble();
    }
  }

  function loadSettings() {
    try {
      chrome.storage.local.get(SETTINGS_KEY, (result) => {
        if (chrome.runtime.lastError) return;
        const settings = result?.[SETTINGS_KEY];
        applySelectionMode(settings?.selectionMode);
        applyBubbleGlass(settings?.bubbleGlass);
      });
    } catch {
      // Extension context can disappear while a page is still open.
    }
  }

  function normalizeRect(rect) {
    return {
      left: Number(rect.left) || 0,
      top: Number(rect.top) || 0,
      right: Number(rect.right) || 0,
      bottom: Number(rect.bottom) || 0,
      width: Number(rect.width) || 0,
      height: Number(rect.height) || 0,
    };
  }

  function emptyAnchor() {
    const width = Math.min(360, window.innerWidth - 24);
    const left = (window.innerWidth - width) / 2;
    const top = window.innerHeight / 2 - 40;
    return normalizeRect({
      left,
      top,
      right: left + width,
      bottom: top,
      width,
      height: 0,
    });
  }

  function ensureUi() {
    if (state.host?.isConnected) return;

    const host = document.createElement('div');
    host.setAttribute('data-glasstrans-root', '');
    host.setAttribute('data-glasstrans-ready', 'true');
    host.style.cssText =
      'all:initial!important;position:fixed!important;inset:0 auto auto 0!important;' +
      'width:0!important;height:0!important;z-index:2147483647!important;' +
      'pointer-events:none!important;display:block!important;';

    const shadow = host.attachShadow({ mode: 'open' });

    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(cssText);
      shadow.adoptedStyleSheets = [sheet];
    } catch {
      const style = document.createElement('style');
      style.textContent = cssText;
      shadow.append(style);
    }

    const layer = document.createElement('div');
    layer.innerHTML = `
      <button class="trigger" type="button" aria-label="使用 glassTrans 翻译所选文字" title="悬停或点击翻译" hidden>译</button>
      <section class="bubble" role="dialog" aria-label="glassTrans 划词翻译" hidden>
        <span class="bubble-glass" aria-hidden="true"></span>
        <div class="bubble-top">
          <div class="bubble-brand">
            <span class="bubble-mark" aria-hidden="true">译</span>
            <span class="bubble-name">glassTrans</span>
            <span class="lang-pill" hidden></span>
          </div>
          <button class="close-button" type="button" aria-label="关闭翻译气泡">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8"/>
            </svg>
          </button>
        </div>
        <div class="bubble-body">
          <div class="loading" data-view="loading">
            <div class="loading-title"><span class="mini-spinner"></span>正在翻译</div>
            <div class="skeleton s1"></div>
            <div class="skeleton s2"></div>
            <div class="skeleton s3"></div>
          </div>
          <div class="dict" data-view="dict" hidden></div>
          <p class="translation" data-view="translation" hidden></p>
          <div class="error" data-view="error" hidden>
            <p class="error-message"></p>
            <div class="error-actions">
              <button class="retry" type="button">重试</button>
              <button class="open-settings" type="button" hidden>打开设置</button>
            </div>
          </div>
        </div>
        <div class="bubble-foot" hidden>
          <span class="meta"></span>
          <button class="copy" type="button">复制</button>
        </div>
        <span class="glass-glint" aria-hidden="true"></span>
      </section>
    `;

    shadow.append(layer);
    document.documentElement.append(host);

    const ui = {
      layer,
      dict: shadow.querySelector('[data-view="dict"]'),
      trigger: shadow.querySelector('.trigger'),
      bubble: shadow.querySelector('.bubble'),
      bubbleGlass: shadow.querySelector('.bubble-glass'),
      langPill: shadow.querySelector('.lang-pill'),
      close: shadow.querySelector('.close-button'),
      body: shadow.querySelector('.bubble-body'),
      loading: shadow.querySelector('[data-view="loading"]'),
      translation: shadow.querySelector('[data-view="translation"]'),
      error: shadow.querySelector('[data-view="error"]'),
      errorMessage: shadow.querySelector('.error-message'),
      retry: shadow.querySelector('.retry'),
      openSettings: shadow.querySelector('.open-settings'),
      foot: shadow.querySelector('.bubble-foot'),
      meta: shadow.querySelector('.meta'),
      copy: shadow.querySelector('.copy'),
    };

    applyBubbleGlassVars(ui.bubble, state.bubbleGlass);
    if (ui.bubbleGlass && globalThis.LiquidGlassWeb?.createGlass) {
      try {
        const glass = state.bubbleGlass;
        bubbleGlass = globalThis.LiquidGlassWeb.createGlass(ui.bubbleGlass, {
          mode: 'backdrop',
          fit: true,
          clip: true,
          radius: glass.radius,
          refraction: glass.refraction,
          bezel: glass.bezel,
          curvature: glass.curvature,
          chroma: glass.chroma,
          blur: glass.blur,
          specular: glass.specular,
          specularWidth: 1.8,
          lightAngle: -120,
          fallback: 'blur(16px) saturate(1.5) brightness(1.02)',
        });
      } catch (error) {
        console.warn('[glassTrans] could not create the liquid-glass bubble', error);
      }
    }

    ui.bubble.addEventListener(
      'pointermove',
      (event) => {
        const box = ui.bubble.getBoundingClientRect();
        if (!box.width || !box.height) return;
        ui.bubble.style.setProperty(
          '--glass-x',
          `${((event.clientX - box.left) / box.width) * 100}%`
        );
        ui.bubble.style.setProperty(
          '--glass-y',
          `${((event.clientY - box.top) / box.height) * 100}%`
        );
      },
      { passive: true }
    );
    ui.bubble.addEventListener('pointerenter', () => {
      ui.bubble.classList.add('glass-hover');
    });
    ui.bubble.addEventListener('pointerleave', () => {
      ui.bubble.classList.remove('glass-hover');
    });

    ui.trigger.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      cancelHoverTranslation();
    });
    ui.trigger.addEventListener('pointerenter', (event) => {
      if (event.pointerType && !['mouse', 'pen'].includes(event.pointerType)) {
        return;
      }
      scheduleHoverTranslation();
    });
    ui.trigger.addEventListener('pointerleave', cancelHoverTranslation);
    ui.trigger.addEventListener('pointercancel', cancelHoverTranslation);
    ui.trigger.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      cancelHoverTranslation();
      startTranslation(state.currentText, state.anchor);
    });

    ui.close.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeUi();
    });
    ui.retry.addEventListener('click', () => {
      startTranslation(state.currentText, state.anchor);
    });
    ui.openSettings.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: MESSAGE.OPEN_OPTIONS }).catch(() => {});
    });
    ui.copy.addEventListener('click', () => {
      void copyTranslation();
    });

    state.host = host;
    state.shadow = shadow;
    state.ui = ui;

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        if (state.phase === 'closed' || !state.ui || state.ui.bubble.hidden) return;
        updateBubbleTheme();
      });
      ro.observe(ui.bubble);
      state.resizeObserver = ro;
    }
  }

  function isInsideUi(event) {
    if (!state.host) return false;
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    return path.includes(state.host);
  }

  function readSelection() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;

    const text = selection.toString().trim();
    if (!text || text.length > MAX_TEXT_LENGTH) return null;

    try {
      const range = selection.getRangeAt(0);
      const root = range.commonAncestorContainer.getRootNode?.();
      if (state.shadow && root === state.shadow) return null;

      const rect = normalizeRect(range.getBoundingClientRect());
      if (!rect.width && !rect.height) return null;
      return { text, rect };
    } catch {
      return null;
    }
  }

  function positionTrigger() {
    if (!state.ui || !state.anchor) return;
    const { trigger } = state.ui;
    const margin = 10;
    const gap = 8;

    trigger.style.visibility = 'hidden';
    trigger.style.left = '0px';
    trigger.style.top = '0px';
    const box = trigger.getBoundingClientRect();

    const left = clamp(
      state.anchor.right + gap,
      margin,
      window.innerWidth - box.width - margin
    );
    let top = state.anchor.bottom - box.height;
    if (top < margin) top = state.anchor.top + gap;
    top = clamp(top, margin, window.innerHeight - box.height - margin);

    trigger.style.left = `${Math.round(left)}px`;
    trigger.style.top = `${Math.round(top)}px`;
    trigger.style.visibility = '';
  }

  function positionBubble() {
    if (!state.ui) return;
    const { bubble } = state.ui;
    const margin = 12;
    const gap = 14;

    bubble.style.visibility = 'hidden';
    bubble.style.left = '0px';
    bubble.style.top = '0px';
    const box = bubble.getBoundingClientRect();

    let left;
    let top;

    if (state.pointer) {
      const { x, y } = state.pointer;
      left = x + gap;

      if (left + box.width > window.innerWidth - margin) {
        left = x - box.width - gap;
      }

      top = y - box.height / 2;
    } else if (state.anchor) {
      left = state.anchor.right + gap;
      if (left + box.width > window.innerWidth - margin) {
        left = state.anchor.left - box.width - gap;
      }
      top = state.anchor.top;
    } else {
      return;
    }

    left = clamp(left, margin, window.innerWidth - box.width - margin);
    top = clamp(top, margin, window.innerHeight - box.height - margin);

    bubble.style.left = `${Math.round(left)}px`;
    bubble.style.top = `${Math.round(top)}px`;
    bubble.style.visibility = '';
    updateBubbleTheme();
  }

  function cancelHoverTranslation() {
    if (!state.hoverTimer) return;
    window.clearTimeout(state.hoverTimer);
    state.hoverTimer = 0;
  }

  function scheduleHoverTranslation() {
    cancelHoverTranslation();
    if (state.phase !== 'trigger' || !state.currentText) return;

    state.hoverTimer = window.setTimeout(() => {
      state.hoverTimer = 0;
      if (state.phase !== 'trigger' || !state.currentText) return;
      startTranslation(state.currentText, state.anchor);
    }, 140);
  }

  function showTrigger(info) {
    ensureUi();
    cancelHoverTranslation();
    state.phase = 'trigger';
    state.currentText = info.text;
    state.anchor = normalizeRect(info.rect);
    state.requestSeq += 1;

    state.ui.bubble.hidden = true;
    state.ui.trigger.hidden = false;
    positionTrigger();
  }

  function setBubbleView(view) {
    const { ui } = state;
    if (!ui) return;
    ui.loading.hidden = view !== 'loading';
    ui.dict.hidden = view !== 'dict';
    ui.translation.hidden = view !== 'translation';
    ui.error.hidden = view !== 'error';
    ui.foot.hidden = view !== 'translation' && view !== 'dict';
    ui.body.scrollTop = 0;
  }

  function openBubbleForLoading() {
    ensureUi();
    state.phase = 'loading';
    state.ui.dict.innerHTML = '';
    state.ui.translation.textContent = '';
    state.ui.trigger.hidden = true;
    state.ui.bubble.hidden = false;
    state.ui.langPill.hidden = true;
    state.ui.langPill.textContent = '';
    setBubbleView('loading');
    positionBubble();
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => {
      switch (char) {
        case '&': return '&amp;';
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '"': return '&quot;';
        case "'": return '&#39;';
        default: return char;
      }
    });
  }

  function highlightHtml(text, term) {
    const raw = String(text ?? '');
    const target = String(term ?? '').trim();
    if (!target) return escapeHtml(raw);

    const index = raw.toLowerCase().indexOf(target.toLowerCase());
    if (index < 0) return escapeHtml(raw);

    const before = raw.slice(0, index);
    const match = raw.slice(index, index + target.length);
    const after = raw.slice(index + target.length);

    return (
      escapeHtml(before) +
      `<span class="dict-hl">${escapeHtml(match)}</span>` +
      escapeHtml(after)
    );
  }

  function buildDictionaryCopyText(dict) {
    const lines = [];
    if (dict.entry) lines.push(dict.entry);

    if (Array.isArray(dict.other_forms) && dict.other_forms.length) {
      lines.push(`Other forms: ${dict.other_forms.join('; ')}`);
    }
    if (dict.en_summary) {
      lines.push('');
      lines.push(dict.en_summary);
    }

    for (const def of dict.definitions || []) {
      const pos = String(def.pos || '').trim();
      const meaning = String(def.meaning || '').trim();
      if (meaning) lines.push(pos ? `${pos} ${meaning}` : meaning);
    }

    for (const def of dict.en_definitions || []) {
      lines.push('');
      lines.push(`${def.pos || ''} ${def.meaning || ''}`.trim());
      if (def.phrase) lines.push(`"${def.phrase}"`);
      if (Array.isArray(def.synonyms) && def.synonyms.length) {
        lines.push(`synonyms: ${def.synonyms.join(', ')}`);
      }
    }

    const examples = Array.isArray(dict.examples) ? dict.examples : [];
    if (examples.length) {
      lines.push('');
      examples.forEach((ex, index) => {
        if (ex.en) lines.push(`${index + 1}. ${ex.en}`);
        if (ex.zh) lines.push(ex.zh);
        if (ex.source) lines.push(ex.source);
        lines.push('');
      });
    }

    return lines.join('\n').trim();
  }

  const ttsState = { voices: [] };

  function refreshVoices() {
    if (!('speechSynthesis' in window)) return;
    try {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length) ttsState.voices = voices;
    } catch {}
  }

  function initTts() {
    if (!('speechSynthesis' in window)) return;
    refreshVoices();
    try {
      window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    } catch {}
  }

  function normalizeLang(lang) {
    return String(lang || '').replace('_', '-').toLowerCase();
  }

  function pickVoice(accent) {
    const voices = ttsState.voices.length
      ? ttsState.voices
      : (window.speechSynthesis?.getVoices?.() || []);

    const wanted = accent === 'uk' ? 'en-gb' : 'en-us';
    const norm = (v) => String(v.lang || '').replace('_', '-').toLowerCase();

    const usPreferred = [
      'Google US English',
      'Samantha',
      'Alex',
      'Microsoft Zira - English (United States)',
      'Microsoft Aria Online (Natural) - English (United States)',
    ];
    const ukPreferred = [
      'Google UK English Female',
      'Google UK English Male',
      'Daniel',
      'Microsoft Libby Online (Natural) - English (United Kingdom)',
    ];

    const preferredNames = accent === 'uk' ? ukPreferred : usPreferred;

    for (const name of preferredNames) {
      const hit = voices.find((v) => v.name === name || v.name.includes(name));
      if (hit) return hit;
    }

    const exactLang = voices.filter((v) => norm(v) === wanted);
    const networkVoice = exactLang.find((v) => v.localService === false);
    if (networkVoice) return networkVoice;

    return exactLang[0] || voices.find((v) => norm(v).startsWith('en')) || null;
  }

  function normalizeSpeakText(text) {
    const raw = String(text || '').trim();
    if (!raw) return '';

    const wordAbbr = /^(NATO|NASA|UNESCO|FIFA|AIDS|LASER|RADAR|SCUBA|SIM)$/;
    if (/^[A-Z]{2,5}$/.test(raw) && !wordAbbr.test(raw)) {
      return raw.split('').join(' ');
    }
    return raw;
  }

  function speakText(text, accent = 'us') {
    if (!text || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const targetLang = accent === 'uk' ? 'en-GB' : 'en-US';
    const speakContent = normalizeSpeakText(text);
    if (!speakContent) return;

    refreshVoices();
    const voice = pickVoice(accent);

    if (!voice && ttsState.voices.length) {
      console.warn(`[glassTrans] 没有可用的 ${targetLang} 英文语音包`);
      const btn = state.ui?.dict?.querySelector(`.phon-item[data-accent="${accent}"]`);
      if (btn) {
        const oldTitle = btn.title;
        btn.title = '缺少英文语音包';
        setTimeout(() => {
          btn.title = oldTitle;
        }, 1500);
      }
      return;
    }

    try {
      synth.cancel();
      window.setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(speakContent);
        utterance.lang = targetLang;
        if (voice) utterance.voice = voice;
        utterance.rate = 0.95;
        utterance.pitch = 1;
        synth.speak(utterance);
      }, 30);
    } catch (error) {
      console.warn('[glassTrans] speechSynthesis failed', error);
    }
  }

  function normalizePos(pos) {
    const raw = String(pos || '').trim().toLowerCase().replace(/\.$/, '');
    if (!raw) return 'other';
    if (raw === 'adv' || raw.includes('adverb')) return 'adverb';
    if (raw === 'adj' || raw.includes('adjective')) return 'adjective';
    if (raw === 'pron' || raw.includes('pronoun')) return 'pronoun';
    if (raw === 'n' || raw.includes('noun')) return 'noun';
    if (raw === 'v' || raw.includes('verb')) return 'verb';
    if (raw === 'prep' || raw.includes('preposition')) return 'preposition';
    if (raw === 'conj' || raw.includes('conjunction')) return 'conjunction';
    if (raw === 'art' || raw.includes('article')) return 'article';
    return 'other';
  }

  function formatPhonetic(value) {
    const text = String(value || '').trim();
    if (!text) return '';
    if (text.startsWith('/') || text.startsWith('[')) return text;
    return `/${text}/`;
  }

  function renderDictionary(dict, fallbackEntry) {
    const { ui } = state;
    if (!ui?.dict) return;

    const entry = String(dict.entry || fallbackEntry || state.currentText || '').trim();
    const phonetics = dict.phonetics || {};
    const definitions = Array.isArray(dict.definitions) ? dict.definitions : [];
    const enDefinitions = Array.isArray(dict.en_definitions) ? dict.en_definitions : [];
    const examples = Array.isArray(dict.examples) ? dict.examples : [];
    const otherForms = Array.isArray(dict.other_forms) ? dict.other_forms : [];
    const enSummary = String(dict.en_summary || '').trim();

    const usPhonetic = formatPhonetic(phonetics.us);
    const ukPhonetic = formatPhonetic(phonetics.uk);

    const phoneticsHtml = `
      <div class="dict-phonetics">
        <button class="phon-item speak-btn" type="button" data-accent="us"
          title="${escapeHtml(usPhonetic || '美式发音')}" aria-label="播放美式发音">
          <span class="flag-icon">${US_FLAG_SVG}</span>
          <span class="speaker-icon">${SPEAKER_SVG}</span>
          ${usPhonetic ? `<span class="phon-text">${escapeHtml(usPhonetic)}</span>` : ''}
        </button>
        <button class="phon-item speak-btn" type="button" data-accent="uk"
          title="${escapeHtml(ukPhonetic || '英式发音')}" aria-label="播放英式发音">
          <span class="flag-icon">${UK_FLAG_SVG}</span>
          <span class="speaker-icon">${SPEAKER_SVG}</span>
          ${ukPhonetic ? `<span class="phon-text">${escapeHtml(ukPhonetic)}</span>` : ''}
        </button>
      </div>
    `;

    const defsHtml = definitions.length
      ? `<div class="dict-defs">${definitions
          .map((def) => {
            const posHtml = def.pos
              ? `<span class="def-pos" data-pos="${normalizePos(def.pos)}">${escapeHtml(def.pos)}</span>`
              : '';
            return `
          <div class="def-row">
            ${posHtml}
            <span class="def-meaning">${escapeHtml(def.meaning || '')}</span>
          </div>`;
          })
          .join('')}</div>`
      : '';

    const otherFormsHtml = otherForms.length
      ? `<div class="dict-forms">Other forms: <strong>${otherForms
          .map((form) => escapeHtml(form))
          .join('; ')}</strong></div>`
      : '';

    const enSummaryHtml = enSummary
      ? `<p class="dict-en-summary">${escapeHtml(enSummary)}</p>`
      : '';

    const enDefsHtml = enDefinitions.length
      ? `<div class="en-def-list">${enDefinitions
          .map((def, index) => {
            const posHtml = def.pos
              ? `<span class="en-pos-pill" data-pos="${normalizePos(def.pos)}">${escapeHtml(def.pos)}</span>`
              : '';
            const phraseHtml = def.phrase
              ? `<div class="en-phrase">“${escapeHtml(def.phrase)}”</div>`
              : '';
            const synHtml = Array.isArray(def.synonyms) && def.synonyms.length
              ? `<div class="en-synonyms">synonyms: ${def.synonyms
                  .map(
                    (syn) =>
                      `<button class="en-synonym" type="button" data-synonym="${escapeHtml(syn)}">${escapeHtml(syn)}</button>`
                  )
                  .join(', ')}</div>`
              : '';

            return `
              <div class="en-def-item">
                <div class="en-def-line">
                  <span class="en-def-num">${index + 1}.</span>
                  ${posHtml}
                  <span class="en-def-meaning">${escapeHtml(def.meaning || '')}</span>
                </div>
                ${phraseHtml}
                ${synHtml}
              </div>`;
          })
          .join('')}</div>`
      : '';

    const examplesHtml = examples.length
      ? `<div class="dict-examples">${examples
          .map((ex, index) => {
            const enHtml = highlightHtml(ex.en || '', ex.hl_en || entry);
            const zhHtml = highlightHtml(ex.zh || '', ex.hl_zh || '');
            const sourceHtml = ex.source
              ? `<div class="ex-source">${escapeHtml(ex.source)}</div>`
              : '';

            return `
              <div class="ex-item">
                <div class="ex-en">
                  <span class="ex-num">${index + 1}.</span>
                  <span class="ex-text">${enHtml}</span>
                  <button class="ex-speak" type="button" data-index="${index}" aria-label="播放例句"><span class="speaker-icon">${SPEAKER_SVG}</span></button>
                </div>
                <div class="ex-zh">${zhHtml}</div>
                ${sourceHtml}
              </div>`;
          })
          .join('')}</div>`
      : '';

    ui.dict.innerHTML = `
      <div class="dict-cn">
        <div class="dict-head">
          <div class="dict-word">${escapeHtml(entry)}</div>
          ${phoneticsHtml}
        </div>
        ${defsHtml}
        ${examplesHtml}
      </div>

      <div class="dict-divider"></div>

      <div class="dict-en">
        ${otherFormsHtml}
        ${enSummaryHtml}
        ${enDefsHtml}
      </div>
    `;

    ui.dict.querySelectorAll('.phon-item').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        speakText(entry, button.dataset.accent || 'us');
      });
    });

    ui.dict.querySelectorAll('.ex-speak').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const index = Number(button.dataset.index);
        const ex = examples[index];
        if (ex?.en) speakText(ex.en, 'us');
      });
    });

    ui.dict.querySelectorAll('.en-synonym').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const synonym = button.dataset.synonym;
        if (synonym) startTranslation(synonym, state.anchor);
      });
    });
  }

  function showBubbleTranslation(data) {
    const { ui } = state;
    state.phase = 'result';

    const structured =
      data?.structured && typeof data.structured === 'object'
        ? data.structured
        : null;

    const isWordCard = structured?.mode === 'word';
    const plainTranslation = data?.translation || structured?.translation || '';

    state.translation = isWordCard
      ? buildDictionaryCopyText(structured)
      : plainTranslation;

    ui.langPill.textContent = data.targetLanguageName || '';
    ui.langPill.hidden = !data.targetLanguageName;

    ui.meta.textContent = `${data.engineName || ''} · ${data.provider || ''}${
      data.targetLanguageName ? ` → ${data.targetLanguageName}` : ''
    }`;
    ui.copy.textContent = '复制';

    if (isWordCard) {
      renderDictionary(structured, state.currentText);
      setBubbleView('dict');
    } else {
      ui.translation.textContent = plainTranslation;
      setBubbleView('translation');
    }

    positionBubble();
  }

  function showBubbleError(error) {
    const { ui } = state;
    const code = error?.code || 'UNKNOWN_ERROR';
    const retryable = error?.retryable !== false;
    const isConfigError = CONFIG_ERROR_CODES.has(code);

    state.phase = 'result';
    ui.errorMessage.textContent = error?.message || '翻译失败，请稍后重试。';
    ui.retry.hidden = !retryable;
    ui.openSettings.hidden = !isConfigError;
    ui.langPill.hidden = true;
    setBubbleView('error');
    positionBubble();
  }

  function closeUi() {
    cancelHoverTranslation();
    state.requestSeq += 1;
    state.phase = 'closed';
    state.currentText = '';
    state.anchor = null;
    state.pointer = null;
    state.translation = '';

    if (!state.ui) return;
    state.ui.bubble.classList.remove('glass-hover');
    state.ui.trigger.hidden = true;
    state.ui.trigger.style.left = '0px';
    state.ui.trigger.style.top = '0px';
    state.ui.bubble.hidden = true;
    state.ui.langPill.hidden = true;
    state.ui.langPill.textContent = '';
    state.ui.translation.textContent = '';
    state.ui.errorMessage.textContent = '';
    state.ui.meta.textContent = '';
    state.ui.copy.textContent = '复制';
    state.ui.foot.hidden = true;
    state.ui.body.scrollTop = 0;
    state.ui.dict.innerHTML = '';
  }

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

  function withTimeout(promise, milliseconds, message) {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), milliseconds);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
  }

  async function startTranslation(text, anchor) {
    const normalizedText = String(text || '').trim();
    if (!normalizedText) return;

    state.currentText = normalizedText.slice(0, MAX_TEXT_LENGTH);
    state.anchor = anchor ? normalizeRect(anchor) : emptyAnchor();
    state.requestSeq += 1;
    const requestId = state.requestSeq;

    openBubbleForLoading();

    try {
      const response = await withTimeout(
        sendMessage({
          type: MESSAGE.TRANSLATE,
          text: state.currentText,
          scene: 'selection',
        }),
        50000,
        '翻译超时，请检查网络后重试。'
      );

      if (requestId !== state.requestSeq || state.phase === 'closed') return;

      if (response?.success && response.data) {
        showBubbleTranslation(response.data);
        return;
      }

      showBubbleError(
        response?.error || {
          code: 'UNKNOWN_ERROR',
          message: '翻译失败，请稍后重试。',
          retryable: true,
        }
      );
    } catch (error) {
      if (requestId !== state.requestSeq || state.phase === 'closed') return;
      showBubbleError({
        code: 'NETWORK_ERROR',
        message: error?.message || '翻译失败，请稍后重试。',
        retryable: true,
      });
    }
  }

  async function copyTranslation() {
    if (!state.translation) return;
    let copied = false;

    try {
      await navigator.clipboard.writeText(state.translation);
      copied = true;
    } catch {
      try {
        const helper = document.createElement('textarea');
        helper.value = state.translation;
        helper.setAttribute('readonly', '');
        helper.style.cssText =
          'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none;';
        (state.shadow || document.body).append(helper);
        helper.select();
        copied = document.execCommand('copy');
        helper.remove();
      } catch {
        copied = false;
      }
    }

    if (!state.ui) return;
    window.clearTimeout(state.copyTimer);
    state.ui.copy.textContent = copied ? '已复制' : '复制失败';
    state.copyTimer = window.setTimeout(() => {
      if (state.ui) state.ui.copy.textContent = '复制';
    }, 1500);
  }

  function scheduleSelectionCheck(source = 'mouse') {
    window.setTimeout(() => {
      const selection = readSelection();
      if (!selection) {
        if (state.phase === 'trigger') closeUi();
        return;
      }

      const shouldAutoTranslate =
        source === 'mouse' && state.selectionMode === 'auto';

      if (shouldAutoTranslate) {
        if (
          (state.phase === 'loading' || state.phase === 'result') &&
          selection.text === state.currentText
        ) {
          return;
        }
        startTranslation(selection.text, selection.rect);
        return;
      }

      if (state.phase === 'loading' || state.phase === 'result') return;

      if (state.phase === 'trigger' && selection.text === state.currentText) {
        state.anchor = selection.rect;
        positionTrigger();
        return;
      }

      showTrigger(selection);
    }, 0);
  }

  document.addEventListener(
    'mouseup',
    (event) => {
      if (event.button !== 0 || isInsideUi(event)) return;
      state.pointer = { x: event.clientX, y: event.clientY };
      scheduleSelectionCheck('mouse');
    },
    true
  );

  document.addEventListener(
    'keyup',
    (event) => {
      if (
        event.key === 'Shift' ||
        event.key.startsWith('Arrow') ||
        ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a')
      ) {
        scheduleSelectionCheck('keyboard');
      }
    },
    true
  );

  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!state.host) return;
      if (event.button !== 0) return;
      if (isInsideUi(event)) return;
      if (state.phase === 'trigger') {
        closeUi();
        return;
      }
      if (state.phase === 'loading' || state.phase === 'result') {
        closeUi();
      }
    },
    true
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && state.host) {
        event.preventDefault();
        event.stopPropagation();
        closeUi();
      }
    },
    true
  );

  window.addEventListener(
    'scroll',
    (event) => {
      if (!state.host) return;
      if (isInsideUi(event)) return;
      closeUi();
    },
    true
  );

  window.addEventListener('resize', () => {
    if (!state.host) return;
    if (state.phase === 'trigger') positionTrigger();
    else positionBubble();
  });

  window.addEventListener('pagehide', () => {
    if (state.host) closeUi();
  });

  initTts();
  ensureUi();
  loadSettings();
  try {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local' || !changes[SETTINGS_KEY]) return;
      const next = changes[SETTINGS_KEY].newValue || {};
      applySelectionMode(next.selectionMode);
      applyBubbleGlass(next.bubbleGlass, { live: true });
    });
  } catch {
    // Ignore an invalidated extension context; the page will reload it.
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message !== 'object') return false;

    if (message.type === MESSAGE.PING) {
      sendResponse({ ready: true, selectionMode: state.selectionMode });
      return false;
    }

    if (message.type !== MESSAGE.TRANSLATE_SELECTION) return false;

    const text = String(message.text || '').trim().slice(0, MAX_TEXT_LENGTH);
    if (!text) return false;

    const selection = readSelection();
    const anchor =
      selection && selection.text.includes(text.slice(0, 20))
        ? selection.rect
        : emptyAnchor();

    void startTranslation(text, anchor);
    sendResponse({ success: true });
    return false;
  });
})();