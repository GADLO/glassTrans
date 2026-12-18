/**
 * A small, vanilla adaptation of Glisse's liquid-glass rim.
 *
 * Glisse (https://github.com/0kzh/glisse, MIT, Copyright (c) 2026 Kelvin
 * Zhang) paints a rounded rim whose brightness follows the surface normal,
 * then layers that rim under a tinted backdrop blur. This module reproduces
 * the card-level part of that idea with a runtime canvas: no React, WebGL or
 * external stylesheet is required. See THIRD_PARTY_NOTICES.md.
 */

const RIM_WIDTH = 1.22;
const GLOW = 0.31;
const GLOW_FALL = 2.1;
const GLOW_REACH = 7;
const MAX_CACHE = 20;
const rimCache = new Map();
const mountedElements = new WeakSet();

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function edgeOf(x, y, halfWidth, halfHeight, radius, edge) {
  const qx = Math.abs(x) - halfWidth + radius;
  const qy = Math.abs(y) - halfHeight + radius;

  if (qx > 0 && qy > 0) {
    const length = Math.hypot(qx, qy) || 1;
    edge.distance = length - radius;
    edge.x = qx / length;
    edge.y = qy / length;
  } else if (qx > qy) {
    edge.distance = qx - radius;
    edge.x = 1;
    edge.y = 0;
  } else {
    edge.distance = qy - radius;
    edge.x = 0;
    edge.y = 1;
  }
}

/**
 * Build a white rim image in the spirit of Glisse's alongRimMap. The alpha is
 * strongest where the rounded edge faces up, which reads as a lens lit from
 * above when composited over dark glass.
 */
function buildRim(width, height, radius, shine, density) {
  const key = `${width}x${height}:${radius}:${shine}:${density}`;
  const cached = rimCache.get(key);
  if (cached) return cached;

  const columns = Math.max(1, Math.round(width * density));
  const rows = Math.max(1, Math.round(height * density));
  const canvas = document.createElement('canvas');
  canvas.width = columns;
  canvas.height = rows;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return '';

  const image = context.createImageData(columns, rows);
  const data = image.data;
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const corner = clamp(radius, 0, Math.min(halfWidth, halfHeight));
  const half = 0.5 / density;
  const at = { distance: 0, x: 0, y: 0 };

  for (let row = 0; row < rows; row += 1) {
    const y = ((row + 0.5) / rows) * height - halfHeight;
    if (halfHeight - Math.abs(y) > GLOW_REACH + 2 / density) continue;

    for (let column = 0; column < columns; column += 1) {
      const x = ((column + 0.5) / columns) * width - halfWidth;
      edgeOf(x, y, halfWidth, halfHeight, corner, at);

      const depth = -at.distance;
      if (depth < -half || depth > GLOW_REACH) continue;

      const facing = at.y;
      if (facing <= 0) continue;

      const inside = Math.max(0, depth);
      const along = inside / RIM_WIDTH;
      const line = along < 1 ? 1 - along ** 1.5 : 0;
      const glow =
        GLOW *
        Math.exp(-inside / GLOW_FALL) *
        (1 - inside / GLOW_REACH);
      const alpha =
        shine *
        facing ** 3 *
        Math.max(line, glow) *
        clamp((depth + half) * density, 0, 1);
      if (alpha <= 0) continue;

      const index = (row * columns + column) * 4;
      data[index] = 255;
      data[index + 1] = 255;
      data[index + 2] = 255;
      data[index + 3] = Math.round(255 * clamp(alpha, 0, 1));
    }
  }

  context.putImageData(image, 0, 0);
  const url = canvas.toDataURL('image/png');
  rimCache.set(key, url);
  if (rimCache.size > MAX_CACHE) {
    rimCache.delete(rimCache.keys().next().value);
  }
  return url;
}

function ensureLayers(element) {
  let lens = element.querySelector(':scope > .glass-lens');
  let rim = element.querySelector(':scope > .glass-rim');
  let glint = element.querySelector(':scope > .glass-glint');

  if (!lens) {
    lens = document.createElement('span');
    lens.className = 'glass-lens';
    lens.setAttribute('aria-hidden', 'true');
    element.append(lens);
  }
  if (!rim) {
    rim = document.createElement('span');
    rim.className = 'glass-rim';
    rim.setAttribute('aria-hidden', 'true');
    element.append(rim);
  }
  if (!glint) {
    glint = document.createElement('span');
    glint.className = 'glass-glint';
    glint.setAttribute('aria-hidden', 'true');
    element.append(glint);
  }

  return { lens, rim, glint };
}

/**
 * Mount the liquid rim on an element. The generated image scales with the
 * element's box and is regenerated after layout settles (e.g. a panel opens).
 */
export function mountLiquidGlass(element, options = {}) {
  if (!element || typeof ResizeObserver === 'undefined') return null;
  if (mountedElements.has(element)) return null;
  mountedElements.add(element);

  const shine = Number.isFinite(options.shine) ? options.shine : 0.24;
  const { rim, glint } = ensureLayers(element);
  const styles = getComputedStyle(element);
  if (styles.position === 'static') element.style.position = 'relative';

  let resizeTimer = 0;
  let scheduled = 0;

  const paint = () => {
    const box = element.getBoundingClientRect();
    const width = Math.round(box.width);
    const height = Math.round(box.height);
    if (width < 2 || height < 2) return;

    const computed = getComputedStyle(element);
    const radius =
      parseFloat(computed.borderTopLeftRadius) ||
      Number(options.radius) ||
      16;
    const density = Math.max(
      1,
      Math.min(window.devicePixelRatio || 1, 2, 1280 / Math.max(width, height))
    );
    const url = buildRim(width, height, radius, shine, density);
    if (url) rim.style.backgroundImage = `url("${url}")`;
  };

  const schedulePaint = () => {
    if (scheduled) return;
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      paint();
    });
  };

  const observer = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(schedulePaint, 180);
  });
  observer.observe(element);

  const onPointerMove = (event) => {
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) return;
    element.style.setProperty(
      '--glass-x',
      `${((event.clientX - box.left) / box.width) * 100}%`
    );
    element.style.setProperty(
      '--glass-y',
      `${((event.clientY - box.top) / box.height) * 100}%`
    );
  };
  const onPointerEnter = () => element.classList.add('glass-hover');
  const onPointerLeave = () => element.classList.remove('glass-hover');

  if (options.glint !== false) {
    element.addEventListener('pointermove', onPointerMove, { passive: true });
    element.addEventListener('pointerenter', onPointerEnter, { passive: true });
    element.addEventListener('pointerleave', onPointerLeave, { passive: true });
  }

  paint();

  return {
    refresh: schedulePaint,
    destroy() {
      observer.disconnect();
      window.clearTimeout(resizeTimer);
      element.removeEventListener('pointermove', onPointerMove);
      element.removeEventListener('pointerenter', onPointerEnter);
      element.removeEventListener('pointerleave', onPointerLeave);
      glint.remove();
    },
  };
}
