#!/usr/bin/env node
/**
 * glassTrans production / watch build.
 *
 * - dist/ is a self-contained unpacked Chrome extension (load this directory
 *   from chrome://extensions). The project root is source-only.
 * - content.js is bundled as an IIFE; content.css is imported with esbuild's
 *   `text` loader and inlined as a string, so the ShadowRoot styles never
 *   become content_scripts.css and never need web_accessible_resources.
 * - background.js is bundled as ESM; popup/options are bundled as IIFEs.
 * - Production: minified, no source map. Watch: unminified, inline source map.
 *   Static files are copied once at startup in watch mode.
 */
import { build, context } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const WATCH = process.argv.includes('--watch');

const STATIC_FILES = [
  'manifest.json',
  'popup/popup.html',
  'popup/popup.css',
  'options/options.html',
  'options/options.css',
  'privacy-policy.html',
  'THIRD_PARTY_NOTICES.md',
];

// Optional static directories that may exist in later versions of the
// extension (extra pages such as vocab/, or _locales/). Missing entries are
// skipped without failing the build.
const OPTIONAL_STATIC_DIRS = ['icons', 'vocab', '_locales'];

function log(...args) {
  console.log('[build]', ...args);
}

function copyIfExists(source, destination) {
  if (!fs.existsSync(source)) {
    log(`skip missing static entry: ${path.relative(ROOT, source)}`);
    return false;
  }
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.cpSync(source, destination, { recursive: true });
  return true;
}

function copyStaticFiles() {
  let copied = 0;
  for (const relativePath of STATIC_FILES) {
    if (copyIfExists(path.join(ROOT, relativePath), path.join(DIST, relativePath))) {
      copied += 1;
    }
  }

  for (const directory of OPTIONAL_STATIC_DIRS) {
    if (copyIfExists(path.join(ROOT, directory), path.join(DIST, directory))) {
      copied += 1;
    }
  }

  // Copy any additional root-level HTML pages (e.g. future static pages)
  // that are not enumerated above. Missing files are simply not present.
  for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html') || STATIC_FILES.includes(entry.name)) {
      continue;
    }
    if (copyIfExists(path.join(ROOT, entry.name), path.join(DIST, entry.name))) {
      copied += 1;
    }
  }

  log(`static entries copied: ${copied}`);
}

const common = {
  absWorkingDir: ROOT,
  bundle: true,
  target: ['chrome114'],
  minify: !WATCH,
  sourcemap: WATCH ? 'inline' : false,
  logLevel: 'info',
};

const builds = [
  {
    ...common,
    entryPoints: [path.join(ROOT, 'background.js')],
    outfile: path.join(DIST, 'background.js'),
    format: 'esm',
  },
  {
    ...common,
    entryPoints: [path.join(ROOT, 'content.js')],
    outfile: path.join(DIST, 'content.js'),
    format: 'iife',
    loader: { '.css': 'text' },
  },
  {
    ...common,
    entryPoints: [path.join(ROOT, 'popup/popup.js')],
    outfile: path.join(DIST, 'popup/popup.js'),
    format: 'iife',
  },
  {
    ...common,
    entryPoints: [path.join(ROOT, 'options/options.js')],
    outfile: path.join(DIST, 'options/options.js'),
    format: 'iife',
  },
];

async function main() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  copyStaticFiles();

  if (WATCH) {
    const contexts = await Promise.all(builds.map((options) => context(options)));
    await Promise.all(contexts.map((ctx) => ctx.watch()));
    log('watching content.js, content.css and extension entry points; static files are copied once');
    const stop = async () => {
      await Promise.all(contexts.map((ctx) => ctx.dispose().catch(() => {})));
      process.exit(0);
    };
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    return;
  }

  await Promise.all(builds.map((options) => build(options)));
  log(`production build complete: ${path.relative(ROOT, DIST)}/ (minified, no sourcemap)`);
}

main().catch((error) => {
  console.error('[build] failed:', error);
  process.exit(1);
});
