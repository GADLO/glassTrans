/**
 * Refractive glass card layer for the popup.
 *
 * The card itself has no background: the engine attaches
 * backdrop-filter: url(#…) to a transparent full-card layer, so whatever is
 * behind the popup (the preview page, or the popup window surface) is the
 * backdrop that gets refracted. The real content stays crisp above the glass.
 * The vendored engine is imported here so the popup bundle (and the DSH
 * preview's ESM popup.js) is self-contained; it exposes globalThis.LiquidGlassWeb.
 */

import './liquid-glass-web.js';

const mounted = new WeakSet();
let fallbackNotice = false;

function missingEngine() {
  if (!fallbackNotice && typeof console !== 'undefined') {
    fallbackNotice = true;
    console.warn('[glassTrans] LiquidGlassWeb engine is not loaded; keeping the CSS fallback card.');
  }
}

/**
 * Mount the refractive glass layers on an element with a transparent
 * `.glass-backdrop` layer. The element must be positioned and clip its children.
 * @param {HTMLElement} element
 * @param {{radius?: number, optics?: Record<string, number|boolean|string>, glint?: boolean}} options
 */
export function mountGlassCard(element, options = {}) {
  if (!element || mounted.has(element)) return null;
  const engine = globalThis.LiquidGlassWeb;
  if (!engine || typeof engine.createGlass !== 'function') {
    missingEngine();
    return null;
  }

  mounted.add(element);

  let backdrop = element.querySelector(':scope > .glass-backdrop');
  let tint = element.querySelector(':scope > .glass-tint');
  let glint = element.querySelector(':scope > .glass-glint');

  if (!backdrop) {
    backdrop = document.createElement('span');
    backdrop.className = 'glass-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    element.prepend(backdrop);
  }
  if (!tint) {
    tint = document.createElement('span');
    tint.className = 'glass-tint';
    tint.setAttribute('aria-hidden', 'true');
    backdrop.insertAdjacentElement('afterend', tint);
  }
  if (options.glint !== false && !glint) {
    glint = document.createElement('span');
    glint.className = 'glass-glint';
    glint.setAttribute('aria-hidden', 'true');
    element.append(glint);
  }

  const computed = getComputedStyle(element);
  const radius = Number.isFinite(options.radius)
    ? options.radius
    : parseFloat(computed.borderTopLeftRadius) || 24;

  const optics = {
    mode: 'backdrop',
    fit: true,
    clip: true,
    radius,
    refraction: 28,
    bezel: 0.6,
    curvature: 4,
    chroma: 0,
    blur: 4,
    specular: 0.7,
    specularWidth: 2,
    lightAngle: -120,
    fallback: 'blur(20px) saturate(1.6) brightness(1.02)',
    ...(options.optics || {}),
  };

  let glass;
  try {
    glass = engine.createGlass(backdrop, optics);
  } catch (error) {
    mounted.delete(element);
    console.warn('[glassTrans] could not create the liquid-glass card', error);
    return null;
  }

  const onPointerMove = (event) => {
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) return;
    element.style.setProperty('--glass-x', `${((event.clientX - box.left) / box.width) * 100}%`);
    element.style.setProperty('--glass-y', `${((event.clientY - box.top) / box.height) * 100}%`);
  };
  const onPointerEnter = () => element.classList.add('glass-hover');
  const onPointerLeave = () => element.classList.remove('glass-hover');

  if (options.glint !== false) {
    element.addEventListener('pointermove', onPointerMove, { passive: true });
    element.addEventListener('pointerenter', onPointerEnter, { passive: true });
    element.addEventListener('pointerleave', onPointerLeave, { passive: true });
  }

  return {
    glass,
    refresh: () => glass.flush(),
    destroy() {
      element.removeEventListener('pointermove', onPointerMove);
      element.removeEventListener('pointerenter', onPointerEnter);
      element.removeEventListener('pointerleave', onPointerLeave);
      element.classList.remove('glass-hover');
      glass.destroy();
      backdrop.remove();
      tint.remove();
      glint?.remove();
      mounted.delete(element);
    },
  };
}
