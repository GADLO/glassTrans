/**
 * glassTrans live-preview server.
 *
 * Serves two live views of the glassTrans card: the real popup page and a
 * reading surface running the real selection content script. Both use a small
 * Chrome API mock and a preview bar, and watch the extension's card sources
 * for edits. It is bound to 127.0.0.1 only because it is a local development
 * tool.
 */
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PREVIEW_DIR = path.join(HERE, 'preview');
const LOG_DIR = path.join(os.tmpdir(), 'glasstrans-live-preview');
const LOG_FILE = path.join(LOG_DIR, 'server.log');
const DEFAULT_PORT = 4310;
const WATCHED_DIRS = ['popup', 'shared', 'icons'];
const SERVED_EXTENSIONS = /\.(css|js|html|png|svg)$/i;
const PREVIEW_FILES = new Map([
  ['/__preview/mock.js', { file: 'mock.js', type: 'text/javascript; charset=utf-8' }],
  ['/__preview/live.js', { file: 'live.js', type: 'text/javascript; charset=utf-8' }],
  ['/__preview/preview.css', { file: 'preview.css', type: 'text/css; charset=utf-8' }],
  ['/__preview/selection.css', { file: 'selection.css', type: 'text/css; charset=utf-8' }],
  ['/__preview/selection-page.js', { file: 'selection-page.js', type: 'text/javascript; charset=utf-8' }],
  ['/__preview/glass-tuner.js', { file: 'glass-tuner.js', type: 'text/javascript; charset=utf-8' }],
]);
const MIME_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
]);

function log(message) {
  const line = `${new Date().toISOString()} ${message}\n`;
  try {
    fs.appendFileSync(LOG_FILE, line);
  } catch {
    // Logging must never take the server down.
  }
}

function resolveExtensionRoot() {
  const candidates = [
    process.env.GLASSTRANS_PREVIEW_ROOT,
    path.resolve(HERE, '..', '..'),
  ].filter(Boolean);

  for (const candidate of candidates) {
    const root = path.resolve(candidate);
    if (fs.existsSync(path.join(root, 'manifest.json')) && fs.existsSync(path.join(root, 'popup', 'popup.html'))) {
      return root;
    }
  }
  throw new Error('glassTrans live preview cannot find the extension root. Set GLASSTRANS_PREVIEW_ROOT.');
}

function previewBar(activeMode) {
  const isSelection = activeMode === 'selection';
  return `
    <div class="preview-bar" id="preview-bar">
      <span class="preview-dot" aria-hidden="true"></span>
      <span class="preview-title">glassTrans</span>
      <span class="preview-status" id="preview-status">CONNECTING</span>
      <nav class="preview-modes" aria-label="预览视图">
        <a class="preview-mode${isSelection ? '' : ' is-active'}" href="/popup/popup.html?preview=1" title="Popup 卡片预览"${isSelection ? '' : ' aria-current="page"'}>Popup</a>
        <a class="preview-mode${isSelection ? ' is-active' : ''}" href="/__preview/selection" title="划词卡片预览"${isSelection ? ' aria-current="page"' : ''}>划词卡片</a>
      </nav>
      <span class="preview-note">保存自动刷新</span>
      <button class="preview-reload" id="preview-reload" type="button" title="刷新预览">刷新</button>
    </div>`;
}

