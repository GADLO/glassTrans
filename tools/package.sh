#!/usr/bin/env bash
# Convenience wrapper for the esbuild build + Chrome Web Store ZIP.
# The actual build lives in scripts/build.mjs; package.json exposes
# `npm run build`, `npm run watch` and `npm run zip`.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

npm run build
rm -f "$ROOT/glasstrans.zip"
npm run zip

echo "Built dist/ (load this folder in chrome://extensions)"
echo "Built $ROOT/glasstrans.zip"
