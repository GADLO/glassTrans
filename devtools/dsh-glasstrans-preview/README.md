# glassTrans live preview

Local DeepSeek Harness plugin that opens the glassTrans cards in the right Sidebar's Browser tab and refreshes them when their sources change.

> The selection view runs the built `dist/content.js` produced by esbuild (with `content.css` inlined). Run `npm run build` once, or keep `npm run watch` running while editing `content.css` / `content.js`. The Popup view still loads the real `popup/` source files directly.

## Views

The preview bar switches between two live views:

- **Popup** — the real `popup/popup.html`, `popup/popup.css` and `popup/popup.js`, with a mock webpage behind the card so the transparent glass has a page to refract.
- **划词卡片** — a reading page that runs the built `dist/content.js` selection card (the glass engine and `content.css` are bundled into it). Select text and hover/click the small 「译」 trigger, or use the **演示划词卡片** / **演示词典卡片** buttons. The dictionary demo selects `quick` and shows the full DeepSeek-style word card (phonetics, Chinese definitions, other forms, English summary, English definitions/phrases, clickable synonyms, highlighted examples, pronunciation buttons); sentence selections return plain translations. The selection preview always simulates the DeepSeek engine, so short words are dictionaries and sentences carry the `DeepSeek · DeepSeek` footer; the real extension shows this card only when DeepSeek is configured and selected. A 「调参」 panel mirrors the extension's nine bubble-glass sliders and applies them live; preview values live in localStorage only.

Both views use a small mocked `chrome.*` API. Translations and dictionary JSON are mocked; no real translation provider is called, and the real `background.js` is not executed.

## Usage

- Build first: `npm run build` (or run `npm run watch` while developing). Without `dist/content.js`, the selection view logs a warning and `/content.js` returns 404.
- The preview opens automatically once after installation.
- If you close it, open the right Sidebar's **Browser** guide and enter:

  ```text
  http://127.0.0.1:4310/popup/popup.html?preview=1
  ```

  The selection view is at `http://127.0.0.1:4310/__preview/selection`, or switch with the preview bar.
- The preview uses mock data: it does not call DeepSeek or any real translation API, and it does not execute `background.js`. The selection view simulates DeepSeek (`quick` demo data mirrors the real prompt schema; generic short words get rich placeholder data so the complete CN + EN dictionary layout is visible). Real content comes from the loaded extension + DeepSeek.
- The Popup view serves `popup/`, `shared/`, `icons/` from source: CSS-only saves update styles in place; JS/HTML saves reload the page. The selection view simulates DeepSeek by fixed mock state, independent of the Popup view's engine selection.
- The selection view serves `dist/content.js`: edit `content.css`/`content.js`, let `npm run watch` rebuild (or run `npm run build`), and the preview reloads when the built bundle changes. The `dist/content.js` watcher uses stat polling so it survives a production `npm run build` that removes and recreates `dist/`. The selection demo dispatches its synthetic `mouseup` at the selected text's end so the pointer-anchored bubble is placed like a real mouse selection; `mock.js` / `selection.html` changes are served on the next page refresh.
- After restarting DSH, if the Browser tab says the page was previously opened, click **Restore page** to resume the live preview.
- Server diagnostics are written to `glasstrans-live-preview/server.log` under the system temporary directory.

## Scope

This is a development surface for the glassTrans cards. It is not part of the Chrome extension build output (`dist/` / `glasstrans.zip`) and does not replace the extension's real popup, Options page, translations or Chrome background behavior.