function injectPreview(html, mode = 'popup') {
  const isSelection = mode === 'selection';
  let output = html;
  output = output.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${isSelection ? 'glassTrans · 划词卡片预览' : 'glassTrans · Live preview'}</title>`
  );
  const styles = isSelection
    ? `    <link rel="stylesheet" href="/__preview/preview.css" />
    <link rel="stylesheet" href="/__preview/selection.css" />`
    : `    <link rel="stylesheet" href="/__preview/preview.css" />`;
  output = output.replace(
    /<\/head>/i,
    `${styles}
    <script src="/__preview/mock.js"></script>
    <script src="/__preview/live.js"></script>
  </head>`
  );
  // Popup mode gets a mock webpage behind the card so the transparent glass
  // has a real page to refract. Selection mode already renders a reading page.
  const webBackdrop = isSelection
    ? ''
    : `    <div class="preview-webbackdrop" aria-hidden="true">
      <div class="wb-nav"><span></span><i></i><i></i><i></i></div>
      <div class="wb-hero"><em></em><b></b></div>
      <div class="wb-lines"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="wb-blocks"><b></b><b></b><b></b><b></b></div>
      <div class="wb-photo"></div>
    </div>`;
  output = output.replace(
    /<body([^>]*)>/i,
    (match, attributes) => `<body${attributes}>${webBackdrop}${previewBar(mode)}`
  );
  if (isSelection) {
    // The selection view runs the built bundle (dist/content.js): content.css
    // and the vendored glass engine are already inlined by esbuild.
    output = output.replace(
      /<\/body>/i,
      `    <script src="/content.js"></script>
    <script src="/__preview/selection-page.js"></script>
    <script src="/__preview/glass-tuner.js"></script>
  </body>`
    );
  }
  return output;
}

function send(res, status, type, body, extraHeaders = {}) {
  if (res.writableEnded) return;
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    ...extraHeaders,
  });
  res.end(body);
}

function sendFile(res, filePath, type) {
  try {
    const body = fs.readFileSync(filePath);
    send(res, 200, type, body);
  } catch {
    send(res, 404, 'text/plain; charset=utf-8', 'Not found');
  }
}

function watchDirectories(root, onChange) {
  const watchers = [];
  for (const relativeDir of WATCHED_DIRS) {
    const dir = path.join(root, relativeDir);
    if (!fs.existsSync(dir)) continue;
    try {
      const watcher = fs.watch(dir, (eventType, filename) => {
        if (!filename) {
          onChange([`${relativeDir}/*`]);
          return;
        }
        const name = String(filename);
        if (name.startsWith('.') || name.endsWith('~')) return;
        if (!/\.(css|js|html|png|svg)$/i.test(name)) return;
        onChange([`${relativeDir}/${name}`]);
      });
      watcher.on('error', (error) => log(`watcher ${relativeDir} error: ${error.message}`));
      watchers.push(watcher);
    } catch (error) {
      log(`watcher ${relativeDir} unavailable: ${error.message}`);
    }
  }

  // The selection view serves the bundled dist/content.js produced by
  // `npm run build` / `npm run watch`. Watch that file with stat polling so
  // the preview survives dist/ being removed and recreated by a production
  // build. Source content.js / content.css edits trigger a rebuild, then this
  // watcher reloads the selection page.
  const builtContent = path.join(root, 'dist', 'content.js');
  let lastBuiltMtime = 0;
  try {
    lastBuiltMtime = fs.statSync(builtContent).mtimeMs;
  } catch {
    log('dist/content.js is not built yet; run `npm run build` or `npm run watch` for the selection preview');
  }
  const builtContentListener = (current, previous) => {
    if (current.mtimeMs && current.mtimeMs !== previous.mtimeMs) {
      log('detected rebuilt dist/content.js');
      onChange(['dist/content.js']);
    }
  };
  fs.watchFile(builtContent, { interval: 300 }, builtContentListener);
  watchers.push({
    close: () => fs.unwatchFile(builtContent, builtContentListener),
  });

  return () => {
    for (const watcher of watchers) {
      try {
        watcher.close();
      } catch {
        // already closed
      }
    }
  };
}

/**
 * Start the preview HTTP server and file watcher.
 * @param {{root?: string, port?: number}} options
 * @returns {{port: number, ready: Promise<number>, close: () => Promise<void>, logFile: string}}
 */
export function startPreviewServer(options = {}) {
  const root = path.resolve(options.root || resolveExtensionRoot());
  const port = Number.isFinite(options.port) ? options.port : DEFAULT_PORT;
  if (!fs.existsSync(path.join(root, 'manifest.json'))) {
    throw new Error(`glassTrans preview root is not an extension directory: ${root}`);
  }

  try {
    fs.mkdirSync(LOG_DIR, { recursive: true });
    fs.writeFileSync(LOG_FILE, '');
  } catch {
    // Logging is best-effort and never gates the preview.
  }

  const clients = new Set();
  const pendingChanges = new Set();
  let broadcastTimer = 0;
  let heartbeat = 0;
  let closeWatchers = () => {};

  const broadcast = (files) => {
    const payload = `data: ${JSON.stringify({ files })}\n\n`;
    for (const client of clients) {
      try {
        client.write(payload);
      } catch {
        clients.delete(client);
      }
    }
  };

  const queueChanges = (files) => {
    for (const file of files) pendingChanges.add(file);
    if (broadcastTimer) return;
    broadcastTimer = setTimeout(() => {
      broadcastTimer = 0;
      const changed = [...pendingChanges];
      pendingChanges.clear();
      const names = changed.length > 12 ? `${changed.length} files` : changed.join(', ');
      log(`changed ${names}`);
      broadcast(changed);
    }, 160);
  };

  const server = http.createServer((req, res) => {
    const listeningPort = server.address()?.port;
    const host = String(req.headers.host || '').toLowerCase();
    if (
      !listeningPort ||
      (host !== `127.0.0.1:${listeningPort}` && host !== `localhost:${listeningPort}`)
    ) {
      send(res, 403, 'text/plain; charset=utf-8', 'Forbidden host');
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      send(res, 405, 'text/plain; charset=utf-8', 'Method not allowed');
      return;
    }

    let url;
    try {
      url = new URL(req.url, 'http://127.0.0.1');
    } catch {
      send(res, 400, 'text/plain; charset=utf-8', 'Bad request');
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      send(res, 400, 'text/plain; charset=utf-8', 'Bad request');
      return;
    }

    if (pathname === '/favicon.ico') {
      send(res, 204, 'image/x-icon', '');
      return;
    }

    if (pathname === '/') {
      res.writeHead(302, { Location: `/popup/popup.html?preview=1` });
      res.end();
      return;
    }

    if (pathname === '/__preview/health') {
      log('GET /__preview/health');
      if (req.method === 'HEAD') {
        res.writeHead(200, {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
          'Access-Control-Allow-Origin': '*',
        });
        res.end();
        return;
      }
      send(res, 200, 'text/plain; charset=utf-8', 'glassTrans-preview-v1', {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD',
      });
      return;
    }

    if (pathname === '/__preview/events') {
      log('SSE connected');
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
        'X-Content-Type-Options': 'nosniff',
      });
      res.write('retry: 800\n\n');
      clients.add(res);
      req.on('close', () => {
        clients.delete(res);
        log('SSE disconnected');
      });
      return;
    }

    if (pathname === '/__preview/selection') {
      log('GET /__preview/selection');
      try {
        const source = fs.readFileSync(path.join(PREVIEW_DIR, 'selection.html'), 'utf8');
        send(res, 200, 'text/html; charset=utf-8', injectPreview(source, 'selection'));
      } catch (error) {
        log(`read selection preview failed: ${error.message}`);
        send(res, 500, 'text/plain; charset=utf-8', 'Cannot read selection preview');
      }
      return;
    }

    if (pathname === '/content.js') {
      log('GET /content.js (dist/content.js)');
      sendFile(res, path.join(root, 'dist', 'content.js'), 'text/javascript; charset=utf-8');
      return;
    }

    const previewFile = PREVIEW_FILES.get(pathname);
    if (previewFile) {
      log(`GET ${pathname}`);
      sendFile(res, path.join(PREVIEW_DIR, previewFile.file), previewFile.type);
      return;
    }

    const servedDirectory = WATCHED_DIRS.some((dir) => pathname.startsWith(`/${dir}/`));
    const safeFile = SERVED_EXTENSIONS.test(pathname);
    const resolved = path.resolve(root, `.${pathname}`);
    const rootPrefix = root.endsWith(path.sep) ? root : `${root}${path.sep}`;
    if (!servedDirectory || !safeFile || !resolved.startsWith(rootPrefix)) {
      send(res, 404, 'text/plain; charset=utf-8', 'Not found');
      return;
    }

    const filePath = resolved;
    const type = MIME_TYPES.get(path.extname(filePath).toLowerCase()) || 'application/octet-stream';

    if (pathname === '/popup/popup.html') {
      log('GET /popup/popup.html');
      try {
        send(res, 200, type, injectPreview(fs.readFileSync(filePath, 'utf8'), 'popup'));
      } catch (error) {
        log(`read popup.html failed: ${error.message}`);
        send(res, 500, 'text/plain; charset=utf-8', 'Cannot read popup.html');
      }
      return;
    }

    log(`GET ${pathname}`);
    sendFile(res, filePath, type);
  });

  const close = () => new Promise((resolve) => {
    if (broadcastTimer) {
      clearTimeout(broadcastTimer);
      broadcastTimer = 0;
    }
    if (heartbeat) {
      clearInterval(heartbeat);
      heartbeat = 0;
    }
    try {
      closeWatchers();
    } catch {
      // ignore
    }
    for (const client of clients) {
      try {
        client.end();
      } catch {
        // ignore
      }
    }
    clients.clear();
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    server.close(() => {
      log('server stopped');
      resolve();
    });
  });

  const ready = new Promise((resolve, reject) => {
    server.once('error', (error) => {
      log(`server error: ${error.code || ''} ${error.message}`);
      reject(error);
    });
    server.listen(port, '127.0.0.1', () => {
      const address = server.address();
      const listeningPort = typeof address === 'object' && address ? address.port : port;
      closeWatchers = watchDirectories(root, queueChanges);
      heartbeat = setInterval(() => {
        for (const client of clients) {
          try {
            client.write(': ping\n\n');
          } catch {
            clients.delete(client);
          }
        }
      }, 15000);
      heartbeat.unref?.();
      log(`listening on http://127.0.0.1:${listeningPort} for ${root}`);
      resolve(listeningPort);
    });
  });

  return { port, ready, close, logFile: LOG_FILE };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    const controller = startPreviewServer();
    const listeningPort = await controller.ready;
    const url = `http://127.0.0.1:${listeningPort}/popup/popup.html?preview=1`;
    console.log(`glassTrans live preview: ${url}`);
    console.log(`log: ${controller.logFile}`);
    const stop = () => {
      controller.close().finally(() => process.exit(0));
    };
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
  } catch (error) {
    console.error(`glassTrans live preview failed: ${error.message}`);
    process.exit(1);
  }
}
