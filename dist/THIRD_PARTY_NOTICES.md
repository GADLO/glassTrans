# Third-party notices

## Glisse

The rim geometry and layered edge treatment used by the Options page cards
(`shared/liquid-glass.js`) are adapted from
[Glisse](https://github.com/0kzh/glisse) by Kelvin Zhang.

glassTrans does not bundle the Glisse React runtime; only a small vanilla
canvas implementation of its card-level rim idea is included. The Popup card
and selection bubble now use the refractive engine below.

```text
MIT License

Copyright (c) 2026 Kelvin Zhang

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## liquidglass

The refractive glass engine in `shared/liquid-glass-web.js` is vendored from
[liquidglass](https://github.com/gentpan/liquidglass) by gentpan
(liquid-glass.js v1.0.0, also served at https://liquidglass.dev).

Local adaptations are limited to packaging and Shadow DOM support:

- ES module export syntax was removed and the engine is exposed as
  `globalThis.LiquidGlassWeb` so it can run in classic Chrome extension content
  scripts and popup pages without a bundler.
- SVG `<filter>` definitions are created in the target's root node (Document or
  ShadowRoot), because a document-level filter does not resolve from styles
  inside a shadow root. This is required by the selection bubble.
- The original engine's map generator, SVG filter graph, per-engine scale
  compensation and springs are unchanged.

The Popup card and the selection bubble have no background of their own: they
are transparent glass, and the page behind them is the backdrop. In Chromium
the engine attaches `backdrop-filter: url(#…)` to the glass layer (backdrop
mode) so the page is refracted in real time; other engines receive a frosted
CSS `backdrop-filter` fallback. No liquidglass.dev demo wallpapers, third-party
photos, or web components are bundled.

```text
MIT License

Copyright (c) 2026 gentpan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

