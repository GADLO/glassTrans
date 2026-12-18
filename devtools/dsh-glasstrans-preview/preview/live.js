/**
 * Live-preview connection and viewport fitting for the glassTrans card.
 *
 * The preview server owns the file watcher. CSS-only saves swap stylesheet
 * links in place so the card keeps its input and open panel; any other save
 * reloads this page.
 */
(() => {
  let currentStatus = 'CONNECTING';
  let currentOffline = false;
  let cssResetTimer = 0;

  const setStatus = (text, offline = false) => {
    currentStatus = text;
    currentOffline = offline;
    const status = document.getElementById('preview-status');
    const bar = document.getElementById('preview-bar');
    if (status) status.textContent = text;
    bar?.classList.toggle('is-offline', offline);
  };

  const swapStylesheets = () => {
    const stamp = String(Date.now());
    for (const link of [...document.querySelectorAll('link[rel="stylesheet"]')]) {
      const next = link.cloneNode(false);
      const url = new URL(link.href, location.href);
      url.searchParams.set('__live', stamp);
      next.href = url.href;
      link.replaceWith(next);
    }
  };

  const fit = () => {
    const card = document.querySelector('.app');
    if (!card) return;
    const available = Math.max(220, window.innerWidth - 32);
    const scale = Math.min(1, available / 400);
    card.style.zoom = scale < 0.999 ? String(scale) : '';
    const bar = document.getElementById('preview-bar');
    if (bar) bar.style.width = `${Math.round(400 * scale)}px`;
  };

  const source = new EventSource('/__preview/events');

  source.onopen = () => {
    setStatus('LIVE');
  };

  source.onerror = () => {
    setStatus('RECONNECTING', true);
  };

  source.onmessage = (event) => {
    let files;
    try {
      files = JSON.parse(event.data)?.files;
    } catch {
      location.reload();
      return;
    }
    if (!Array.isArray(files) || files.length === 0) return;

    if (files.every((file) => typeof file === 'string' && file.endsWith('.css'))) {
      swapStylesheets();
      setStatus('CSS UPDATED');
      window.clearTimeout(cssResetTimer);
      cssResetTimer = window.setTimeout(() => {
        if (currentStatus === 'CSS UPDATED') setStatus('LIVE');
      }, 1500);
      window.setTimeout(fit, 80);
      return;
    }

    setStatus('RELOADING');
    location.reload();
  };

  const onReady = () => {
    const reloadButton = document.getElementById('preview-reload');
    reloadButton?.addEventListener('click', () => {
      setStatus('LOADING');
      location.reload();
    });
    const status = document.getElementById('preview-status');
    const bar = document.getElementById('preview-bar');
    if (status) status.textContent = currentStatus;
    bar?.classList.toggle('is-offline', currentOffline);
    fit();
  };

  window.addEventListener('resize', fit);
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', onReady, { once: true });
  } else {
    onReady();
  }
})();
