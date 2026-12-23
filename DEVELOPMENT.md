# glassTrans 开发文档

> 版本：1.0.0（Manifest V3）
> 文档更新时间：2026-12-18
> 适用代码：当前工作目录（源码）；构建产物为 `dist/`（可直接加载的扩展目录），`npm run zip` 生成项目根目录 `glasstrans.zip`。当前文档基于 esbuild 构建流程（2026-12-18）。
>
> 相关文档：[README.md](README.md)（用户视角与快速开始）、[privacy-policy.html](privacy-policy.html)、[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)、[store/listing.md](store/listing.md)、[DSH 实时预览说明](devtools/dsh-glasstrans-preview/README.md)。

---

## 1. 项目概览

glassTrans 是一个 Chrome Manifest V3 扩展，做两件事：

1. **划词翻译**：在普通 `http(s)` 网页上选中文字后出现一个「译」触发卡片；悬停或点击后，用透明液态玻璃气泡显示译文或 DeepSeek 词典卡片。
2. **Popup 翻译**：点击工具栏图标，在独立的 Action Popup 里输入文本、选择目标语言和引擎并翻译。

同时提供：

- 19 种目标语言、4 个翻译引擎：免费引擎、DeepL、DeepSeek、OpenAI 兼容接口；
- BYOK：API Key 只保存在本机 `chrome.storage.local`，设置页可保存、替换、移除；
- 右键菜单「使用 glassTrans 翻译…」；
- 透明液态玻璃卡片：真实 SVG 位移折射，划词气泡没有填充底色，文字颜色随背景自动在近黑/近白之间切换；
- 划词卡片 9 个玻璃参数可调，保存后对已打开网页实时生效；
- DeepSeek 划词双解词典：短词/短语返回中文释义 + 英文概述/英文释义/搭配/近义词/词形/例句与本地发音按钮，整句自动回退普通译文；
- 本地 DSH 右侧实时预览（开发用），不进入扩展 ZIP。

### 1.1 当前阶段

| 模块 | 状态 | 说明 |
|---|---|---|
| Popup 翻译 | 完成 | 400px 宽，双 Chip 选择语言/引擎，输入 5000 字符上限，复制/重试/清空 |
| 划词翻译 | 完成 | 默认悬停/点击「译」触发；可选选中后自动翻译；Shadow DOM 隔离；点击外部/Esc/滚动收起 |
| DeepSeek 划词词典 | 完成 | 仅 DeepSeek + 划词；`scene: 'selection'`；结构化 JSON 渲染；失败回退纯文本 |
| BYOK | 完成 | DeepL、DeepSeek、OpenAI 兼容接口；引擎就绪检测；移除 Key 回退免费引擎 |
| 液态玻璃 | 完成 | Popup 与划词气泡均为透明 `backdrop-filter` 折射（Popup 另叠暗色 tint 保证可读性，划词气泡无任何填充）；划词参数可调；Chromium 之外的模糊回退 |
| 自适应文字 | 完成 | 采样气泡下方页面背景，浅底近黑字 / 深底近白字；同主题切换描边和控件 |
| 设置页 | 完成 | 默认语言/引擎、划词行为、DeepL、DeepSeek、OpenAI、9 个玻璃滑块 |
| 本地预览 | 完成 | DSH 插件；Popup / 划词两视图；mock Chrome API；词典演示；SSE 热刷新；划词视图使用构建产物 `dist/content.js` |
| 构建 | 完成 | esbuild：`content.css` 以字符串内联进 IIFE `dist/content.js`；background ESM；popup/options IIFE；`dist/` 可直接加载 |
| 打包/上架 | 部分完成 | `dist/`、`glasstrans.zip`、图标、截图、商店文案、隐私政策已就绪；公开隐私政策 URL 与 Chrome Web Store 提交待人工完成 |
| 自动化测试 | 未建立 | 目前以语法检查、Chrome for Testing + CDP 脚本、人工清单验证为主 |

### 1.2 不在当前范围

- 账号系统、云同步、翻译历史、收藏/生词本、整页双语、字幕；
- 后台自动读取页面；content script 只处理用户选区及划词 UI；
- Firefox / Safari 的正式发布（玻璃引擎有回退，但只在 Chromium 做了完整验证）；
- 远程代码、分析 SDK、开发者服务器中转。

---

## 2. 技术栈与运行环境

| 项 | 选择 | 说明 |
|---|---|---|
| 扩展平台 | Chrome MV3 | `manifest_version: 3`；`minimum_chrome_version: 114` |
| 语言 | 原生 JavaScript（ES2022+） | 无 TypeScript、无运行时依赖；构建只用 esbuild devDependency |
| 构建 | esbuild 0.24.x + `scripts/build.mjs` | 生产 minify/无 sourcemap；watch inline sourcemap/不 minify；清理并重建 `dist/` |
| 模块 | 源码 ES Modules；产物按入口区分 | background 产出 ESM；popup/options 产出 IIFE（HTML 仍用 `type="module"` 加载）；content 产出 IIFE |
| 内容脚本 | 构建为 IIFE | 源码 `content.js` 顶部 `import cssText from './content.css'` 与 `import './shared/liquid-glass-web.js'`；esbuild `loader: {'.css':'text'}` 内联样式 |
| UI 隔离 | Shadow DOM | 划词 UI 全部在 `attachShadow({ mode: 'open' })` 内，样式由 constructable stylesheet 注入 |
| 折射 | SVG `feDisplacementMap` + CSS `backdrop-filter: url(#…)` | Chromium 真实背景折射；非 Chromium 使用模糊回退 |
| 发音 | Web Speech API / `speechSynthesis` | 浏览器本地语音，不请求远程 TTS |
| 开发预览 | Node ESM + 原生 `http`/`fs` | DSH 本地插件，或直接 `node server.js` |
| 截图/图标 | Python 3 + Pillow + numpy | 本地素材生成工具，不进入 `dist/` |
| 自动化辅助 | Node 22+ 内置 `WebSocket` 的 CDP 小工具 | `tools/cdp-lib.mjs`；无第三方测试框架 |

### 2.1 构建模型：源码根目录 → `dist/`

自 2026-12-18 起项目引入 esbuild 构建，**根目录是源码，`dist/` 才是可加载的扩展**：

- `npm run build`（`node scripts/build.mjs`）：清理并重建 `dist/`，复制静态文件，构建四个入口；
  - `background.js` → `dist/background.js`，`format: 'esm'`；
  - `content.js` → `dist/content.js`，`format: 'iife'`，`loader: { '.css': 'text' }`；
  - `popup/popup.js` → `dist/popup/popup.js`，`format: 'iife'`；
  - `options/options.js` → `dist/options/options.js`，`format: 'iife'`；
  - 公共配置：`bundle: true`、`target: ['chrome114']`；生产 `minify: true`、`sourcemap: false`；
- `npm run watch`：`esbuild.context()` + `ctx.watch()`，不压缩、inline sourcemap；监听 JS/CSS 依赖并在 `dist/` 重建；**静态文件只在启动时复制一次**；
- `npm run zip`：`cd dist && zip -r ../glasstrans.zip .`，在根目录生成 `glasstrans.zip`；
- `tools/package.sh` 是 `npm run build` + `npm run zip` 的兼容封装。

为什么这样拆分：

- `content.css` 独立成源文件，便于维护；通过 esbuild `text` loader 作为字符串内联进 `dist/content.js`，运行时仍由 `ensureUi()` 注入 ShadowRoot 的 `CSSStyleSheet`（降级 `<style>`），**不会**进入 `content_scripts.css`、不会污染宿主页面，也不需要 `web_accessible_resources`；
- Chrome content script 不支持 ESM，因此 `content.js` 必须打包为 IIFE；`background.js` 保持 ESM 并在 manifest 中声明 `"type": "module"`；
- 构建后 popup/options 也输出 IIFE，HTML 继续用 `<script type="module" src="...">` 加载（IIFE 在 module script 中可正常执行）；Popup 使用的折射引擎通过 `shared/glass-card.js` 的 `import './liquid-glass-web.js'` 一并打包，不再由 HTML 外链脚本加载；
- 根目录源码**不能**直接作为扩展加载（`content.js` 的 `import` 在经典 content script 中会失败）；必须先把 `dist/` 构建出来。

代价与注意：

- 没有 tree-shaking/类型检查/单元测试；靠 `node --check`、构建、Chrome 实测；
- `content.js` 不 import `shared/constants.js`（运行时/历史原因），`BUBBLE_GLASS_*`、消息字符串等仍有一份镜像，**修改时必须同步**；
- 静态文件在 watch 启动时只复制一次；修改 `popup.html`、`options.css`、`icons/` 等静态文件后要重启 watch 或重新 `npm run build`；
- `npm run build` 会删除整个 `dist/`，旧包/旧解压副本不会保留；`glasstrans.zip` 需重新 `npm run zip`；
- Chrome 仍不会自动刷新已加载的未打包扩展：构建后需在 `chrome://extensions` 重新加载 `dist/`，并刷新目标网页。

### 2.2 本地工具要求

- Chrome / Chromium 114+（实际验证使用 Chrome for Testing 147 与用户 Chrome 155）；
- Node.js 22+ 与 npm（构建：`npm install && npm run build`；`tools/cdp-lib.mjs` 使用 Node 内置 WebSocket；DSH 预览插件只需要 Node 的 `http`/`fs` 等 ESM 能力）；项目提供 `.nvmrc`（`22`）。若本机 Homebrew 旧 Node 报 `libicui18n.74.dylib` 缺失，说明其链接的 ICU 已被升级；请改用 NVM 的 Node 22（本机已验证 `v22.23.1`）并确保其 `bin` 在 PATH 前；
- Python 3（`tools/generate-icons.py`、`tools/generate-store-assets.py` 需要 Pillow、numpy；商店素材生成脚本使用 macOS 字体路径）；
- 可选：DeepSeek Harness（使用右侧实时预览插件）。

---

## 3. 目录结构

```text
/Users/darrenlee/chrome插件
├── manifest.json                 # MV3 清单：入口、权限、内容脚本、options_ui
├── package.json                  # npm scripts（build/watch/zip）+ esbuild devDependency
├── .nvmrc                        # Node 22（建议用 nvm 切换）
├── package-lock.json
├── background.js                 # Service Worker 源码（构建为 ESM）
├── content.js                    # 划词逻辑源码（import cssText + 引擎；构建为 IIFE）
├── content.css                   # 划词 Shadow DOM 样式源文件（esbuild text 内联）
├── scripts/
│   └── build.mjs                 # esbuild 生产/监听构建 + 静态复制 + dist 清理
├── popup/
│   ├── popup.html                # Action Popup 结构（静态复制）
│   ├── popup.css                 # Popup 样式（静态复制）
│   └── popup.js                  # Popup 状态机源码（构建为 IIFE）
├── options/
│   ├── options.html              # 设置页结构（静态复制）
│   ├── options.css               # 设置页样式（静态复制）
│   └── options.js                # 设置页源码（构建为 IIFE）
├── shared/
│   ├── constants.js              # 设置/语言/引擎/消息/玻璃 schema；被各入口打包
│   ├── messages.js               # MESSAGE 再导出
│   ├── liquid-glass-web.js       # vendored liquidglass 引擎（全局 LiquidGlassWeb）
│   ├── liquid-glass.js           # Options 页 Glisse 风格边缘高光（canvas rim）
│   └── glass-card.js             # Popup 透明玻璃挂载；import 引擎使其随包打包
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── icon1024.png              # 生成脚本输出；随 icons/ 复制进 dist（不引用）
├── privacy-policy.html           # 中英文隐私政策（需部署到公开 HTTPS）
├── THIRD_PARTY_NOTICES.md        # Glisse / liquidglass MIT 许可与本地修改说明
├── README.md                     # 用户向说明、快速开始、截图
├── DEVELOPMENT.md                # 本文档
├── dist/                         # 构建产物（Chrome 加载此目录；每次 build 清理重建）
├── glasstrans.zip                # npm run zip 生成（上传包）
├── screenshots/                  # 开发与文档截图（Popup、划词、词典、设置、预览）
├── store/
│   ├── listing.md                # 商店文案、权限理由、审核备注、提交清单
│   ├── promo-440x280.png
│   └── screenshot-1..5-*.png     # 1280×800 商店截图
├── devtools/
│   └── dsh-glasstrans-preview/   # 本地 DSH 实时预览插件
│       ├── README.md
│       ├── package.json
│       ├── index.js / client.js  # DSH Host / Client 入口
│       ├── server.js             # 127.0.0.1:4310 预览服务器 + 文件监听
│       ├── cordis.patch.yml      # 本地 bundle 注入配置
│       ├── locale/{zh,en}.json
│       └── preview/
│           ├── mock.js           # Chrome API mock（含词典 mock）
│           ├── live.js           # SSE 热刷新客户端
│           ├── preview.css / preview-bar 样式
│           ├── selection.html / selection.css / selection-page.js
│           └── glass-tuner.js    # 划词玻璃 9 滑块调参面板
└── tools/
    ├── package.sh                # npm run build + zip 的兼容封装
    ├── generate-icons.py         # 程序化生成 16/48/128 + icon1024
    ├── generate-store-assets.py  # 从 screenshots 生成商店截图与宣传图
    └── cdp-lib.mjs               # Chrome DevTools Protocol 小工具
```

说明：

- `dist/` 是构建产物目录，**不要手工编辑**；`npm run build` 每次都会删除并重建它。旧版 `dist/glasstrans-1.0.0.zip`/`dist/glasstrans-1.0.0/` 解压副本已废弃，Chrome 现在加载 `/Users/darrenlee/chrome插件/dist`。
- `node_modules/` 仅用于构建（esbuild），不进入 `dist/`；未初始化 Git 仓库时不要误打包它。
- 静态复制清单：`manifest.json`、`popup/popup.html`、`popup/popup.css`、`options/options.html`、`options/options.css`、`privacy-policy.html`、`THIRD_PARTY_NOTICES.md`、`icons/`；另外会把存在的 `vocab/`、`_locales/` 以及根目录其他 `.html` 一并复制，缺失项静默跳过。源码 JS、`shared/`、`content.css`、工具与文档不会原样复制（它们被编译或不属于扩展）。
- 当前目录**没有初始化 Git 仓库**（没有 `.git`）；重要改动前建议自行备份或初始化版本控制。
- `.DS_Store` 是 macOS 文件系统残留，不参与打包。

---

## 4. 架构总览

```text
┌──────────────────────────── Chrome 宿主页面 ────────────────────────────┐
│  content.js (IIFE, Shadow DOM)                                          │
│  取词 → trigger/bubble → 主题采样 → 词典/译文渲染 → TTS                 │
│         │ chrome.runtime.sendMessage({type:'glasstrans:translate'})     │
└─────────┼───────────────────────────────────────────────────────────────┘
          │
┌─────────▼───────────────────── background.js ───────────────────────────┐
│  Service Worker（唯一出网入口）                                          │
│  onMessage → translateText → engine router                              │
│    ├─ 免费引擎：MyMemory / Google web endpoint                          │
│    ├─ DeepL API                                                         │
│    ├─ DeepSeek API（普通译文 / 划词词典 JSON）                           │
│    └─ OpenAI 兼容 /chat/completions                                     │
│  readSettings / readApiKeys / getEngineStatuses / contextMenus          │
└─────────┬───────────────────────────────────────────────────────────────┘
          │ chrome.storage.local
┌─────────▼──────────┐   ┌──────────────────────────────┐
│ popup/popup.js     │   │ options/options.js           │
│ Action Popup 状态机│   │ 设置页、权限、Key、玻璃滑块   │
└────────────────────┘   └──────────────────────────────┘

┌──────────── 开发用（不打包） ────────────┐
│ DSH 插件 → server.js(4310) → mock.js     │
│ 加载真实 popup / content.js + mock 数据   │
└──────────────────────────────────────────┘
```

### 4.1 关键设计约束

1. **只有 background 发起翻译请求**。content script 与 popup 都不直接 `fetch` 翻译 API，避免宿主页面的 CORS/CSP 限制，也让 API Key 只出现在 background 和 options 页。
2. **API Key 不进入 content/popup 的响应**。`getPopupState()` 只返回每个引擎的布尔就绪状态（`engines`），不返回 Key。
3. **划词 UI 全部在 Shadow DOM 内**，`all: initial` + constructable stylesheet 隔离宿主 CSS；玻璃引擎把 SVG `<filter>` 定义注入 ShadowRoot（`defsNode`），否则 Shadow DOM 内无法解析文档级 filter。
4. **玻璃层必须保持无填充**。任何 card 祖先上的 `isolation`、`mix-blend-mode`、不透明背景都会破坏 `backdrop-filter` 采样；划词气泡完全无填充，Popup 的暗色读数层由独立的 `.glass-tint` 叠层承担（不在玻璃祖先上）；相关约束见第 9 节。
5. **`scene` 区分请求场景**：划词发送 `scene: 'selection'`，Popup 发送 `scene: 'popup'`；目前只影响 DeepSeek 的 prompt 与结构化返回，其他引擎忽略。
6. **所有异步消息必须同步 `return true`**，否则 MV3 会在 `await` 完成前关闭消息通道。
7. **样式来源与构建**：划词样式只存在于 `content.css`，经 esbuild `text` loader 作为字符串进入 `dist/content.js`；运行时注入 ShadowRoot 的 `CSSStyleSheet`/`<style>`。禁止把它加进 `content_scripts.css` 或新增 `web_accessible_resources`，也不要向宿主顶层文档注入 `<style>`。
8. **入口格式**：`content.js` 必须打包为 IIFE；`background.js` 保持 ESM 且 manifest `background.type` 为 `"module"`；`popup.js`/`options.js` 打包为 IIFE。源码根目录不能直接作为扩展加载，必须加载 `dist/`。

### 4.2 一次划词的数据流

```text
mouseup / keyup / 选中后触发
  └─ scheduleSelectionCheck → readSelection → showTrigger 或 startTranslation
      └─ openBubbleForLoading (显示 loading 气泡 + 主题采样)
      └─ chrome.runtime.sendMessage({ type:'glasstrans:translate', text, scene:'selection' })
          └─ background.onMessage → handleTranslateMessage → translateText
              ├─ readSettings / readApiKeys
              ├─ getEngineStatuses（DeepSeek 需要 key + model + host 权限）
              ├─ engine router（按 settings.engine）
              ├─ DeepSeek：translateWithDeepSeek → requestJson → fetch
              │   └─ 划词场景解析 JSON → { translation, structured, provider }
              └─ 其他引擎：{ translation, provider }
          └─ sendResponse({ success:true, data } | { success:false, error })
      └─ startTranslation → showBubbleTranslation / showBubbleError
          ├─ 普通译文：.translation
          ├─ 词典模式：renderDictionary → .dict（+ 发音/复制）
          └─ positionBubble → updateBubbleTheme
```

完整入口函数与消息定义见第 6、7、8 节。

---

## 5. 配置与存储模型

### 5.1 `chrome.storage.local` 键

定义在 [`shared/constants.js`](shared/constants.js)：

| 常量 | 字符串键 | 用途 |
|---|---|---|
| `SETTINGS_KEY` | `glasstrans:settings` | 所有普通设置（语言、引擎、划词模式、模型、玻璃参数） |
| `API_KEYS_KEY` | `glasstrans:apiKeys` | 三个 BYOK Key：`deepl`、`deepseek`、`openaiCompatible` |
| `CACHE_KEY` | `glasstrans:cache` | 当前**未使用**，为未来缓存预留 |
| `PAGE_TASK_PREFIX` | `glasstrans:pageTask:` | 当前**未使用**，为未来整页任务预留 |

预览页不使用真实 `chrome.storage`，而由 `preview/mock.js` 映射到 `localStorage` 的 `glasstrans:preview-settings`。

### 5.2 `glasstrans:settings` schema

默认值见 `DEFAULT_SETTINGS`；后台读取时由 `normalizeSettings()` 兜底。

| 字段 | 默认值 | 合法值/范围 | 说明 |
|---|---|---|---|
| `targetLang` | `zh-CN` | `LANGUAGES` 中的 19 个 code | 划词与 Popup 默认目标语言 |
| `engine` | `free` | `free` / `deepl` / `deepseek` / `openai-compatible` | 当前翻译引擎 |
| `selectionMode` | `button` | `button` / `auto` | 划词触发方式 |
| `openaiBaseUrl` | `https://api.openai.com/v1` | HTTPS 或 `http://localhost` / `127.0.0.1` | OpenAI 兼容接口地址 |
| `openaiModel` | `gpt-4o-mini` | 任意非空字符串 | OpenAI 兼容模型名 |
| `deepseekModel` | `deepseek-chat` | `deepseek-chat` / `deepseek-reasoner` | DeepSeek 模型 |
| `bubbleGlass` | 见 5.3 | 9 个数值字段 | 划词卡片玻璃参数 |

`readSettings()` 会合并默认值、校验字段并归一化 `bubbleGlass`。注意其 `needsWrite` 判断目前没有显式检查 `deepseekModel`/`bubbleGlass`：如果只缺少这两个字段、其他字段都完整，读取时会正确使用默认值，但不会立即写回；下一次保存设置或目标字段缺失时才会持久化。改默认值时留意这一点。

### 5.3 `bubbleGlass` 参数

`BUBBLE_GLASS_DEFAULTS` / `BUBBLE_GLASS_FIELDS`（`shared/constants.js`）与 `content.js` 里的 `BUBBLE_GLASS_DEFAULTS` / `BUBBLE_GLASS_LIMITS` 必须同步。

| 字段 | 默认 | 范围 | 传递到引擎 |
|---|---|---|---|
| `width` | 360 px | 280–480 | CSS `--bubble-width` |
| `height` | 98 px（最小高度） | 80–240 | CSS `--bubble-min-height` |
| `radius` | 80 px | 0–120 | CSS `--bubble-radius` + `createGlass({radius})` |
| `refraction` | 28 px | 0–48 | `createGlass({refraction})` |
| `bezel` | 0.6 | 0.2–1 | `createGlass({bezel})` |
| `curvature` | 4.5 | 2–8 | `createGlass({curvature})` |
| `chroma` | 0.15 | 0–0.4 | `createGlass({chroma})` |
| `blur` | 1 px | 0–12 | `createGlass({blur})` |
| `specular` | 0.5 | 0–1 | `createGlass({specular})` |

- 设置页滑块、预览调参面板、`normalizeBubbleGlass()` 使用同一组范围；
- content script 监听 `chrome.storage.onChanged`，把新参数应用到已显示的划词气泡，并在可见时重定位；
- Popup 的玻璃光学参数是硬编码在 `popup/popup.js` 的 `mountGlassCard()` `optics` 中（refraction 30 / bezel 0.8 / chroma 0 / blur 4 / specular 0.85），不走 `bubbleGlass` 设置。

### 5.4 `glasstrans:apiKeys` schema

| 字段 | 来源 | 使用引擎 |
|---|---|---|
| `deepl` | 设置页 DeepL 输入 | `translateWithDeepL()` |
| `deepseek` | 设置页 DeepSeek 输入 | `translateWithDeepSeek()` |
| `openaiCompatible` | 设置页 OpenAI 兼容输入 | `translateWithOpenAI()` |

- Key 以**明文**存放在 `chrome.storage.local`，不是加密保险箱；
- content script 与 popup 永远拿不到 Key；popup/options 通过 `getPopupState().engines` 知道是否就绪，content script 不请求该消息，只在发起翻译后由 background 返回 `ENGINE_NOT_CONFIGURED` 等错误感知未就绪；
- 移除 Key：设置页 `removeKey()` 删除对应字段，如果当前引擎正是该引擎则回退 `free`。

### 5.5 引擎就绪判定

`getEngineStatuses(settings, keys)`：

| 引擎 | 就绪条件 |
|---|---|
| `free` | 恒为 `true` |
| `deepl` | `keys.deepl` 非空 |
| `deepseek` | `keys.deepseek` 非空 **且** `deepseekModel` 合法 **且** `api.deepseek.com` host 权限已授权 |
| `openai-compatible` | `keys.openaiCompatible` 非空 **且** Base URL 合法 **且** `openaiModel` 非空 **且** Base URL 对应 origin 权限已授权 |

`getPopupState()` 在发现当前 `engine` 未就绪时，会把 `settings.engine` 写回 `free` 并返回 `changed: true`。Popup 打开时会用这个结果渲染引擎面板。

### 5.6 设置写入路径

| 入口 | 函数 | 行为 |
|---|---|---|
| Popup 切换语言/引擎 | `commitSetting()` → `MESSAGE.UPDATE_SETTING` → background `handleUpdateSetting()` | 只接受 `targetLang`/`engine`；校验语言、引擎就绪；写 `SETTINGS_KEY`；失败回滚 UI |
| 设置页保存 | `options.js handleSave()` | 一次保存所有设置 + 新 Key + 玻璃参数；校验；必要时请求 OpenAI 可选域名权限；写 `SETTINGS_KEY` 与 `API_KEYS_KEY` |
| 设置页移除 Key | `removeKey()` | 删除 `apiKeys` 字段，必要时引擎回退 `free`，重新 `hydrate()` |
| 初始安装/启动 | `initializeDefaults()` | 缺 `targetLang`/`engine` 时按浏览器 UI 语言选默认目标语言并保存；否则 `readSettings()` 归一化 |
| 划词实时参数 | `chrome.storage.onChanged` | content script 读取新的 `selectionMode` 与 `bubbleGlass` 并应用 |

---

## 6. 消息协议

定义在 `shared/constants.js` 的 `MESSAGE`，content script 里有一份等值本地常量。

| 类型 | 值 | 方向 | 说明 |
|---|---|---|---|
| `TRANSLATE` | `glasstrans:translate` | popup/content → background | 翻译请求；返回结果或错误 |
| `GET_POPUP_STATE` | `glasstrans:getPopupState` | popup → background | 读取目标语言、引擎、就绪状态等 |
| `UPDATE_SETTING` | `glasstrans:updateSetting` | popup → background | 保存 `targetLang` / `engine` |
| `OPEN_OPTIONS` | `glasstrans:openOptions` | content → background | 打开扩展设置页；不等待返回 |
| `TRANSLATE_SELECTION` | `glasstrans:translateSelection` | background → content | 右键菜单触发划词卡翻译 |
| `PING` | `glasstrans:ping` | popup → content | 检查 content script 是否就绪、当前划词模式 |

### 6.1 `translate` 请求/响应

**请求（划词，content.js `startTranslation()`）：**

```js
{
  type: 'glasstrans:translate',
  text: 'quick',             // 已 trim，最长 5000 字符
  scene: 'selection'         // 划词固定；Popup 固定 'popup'；缺省按 default 处理
}
```

> 划词请求不携带 `targetLang` / `engine`：background 使用已保存设置。因此要使用 DeepSeek，用户必须先在设置页或 Popup 中选择 DeepSeek 并保存。

**请求（Popup，popup.js `translateCurrentText()`）：**

```js
{
  type: 'glasstrans:translate',
  text,
  targetLang: state.targetLang,
  engine: state.engine,
  scene: 'popup'
}
```

**成功响应：**

```js
{
  success: true,
  data: {
    translation: '快的；迅速的',      // 普通译文；词典模式取第一个释义/例句兜底
    structured: {                     // 仅 DeepSeek 划词且短词/短语返回；否则 absent/null
      mode: 'word',                   // 'word' | 'sentence'
      entry: 'quick',
      phonetics: { us: '/kwɪk/', uk: '/kwɪk/' },
      other_forms: ['quicker', 'quickest', 'quicks'],
      en_summary: 'If you are quick, you move with speed. …',
      definitions: [{ pos: 'adj.', meaning: '快的；迅速的' }],
      en_definitions: [{
        pos: 'adjective',
        meaning: 'moving quickly and lightly',
        phrase: 'quick of foot',
        synonyms: ['agile', 'nimble', 'spry', 'active']
      }],
      examples: [{
        en: '…', hl_en: 'quick',
        zh: '…', hl_zh: '快速',
        source: '…'
      }]
    },
    targetLang: 'zh-CN',
    targetLanguageName: '简体中文',
    engine: 'deepseek',
    engineName: 'DeepSeek',
    provider: 'DeepSeek',
    detectedSourceLang: null,
    characterCount: 11
  }
}
```

**失败响应：**

```js
{
  success: false,
  error: { code: 'AUTH_ERROR', message: 'DeepSeek API Key 无效或权限不足，请检查设置。', retryable: false }
}
```

**常见错误码：**

| code | 触发 | retryable |
|---|---|---|
| `EMPTY_TEXT` / `TEXT_TOO_LONG` | 输入校验 | false |
| `ENGINE_NOT_CONFIGURED` | Key/模型缺失或引擎未就绪 | false |
| `PERMISSION_REQUIRED` | host 权限缺失 | false |
| `AUTH_ERROR` | 401/403 | false |
| `QUOTA_EXCEEDED` | DeepL 456 | false |
| `RATE_LIMITED` | 429 | true |
| `TIMEOUT` / `NETWORK_ERROR` | 请求超时 / 网络失败 | true |
| `EMPTY_RESPONSE` / `INVALID_RESPONSE` | 服务返回空或不可解析 | true |
| `PROVIDER_UNAVAILABLE` / `PROVIDER_ERROR` | 5xx / 其他 HTTP 错误 | 多数 true |
| `FREE_ENGINE_UNAVAILABLE` | 免费引擎两条链路都失败 | true |
| `INVALID_CONFIG` | OpenAI Base URL 无效（`buildChatCompletionsEndpoint()` 直接抛；经 `translateText()` 时通常先被 `getEngineStatuses()` 拦截为 `ENGINE_NOT_CONFIGURED`） | false |
| `UNKNOWN_ERROR` | 兜底 | 由调用方决定 |

`CONFIG_ERROR_CODES` 在 popup/content 中用于决定是否显示「打开设置」按钮：`ENGINE_NOT_CONFIGURED`、`PERMISSION_REQUIRED`、`AUTH_ERROR`、`INVALID_CONFIG`。

### 6.2 其他消息

- **`GET_POPUP_STATE`** → `{ success: true, state: { targetLang, engine, selectionMode, openaiBaseUrl, openaiModel, deepseekModel, engines, changed } }`；也用于 options 页 hydrate。
- **`UPDATE_SETTING`** 请求 `{ type, patch: { targetLang?, engine? } }`；成功 `{ success:true, settings:{targetLang,engine} }`；失败 `{ success:false, error:{code,message} }`。切换到一个未就绪的 BYOK 引擎会被拒绝。
- **`TRANSLATE_SELECTION`**：background 的 `contextMenus.onClicked` 用 `chrome.tabs.sendMessage(tab.id, ...)` 发给内容脚本；content 的 `onMessage` 读取选区、计算 anchor，调用 `startTranslation()`，同步返回 `{ success: true }`。
- **`PING`**：content 返回 `{ ready: true, selectionMode }`；popup 用它显示「悬停「译」卡片」或「松开鼠标即可翻译」的提示，并在受限页面显示警告。

### 6.3 异步消息注意点

background 的 `chrome.runtime.onMessage` 监听器本身不是 `async`：

```js
case MESSAGE.TRANSLATE:
  handleTranslateMessage(message, sendResponse);
  return true; // 必须，await 完成后还要用 sendResponse
```

如果新增需要异步响应的消息，务必同步 `return true`。

### 6.4 `scene` 的当前语义

| scene | 发送方 | DeepSeek prompt | 返回 |
|---|---|---|---|
| `selection` | content.js 划词 | `SELECTION_DICTIONARY_PROMPT`（词典/例句 JSON；短词→word，整句→sentence） | `structured` 可能非空 |
| `popup` | popup.js | `promptMap.popup`（完整翻译为 {targetLanguage}，只输出译文） | 纯 `translation` |
| `default` / 缺省 | 其他调用 | `promptMap.default`（英文翻译 prompt） | 纯 `translation` |

其他引擎（免费、DeepL、OpenAI 兼容）不使用 `scene`，始终返回纯译文。

---

## 7. 翻译引擎层（`background.js`）

### 7.1 网络与错误辅助

| 函数 | 职责 |
|---|---|
| `fetchWithTimeout(url, options, timeoutMs)` | `AbortController` 包 `fetch`；超时 1000–60000ms（默认 `TRANSLATION_TIMEOUT_MS = 9000`）；AbortError → `TIMEOUT`，其他异常 → `NETWORK_ERROR` |
| `readResponsePayload(response)` | 读取文本并尽量 `JSON.parse`；失败时返回原始字符串 |
| `providerHttpError(provider, status, payload)` | 401/403→`AUTH_ERROR`，456→DeepL 额度，429→限流，5xx→不可用，其他→`PROVIDER_ERROR` |
| `requestJson(url, options, provider, timeoutMs)` | 组合以上三者；非 2xx 抛 `TranslationError` |
| `TranslationError` | 带 `code` / `retryable` 的内部错误类 |

### 7.2 路由 `translateText({ text, targetLang, engine, scene })`

1. `readSettings()` + `readApiKeys()`；
2. 校验文本非空、长度 ≤ `MAX_TEXT_LENGTH`（5000）；
3. 解析目标语言：优先请求参数 `targetLang`，否则 `settings.targetLang`；
4. 解析引擎：优先请求参数 `engine`，否则 `settings.engine`；
5. `getEngineStatuses()` 校验引擎就绪；未就绪抛 `ENGINE_NOT_CONFIGURED`；
6. 分支：

| 引擎 | 函数 | 备注 |
|---|---|---|
| `free` | `translateWithFree()` | MyMemory/Google 回退，9 秒 deadline |
| `deepl` | `translateWithDeepL()` | Key 后缀 `:fx` 走免费端点 |
| `deepseek` | `translateWithDeepSeek(text, targetLanguage, settings, keys, scene)` | 支持划词词典；15s/45s |
| `openai-compatible` | `translateWithOpenAI()` | 自定义 Base URL、模型、按域名权限 |

7. 返回统一结果：`translation`、`targetLang`、`targetLanguageName`、`engine`、`engineName`、`provider`、`detectedSourceLang`、`characterCount`、`structured`（无则 `null`）。

### 7.3 免费引擎

- 入口 `translateWithFree()` 设 9 秒 deadline；短文本（≤460 字符）先 MyMemory 后 Google，长文本先 Google 后 MyMemory；第一条失败时在剩余预算内回退。
- `translateWithGoogle()`：`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=…&dt=t&q=…`；`splitText()` 按 3600 字符切块；解析 `data[0][i][0]` 与检测语言。
- `translateWithMyMemory()`：`https://api.mymemory.translated.net/get?q=…&langpair=…`；失败回退；文本按 MyMemory 限制切块。
- `detectSourceLanguage()`：用正则粗略识别 ja/ko/ru/ar/th/zh/hi，否则 en；用于 MyMemory 的 langpair。
- 两条链路都失败时：如果第一条错误是非重试型 `TranslationError`，直接抛出该错误；否则抛 `FREE_ENGINE_UNAVAILABLE`（可重试）。
- 免费端点没有 SLA，网络/频控/策略变化会影响可用性。

### 7.4 DeepL

- Key 非空校验；`:fx` 后缀走 `https://api-free.deepl.com/v2/translate`，否则 `https://api.deepl.com/v2/translate`。
- POST JSON：`{ text:[text], target_lang: targetLanguage.deepL, preserve_formatting:true }`，Header `Authorization: DeepL-Auth-Key <key>`。
- 9 秒超时；返回 `translations[0].text`，并附带 `detected_source_language`。
- 报错前缀 `DeepL`；456 映射为额度用完。

### 7.5 DeepSeek

- 官方端点：`DEEPSEEK_BASE_URL = 'https://api.deepseek.com'`，经 `buildChatCompletionsEndpoint()` 生成 `/chat/completions`。
- 模型：`deepseek-chat`（默认）、`deepseek-reasoner`；模型合法性来自 `DEEPSEEK_MODELS`。
- 先检查 Key 和 `api.deepseek.com` 的 host 权限；`deepseek-chat` 超时 15 秒，`deepseek-reasoner` 45 秒。
- 请求 Header：`Authorization: Bearer <key>`、`Content-Type: application/json`、`Accept: application/json`；`credentials: 'omit'`、`cache: 'no-store'`。
- `deepseek-chat`：`temperature: 0.2`；`system` + `user` 消息。划词场景额外带 `response_format: { type:'json_object' }`。
- `deepseek-reasoner`：不使用 `temperature`，把 system prompt 合并进单条 `user` 消息；不发送 `response_format`（依赖 prompt + 解析兜底）。
- 响应取值：`choices[0].message.content`（支持数组分段拼接）。

**划词词典 prompt（`SELECTION_DICTIONARY_PROMPT`）要点：**

- 输入为英文单词/短语（通常 ≤4 词且非完整句）→ 返回 `mode: "word"`，包含 `entry`、`phonetics.us/uk`、`other_forms`（最多 5 个）、`en_summary`（1–3 句英文概述）、最多 4 条 `definitions`、最多 3 条 `en_definitions`（每项含 `pos` / `meaning` / `phrase` / `synonyms`，同义词 2–4 个），以及最多 3–4 条 `examples`（`en` / `zh` / `hl_en` / `hl_zh` / `source`）；
- 输入为完整句子/段落 → 返回 `mode: "sentence"` 与 `translation`；
- 只输出合法 JSON；`{targetLanguage}` 会被替换为目标语言名；
- 这是**英汉词典**导向的 prompt，其他语种/方向查词未专门优化。

**响应解析（`extractJsonCandidate` / `normalizeDictionaryPayload` / `parseStructuredResponse`）：**

1. 去掉 ```json 围栏，截取第一个 `{` 到最后一个 `}`；
2. `JSON.parse`；
3. `normalizeDictionaryPayload()`：
   - `mode === 'sentence'` → `{ mode:'sentence', translation }`（空则 null）；
   - 否则按 word 处理：清洗 `entry`、`phonetics`、`other_forms`（最多 5 个）、`en_summary`、`definitions`（最多 6 条，要求 `meaning`）、`en_definitions`（最多 3 条，要求 `meaning`；`phrase` 清洗、`synonyms` 最多 4 个）、`examples`（最多 4 条，要求 `en` 或 `zh`）；若 entry/definitions/en_definitions/examples 全空则 null；
4. `parseStructuredResponse()` 计算兜底 `translation`（词典取第一条中文释义/第一条例句中文/entry；句子取 `translation`）；
5. 解析失败或结构为空 → 返回清理过围栏的纯文本，`structured: null`，不影响普通译文展示。

返回给 content 的对象：`{ translation, structured, provider:'DeepSeek' }`。`structured` 仅在选词场景存在。

### 7.6 OpenAI 兼容接口

- `normalizeBaseUrl()`：去首尾空白/尾部斜杠；要求 HTTPS 或 `http://localhost` / `127.0.0.1`。
- `buildChatCompletionsEndpoint()`：Base URL 已以 `/chat/completions` 结尾则原样使用；否则拼 `/chat/completions`。
- `hasHostPermission()` / `originPatternForUrl()`：检查/构造 `https://host/*` 权限；`api.openai.com` 已在 manifest host_permissions 中，默认地址无需额外授权；自定义域名通过 optional host permission 在保存设置时请求。
- 与 DeepSeek `deepseek-chat` 类似的 system/user + `temperature: 0.2` 翻译 prompt；9 秒超时；返回 `{ translation, provider:'OpenAI 兼容' }`。

### 7.7 引擎状态与设置回退

- `getEngineStatuses()` 是只读检查，不修改设置；
- `getPopupState()` 发现当前引擎未就绪会写回 `free`；
- 设置页保存 DeepSeek 时固定用 host 权限（无需额外授权）；OpenAI 自定义 Base URL 需要按 origin 申请权限；
- 移除 Key 后设置页/后台按 5.4 回退。

### 7.8 添加新引擎的步骤

1. `shared/constants.js`：新增 `ENGINE_IDS.*`、`ENGINES` 条目、必要默认值/模型列表、`DEFAULT_SETTINGS` 字段；
2. `background.js`：导入常量；在 `getEngineStatuses()` 增加就绪判断；实现 `translateWithXxx()`；在 `translateText()` 路由加分发；需要权限时按 `originPatternForUrl`/`hasHostPermission` 校验；补错误映射；
3. `manifest.json`：增加固定 host 权限（自定义端点则走 `optional_host_permissions`）；
4. `options/`：增加配置区、hydrate、保存校验、Key 移除、权限说明；
5. `popup/`：引擎列表自动来自 `ENGINES`，确认状态与就绪逻辑；
6. 预览 mock：在 `preview/mock.js` 增加对应 `engines` 状态；
7. 文档：README、privacy-policy、store listing、本开发文档、THIRD_PARTY_NOTICES（若引入第三方服务/代码）；
8. 重新构建并验证。

---

## 8. 内容脚本与划词卡片（`content.js`）

### 8.1 启动与 Shadow DOM

- 源码顶部（IIFE 外）：
  ```js
  import cssText from './content.css';
  import './shared/liquid-glass-web.js';
  ```
  esbuild 打包成 IIFE 后，这两者分别成为内联 CSS 字符串和已执行的引擎代码；`manifest.json` 的 `content_scripts.js` 仅为 `["content.js"]`。
- 顶部 IIFE 用 `window.__glassTransContentLoaded` 防重复注入。
- 本地镜像常量：`MAX_TEXT_LENGTH`、`SETTINGS_KEY`、`MESSAGE`、`CONFIG_ERROR_CODES`、`BUBBLE_GLASS_DEFAULTS`、`BUBBLE_GLASS_LIMITS`。
- 初始化顺序（底部）：`initTts()` → `ensureUi()` → `loadSettings()` → 注册 storage 监听、运行时消息监听与页面事件。
- `ensureUi()` 创建 `<div data-glasstrans-root data-glasstrans-ready="true">`（`position:fixed; width:0; height:0; z-index:2147483647; pointer-events:none`），`attachShadow({ mode:'open' })`，注入 `cssText` 与 DOM 模板（含 `.trigger`、`.bubble`、`.bubble-glass`、loading/translation/dict/error 视图、footer、copy 等）。
- 样式注入（`ensureUi()`）：
  ```js
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(cssText);
    shadow.adoptedStyleSheets = [sheet];
  } catch {
    const style = document.createElement('style');
    style.textContent = cssText;
    shadow.append(style);
  }
  ```
  只进入 ShadowRoot，不触碰页面顶层文档；`web_accessible_resources` 为空。
- 诊断标记：`document.querySelector('[data-glasstrans-root]')` 为 `null` 说明脚本未注入；返回节点说明脚本已注入。
- 玻璃：`ensureUi()` 里在 `.bubble-glass` 上调用 `LiquidGlassWeb.createGlass()`（`mode:'backdrop'`, `fit:true`, `clip:true`），并保留 `shared/liquid-glass-web.js` 的 `backdrop-filter` 回退；引擎由 `content.js` 顶部 import 打包进 `dist/content.js`，不再依赖 manifest 预注入脚本。
- 重置/重建：若 host 断开，`ensureUi()` 会重建；旧 `bubbleGlass` 引用需要按现有逻辑处理。

### 8.2 取词与触发

| 事件/入口 | 处理 |
|---|---|
| `document mouseup`（左键、非 UI 内） | `scheduleSelectionCheck('mouse')` |
| `document keyup`（Shift / 方向键 / Cmd/Ctrl+A） | `scheduleSelectionCheck('keyboard')` |
| `trigger.pointerenter` | `scheduleHoverTranslation()`：140ms 后调用 `startTranslation()` |
| `trigger.click` | 立即 `startTranslation()` |
| 自动模式 | `selectionMode === 'auto'` 且来源为鼠标：`scheduleSelectionCheck` 直接 `startTranslation()`；键盘选择仍只显示 trigger，避免 Cmd+A 意外请求整页 |
| 右键菜单 | background `contextMenus.onClicked` → `TRANSLATE_SELECTION` → content `onMessage` → `readSelection()`/`emptyAnchor()` → `startTranslation()` |

`readSelection()`：

- 取 `window.getSelection()`；空选区/无 range/空文本/超长返回 `null`；
- 取 `range.getBoundingClientRect()` 归一化为 `{left,top,right,bottom,width,height}`；
- 如果选区根节点是 `state.shadow`，返回 `null`（避免在卡片内取词）；
- 触发卡片位置 `positionTrigger()`：优先放在选区右下角，空间不足时翻转/夹紧到视口。

`showTrigger()`：保存 `currentText`、`anchor`，`requestSeq += 1`，隐藏气泡、显示 trigger。

### 8.3 气泡生命周期与视图

`startTranslation(text, anchor)`：

1. 规范化文本/锚点，`state.currentText`、`state.anchor`，递增 `requestSeq` 得 `requestId`；
2. `openBubbleForLoading()`：`ensureUi()` → 设置 `phase='loading'`、隐藏 trigger、显示 bubble、清空词典、`setBubbleView('loading')`、`positionBubble()`（内部会重新采样主题）；
3. `withTimeout(sendMessage(...), 50000, '翻译超时…')`；
4. 响应前检查 `requestId === state.requestSeq && state.phase !== 'closed'`，避免旧响应覆盖新交互；
5. 成功且 `response.data` → `showBubbleTranslation(data)`；否则 `showBubbleError(response.error)`；
6. 异常（含 UI 超时）→ `showBubbleError({ code:'NETWORK_ERROR', ... })`。

视图切换由 `setBubbleView(view)` 控制：`loading` / `translation` / `dict` / `error`；`ui.foot` 在 `translation` 和 `dict` 时显示；切换时重置 body 滚动。

**成功渲染 `showBubbleTranslation(data)`：**

- `structured = data.structured`（对象时）；
- `isWordCard = structured?.mode === 'word'`；
- `state.translation`：
  - 词典：`buildDictionaryCopyText(structured)`（复制按钮复制整张词典）；
  - 其他：`data.translation`；
- 设置语言标签、`meta = engineName · provider → targetLanguageName`、复制按钮文案；
- 词典：`renderDictionary()` + `setBubbleView('dict')`；普通：写入 `.translation` + `setBubbleView('translation')`；
- `positionBubble()` 重新定位 + 主题采样。

**失败渲染 `showBubbleError(error)`：**

- 显示 `.error-message`；
- `retryable !== false` 显示重试按钮（重新 `startTranslation`）；
- 配置类错误显示「打开设置」（`OPEN_OPTIONS`）。

**关闭条件：**

- 鼠标左键在卡片外部 `pointerdown`（`pointerdown` 监听只处理 `button === 0` 且不在 UI 内）；
- `Escape`；
- 页面滚动（气泡内部滚动除外，`isInsideUi()` 判断）；
- 关闭按钮；
- `pagehide`。

**新选择/新请求的覆盖行为：**

| 当前 phase | 再选一段文字（按钮模式） | 再选一段文字（自动模式） | 其他覆盖入口 |
|---|---|---|---|
| `trigger` | 更新 trigger/anchor | 直接 `startTranslation()` | trigger 点击、右键菜单 |
| `loading` / `result` | **忽略**（不关闭旧卡片、不弹新 trigger） | 同文本忽略；不同文本直接 `startTranslation()` | trigger 点击、右键菜单、重试按钮、打开设置 |

旧的请求响应返回时，`startTranslation()` 会检查 `requestId === state.requestSeq`，不匹配则丢弃；`closeUi()` 也会递增 `requestSeq`。

### 8.4 DeepSeek 双解词典卡片

`renderDictionary(dict, fallbackEntry)` 生成 `.dict` 结构（中文在 `.dict-cn`，英文内容在 `.dict-en`，中间是 `.dict-divider`）：

```html
<div class="dict-cn">
  <div class="dict-head">
    <div class="dict-word">quick</div>
    <div class="dict-phonetics">
      <span class="phon-item"><span class="phon-label">美国:</span>
        <span class="phon-text">/kwɪk/</span>
        <button class="speak-btn" data-accent="us">🔊</button>
      </span>
      <span class="phon-item">英国: …</span>
    </div>
  </div>
  <div class="dict-defs">
    <div class="def-row"><span class="def-pos">adj.</span><span class="def-meaning">快的；迅速的</span></div>
  </div>
</div>
<div class="dict-divider"></div>
<div class="dict-en">
  <div class="dict-forms">Other forms: <strong>quicker; quickest; quicks</strong></div>
  <p class="dict-en-summary">If you are quick, you move with speed. …</p>
  <div class="en-def-list">
    <div class="en-def-item">
      <div class="en-def-line">
        <span class="en-def-num">1.</span><span class="en-pos-pill">adjective</span>
        <span class="en-def-meaning">moving quickly and lightly</span>
      </div>
      <div class="en-phrase">“quick of foot”</div>
      <div class="en-synonyms">synonyms:
        <button class="en-synonym" data-synonym="agile">agile</button>, …
      </div>
    </div>
  </div>
  <div class="dict-examples">
    <div class="ex-item">
      <div class="ex-en"><span class="ex-num">1.</span><span class="ex-text">A <span class="dict-hl">quick</span> start …</span><button class="ex-speak">🔊</button></div>
      <div class="ex-zh">…<span class="dict-hl">快速</span>…</div>
      <div class="ex-source">bbs.qieerxi.com</div>
    </div>
  </div>
</div>
```

实现要点：

- `escapeHtml()` 对模型返回的所有文本做 HTML 转义；`highlightHtml()` 先转义再包 `<span class="dict-hl">`，只高亮第一处匹配；`hl_en` 缺省回退到 `entry`，`hl_zh` 缺省为空字符串（不高亮）；
- 中文释义（`.def-pos` / `.def-meaning`）、英文词性 pill、英文释义、搭配短语 `.en-phrase`（前端加中文引号）、`.en-synonyms` 中各近义词是独立 `<button class="en-synonym" data-synonym>`；
- 点击近义词按钮会调用 `startTranslation(synonym, state.anchor)` 直接查该词（新请求、覆盖当前卡片）；点击 `.speak-btn` 读词条、`.ex-speak` 读对应英文例句；
- 音标自动补 `/…/`；`phonetics` 为空时仍显示发音按钮；
- 清洗上限：`other_forms` 5、`definitions` 6、`en_definitions` 3（每项 `synonyms` 4）、`examples` 4；prompt 期望 `definitions` ≤4、`en_definitions` ≤3、`examples` 3–4；
- `buildDictionaryCopyText()` 复制全部内容：词条、Other forms、英文概述、中英文释义、搭配、近义词、例句与来源；
- 发音：`speakText(text, accent)` → `pickVoice()` 选择美/英语音；`normalizeSpeakText()` 把全大写缩写按字母读；**当浏览器已经返回 voices 但没有英文语音**时 `console.warn` 并在按钮 `title` 提示、放弃朗读；若 voices 列表尚为空（语音包尚未加载完成），则交给 `speechSynthesis` 默认行为，不保证英文发音；
- 配色：中文释义、词性、音标等按 `.bubble[data-theme="dark"]` 切换浅色；英文概述/释义/词组/近义词/词形均有对应的暗色规则；
- 回退：非 DeepSeek 引擎、弹窗、句子模式或解析失败都走普通 `.translation`，不会渲染空词典；`mode: 'sentence'` 的 `structured` 只用于后台解析兜底，前端显示普通译文。

CSS 位于 [`content.css`](content.css)（`.dict*`、`.phon-*`、`.def-*`、`.dict-en*`、`.en-*`、`.ex-*` 规则），构建时内联进 `dist/content.js`，不依赖外部样式表。卡片 body 最大高度 260px，超出滚动。

### 8.5 文字颜色自适应

目标：透明玻璃卡片不铺底色，文字颜色根据气泡背后的页面底色自动切换。

- 采样触发：`positionBubble()` 每次定位后调用 `updateBubbleTheme()`；
- 采样函数链：
  - `inferBubbleTheme()`：取气泡矩形 5 个点 `(0.5,0.5)`、`(0.25,0.32)`、`(0.75,0.32)`、`(0.3,0.72)`、`(0.7,0.72)`；
  - `luminanceAtPoint(x,y)`：`document.elementsFromPoint()` 过滤掉自身 host/shadow，依次用 `sampleMediaColor()`（`<img>/<video>/<canvas>` 尝试 canvas 取色，跨域失败返回 null）与 `effectiveBackground()`；
  - `effectiveBackground()`：沿祖先链从根到元素合成 `backgroundColor`，近似解析 `linear-gradient`/`radial-gradient` 的平均色；遇到 `url()` 背景图时记录 `hasImage`，若无法确定则跳过；
  - 取样本亮度中位数；亮度 > `0.52` → `light`（近黑字），否则 → `dark`（近白字）；
  - 所有样本失败 → `prefers-color-scheme: dark` 决定回退；
  - `prefers-reduced-transparency: reduce` 或 `prefers-contrast: more` → 强制 `light`（因为降级样式是浅色实底）。
- 结果写到 `.bubble.dataset.theme`（`light`/`dark`）；默认（无属性）是浅色主题。
- CSS 中 `.bubble[data-theme="dark"]` 覆盖文字、控件描边、hover、滚动条、spinner、skeleton；亮色主题为默认规则。
- 限制：跨域图片、iframe、视频/canvas 被污染、复杂 CSS 背景可能取不到真实像素；此时回退到页面配色/系统深浅色。气泡打开期间页面背景剧烈变化时，需要重新定位（缩放/重新打开）才会更新。
- 触发卡片 `.trigger` 不在主题切换范围内，始终是浅色玻璃按钮。

### 8.6 玻璃与主题样式

- 划词气泡完全透明：`.bubble`、`.bubble-glass`、`.bubble-foot` 无填充；无 `.bubble-tint`、无噪点伪元素；`box-shadow`、`.bubble::before` 细边缘高光、`.glass-glint` hover 高光、折射层保留；
- 文字/控件描边用近黑或近白，无文字阴影；控件透明 + 细描边，hover 时浅色底；
- 通过 `applyBubbleGlassVars()` 写 CSS 变量，`applyBubbleGlass()` 更新引擎光学并实时重定位；
- 玻璃引擎细节见第 9 节。

### 8.7 发音（TTS）

- 初始化 `initTts()`：`speechSynthesis.getVoices()` + `voiceschanged` 监听；
- `speakText(text, accent)`：`synth.cancel()` 后创建 `SpeechSynthesisUtterance`；lang `en-US` / `en-GB`，rate 0.95，pitch 1；
- `pickVoice(accent)`：按首选名称（Google US English、Samantha、Alex、Google UK English 等）→ 同语言网络语音 → 任意英文语音；
- 当 `getVoices()` 已有列表但找不到任何英文语音时，`speakText()` 只提示并放弃朗读；若浏览器尚未返回任何 voice（列表为空），代码会继续调用 `synth.speak()`，由浏览器默认语音处理，此路径无法保证英文发音；
- 不产生网络请求，不需要额外扩展权限；浏览器/系统语音包差异属于运行环境限制。

### 8.8 复制与滚动

- `copyTranslation()`：优先 `navigator.clipboard.writeText()`；失败回退隐藏 `<textarea>` + `document.execCommand('copy')`；按钮文案显示「已复制」/「复制失败」1.5 秒；
- 气泡内滚动不会触发关闭（`isInsideUi(event)` 检查 `composedPath()` 是否包含 host）；
- `.bubble-body` 最大高度 260px；透明样式下内容多时出现滚动条（暗/亮主题分别定义 thumb 颜色）。

---

## 9. 液态玻璃引擎

### 9.1 来源与许可

- 引擎：`shared/liquid-glass-web.js`，vendored 自 [liquidglass](https://github.com/gentpan/liquidglass)（liquidglass.dev），v1.0.0，MIT，Copyright © 2026 gentpan；
- 本地修改：
  - 移除 ES module export，改为 `globalThis.LiquidGlassWeb`，以便内容脚本/经典脚本加载；
  - filter 定义注入目标所在根节点（Document 或 ShadowRoot），解决 Shadow DOM 内 `url(#…)` 无法解析的问题；
  - 上游位移贴图、滤镜图、比例补偿、弹簧逻辑未改；
- Options 页的卡片边缘高光来自 Glisse（`shared/liquid-glass.js`，MIT，Copyright © 2026 Kelvin Zhang）的小型 vanilla canvas 复刻，与折射引擎分开；
- 完整许可见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。

### 9.2 公共 API

`globalThis.LiquidGlassWeb`：

| 成员 | 说明 |
|---|---|
| `DEFAULTS` | 默认光学参数（x/y/width/height/radius/refraction/bezel/curvature/ior/invert/chroma/blur/specular/specularWidth/lightAngle/mapScale） |
| `engine` | `'blink'` / `'gecko'` / `'webkit'` / `'unknown'` |
| `renderLensMap(options, scale)` | 生成位移贴图；可按光学参数缓存 |
| `createGlass(target, options)` | 在目标元素上挂载透镜，返回控制器 |
| `createSpring(initial, onUpdate, opts)` | 轻量弹簧，用于交互式镜头/动画 |
| `reducedMotion` | 是否偏好减少动态 |

`createGlass(target, options)` 支持的选项：

- 全部 `DEFAULTS` 字段，加：
  - `mode: 'content' | 'backdrop'`（默认 `content`）；
  - `fit: true`：lens 跟随目标尺寸（`x/y=0`，宽高=border box）；
  - `clip: true`：把目标裁剪到 lens 形状（overlay-copy 模式）；
  - `fallback: string`：`backdrop` 模式下非 Chromium 使用的普通 CSS `backdrop-filter`；
  - `sync: true`：立即更新而不是下一帧；
  - `hidden: true`：不显示透镜（可通过 `update({hidden})` 切换）。
- 返回的控制器包含 `update(partial)`、`flush()`、`destroy()` 等（按当前上游实现使用；content 中用于 `bubbleGlass.update()`，`glass-card.js` 用于 `refresh()`/`destroy()`）。

### 9.3 模式与 Chromium 限制

| 模式 | 原理 | 支持范围 |
|---|---|---|
| `content`（默认） | 用 `filter: url(#…)` 弯折元素自身渲染像素 | 所有支持 SVG filter 的浏览器 |
| `backdrop` | 对透明元素挂 `backdrop-filter: url(#…)`，弯折元素背后的内容 | **Chromium only**；Firefox/Safari 得到 `fallback` 模糊 |

本项目中的使用：

- **Popup 卡片**：`shared/glass-card.js` → `createGlass(backdrop, { mode:'backdrop', fit:true, clip:true, ... })`；真实 Action Popup 背后是独立窗口（没有网页），所以 `popup.css` 在非预览模式下铺了一层暗色环境底 `body.is-extension-popup`；DSH 预览页则在卡片后画模拟网页。玻璃层之上另有 `.glass-tint`（40%–66% 暗色渐变）和 `::after` 细噪点作为读数层，保证文字清晰；它不影响 `backdrop-filter`。
- **划词气泡**：`content.js` 的 `ensureUi()` 直接创建 backdrop 玻璃层；网页就是背景；无填充。
- **Options 页卡片**：继续使用 `shared/liquid-glass.js` 的 canvas 边缘高光，不使用本引擎。

**backdrop 注意事项：**

1. `backdrop-filter: url()` 只在 Chromium 生效；其他浏览器走 `fallback`；
2. 玻璃元素的祖先/兄弟链上不要加 `isolation: isolate`、`mix-blend-mode` 或不透明背景，否则 Chromium 的 backdrop root 会截断采样，表现为“模糊/折射不生效”；
3. 圆角很大时通过 CSS 变量增加侧边内边距，避免内容贴边；
4. `prefers-reduced-transparency` / `prefers-contrast` / `prefers-reduced-motion` 有降级：玻璃层隐藏/减少动画；
5. `backdrop-filter` 的性能取决于面积和 blur；划词气泡默认 blur 1，Popup blur 4；
6. 在 Shadow DOM 中，SVG filter 定义必须放在 ShadowRoot 内；引擎已做这个适配；
7. 上游的 `web_accessible_resources`/外部 SVG 已被移除，资源都在扩展本地；filter 为运行时生成。

### 9.4 调参数据流

```text
DEFAULTS (shared/constants.js)
   → Options: buildBubbleGlassControls() 按 BUBBLE_GLASS_FIELDS 生成滑块
   → handleSave(): readBubbleGlassForm() → 保存 settings.bubbleGlass
   → content storage.onChanged → applyBubbleGlass()
       ├─ applyBubbleGlassVars() 写 CSS 变量
       ├─ bubbleGlass.update({radius,refraction,bezel,curvature,chroma,blur,specular})
       └─ 若气泡可见 → positionBubble()（重新定位 + 重新采样主题）
   → DSH 预览: glass-tuner.js 写 mock storage + localStorage（不改真实设置）
```

新增玻璃参数时需要同步：

1. `shared/constants.js` 的 `BUBBLE_GLASS_DEFAULTS` / `BUBBLE_GLASS_FIELDS`；
2. `content.js` 的 `BUBBLE_GLASS_DEFAULTS` / `BUBBLE_GLASS_LIMITS` / `applyBubbleGlass()` 传给 `update()` 的字段；
3. `devtools/dsh-glasstrans-preview/preview/glass-tuner.js` 的 `DEFAULTS` / `FIELDS`；
4. 若有布局影响，更新 `applyBubbleGlassVars()` 的 CSS 变量；
5. Options 滑块会自动按 `BUBBLE_GLASS_FIELDS` 生成，无需改 HTML；样式在 `options.css` 的 `.bubble-glass-grid` 区；
6. 更新 README、本开发文档和商店文案。

---

## 10. Popup

文件：[`popup/popup.html`](popup/popup.html)、[`popup/popup.css`](popup/popup.css)、[`popup/popup.js`](popup/popup.js)。

### 10.1 结构

- 顶栏：品牌、设置按钮；
- 输入区：`textarea#sourceText`（maxlength 5000）、字数统计、清空、翻译按钮、快捷键提示；
- 结果区：placeholder / loading / translation / error 视图、复制、meta；
- 底部两个 Chip：目标语言、翻译引擎；各自展开面板（手风琴，同屏只开一个）；
- 玻璃层：`mountGlassCard(els.app)` 在初始化时挂载 `glass-backdrop` / `glass-tint` / `glass-glint`；预览模式下 `body.is-extension-popup` 不添加，由预览页提供模拟网页背景；
- 引擎加载：`shared/glass-card.js` 顶部 `import './liquid-glass-web.js'`，因此 `dist/popup/popup.js` 自带引擎；`popup.html` 不再外链 `shared/liquid-glass-web.js`（DSH 预览的 ESM popup 同样通过模块导入加载引擎）。

### 10.2 状态与流程

- `state`：`targetLang`、`engine`、`engines` 布尔表、`expandedChip`、`busy`、`requestSeq`、`lastResult`、toast/copy timer；
- `hydrateState()`：`GET_POPUP_STATE` → 回填语言/引擎/就绪状态；
- `commitSetting()`：乐观更新 UI → `UPDATE_SETTING` → 失败回滚 + toast；
- `translateCurrentText()`：校验空文本/超长 → `requestSeq` → `setBusy(true)` → `showLoading()` → `withTimeout(sendMessage({type:TRANSLATE,text,targetLang,engine,scene:'popup'}), 50000)` → `showTranslation` / `showError`；
- `showTranslation()` 只渲染 `data.translation`（Popup 不做词典卡片），meta 为 `engineName · provider → targetLanguageName`；
- `showError()` 根据 `CONFIG_ERROR_CODES` 显示「打开设置」；
- 复制：`copyResult()`；清空：`clearAll()`；`⌘/Ctrl+Enter` 发送；
- 选择提示：`checkSelectionAvailability()` 向当前 tab 的 content script 发 `PING`，按 `selectionMode` 显示提示；受限页面显示警告；
- 页面直接以 tab 打开（例如预览/截图）时 `getCurrentTab()` 返回 tab，跳过 ping，保留中性提示。

### 10.3 玻璃与背景

- `init()` 调用 `mountGlassCard(els.app, { radius:36, optics:{ refraction:30, bezel:0.8, curvature:4, chroma:0, blur:4, specular:0.85, specularWidth:2.2, lightAngle:-120 } })`；
- `shared/glass-card.js` 会创建透明 `glass-backdrop`（引擎挂 `backdrop-filter`）、`glass-tint`（暗色渐变读数层，`.glass-tint` 在 `popup.css` 中定义）、`glass-glint`（指针高光）；`.app` 本身 `background: transparent`；
- 真实 Action Popup 是独立窗口，无法看到网页；`popup.js` 在 URL 无 `preview` 参数时给 `body` 加 `is-extension-popup`，由 `popup.css` 提供暗色环境底；
- DSH 预览 URL 带 `?preview=1`，不加该 class，卡片背后是模拟网页；
- Popup 不使用 `bubbleGlass` 设置；其光学参数是硬编码的展示参数。

### 10.4 已知行为

- 未配置的引擎在引擎列表显示「未配置」，点击打开设置页；
- 切换到一个未就绪的引擎时，background 拒绝并返回错误，Popup 回滚；
- 输入框为空/超长时本地拦截；长文本请求受 5000 字符限制；
- Popup 不会返回结构化词典；DeepSeek 的 `scene:'popup'` 使用普通翻译 prompt。

---

## 11. 设置页（Options）

文件：[`options/options.html`](options/options.html)、[`options/options.css`](options/options.css)、[`options/options.js`](options/options.js)。

### 11.1 区块

1. **01 默认翻译**：目标语言、默认引擎、划词行为；
2. **DeepL**：API Key、状态、移除按钮、获取 Key 链接；
3. **DeepSeek**：API Key、模型选择（`deepseek-chat` / `deepseek-reasoner`）、状态、移除按钮、官方接口说明；
4. **OpenAI 兼容接口**：Base URL、模型名、API Key、权限状态、移除按钮；
5. **04 划词卡片玻璃**：9 个滑块 + 重置按钮 + 参数说明；
6. 侧栏：隐私说明、本地存储提示等。

### 11.2 主要函数

| 函数 | 职责 |
|---|---|
| `hydrate()` | 读取 `SETTINGS_KEY`/`API_KEYS_KEY`，请求 `GET_POPUP_STATE`，回填所有表单与状态 |
| `populateSelects()` | 填充目标语言、引擎、DeepSeek 模型选项 |
| `buildBubbleGlassControls()` / `renderBubbleGlassControls()` | 按 `BUBBLE_GLASS_FIELDS` 动态生成/回填滑块 |
| `readBubbleGlassForm()` | 从滑块读取并 `normalizeBubbleGlass()` |
| `handleSave()` | 校验语言/引擎/模型/Key；处理 OpenAI 自定义域名权限；写入 storage；重新 hydrate；toast |
| `removeKey(kind, button)` | 二次确认（按钮）→ 删除 Key → 当前引擎回退 `free` → 重新 hydrate |
| `updateOpenAiPermissionNote()` | 检查自定义 Base URL 的权限并更新说明 |
| `permissions` 相关 | `normalizeBaseUrl`、`permissionPatternForUrl`、`chrome.permissions.request/contains` |
| `bindEvents()` | 保存按钮、重置玻璃、移除 Key、输入校验、`⌘/Ctrl+S` |
| `init()` | 初始化表单与事件 |

### 11.3 保存与校验规则

- 目标语言、引擎、`selectionMode` 必须在 `LANGUAGES`/`ENGINES`/`SELECTION_MODES` 中；
- 选择 DeepL 时必须有 DeepL Key；选择 DeepSeek 时必须有 DeepSeek Key；选择 OpenAI 时必须有 Key、Base URL、模型；
- DeepSeek 模型必须属于 `DEEPSEEK_MODELS`；
- **只要已有或本次填入了 OpenAI Key（`resolvedOpenai` 非空）**，即使当前引擎不是 OpenAI，也要求 Base URL 与模型合法；Base URL 不合法时按默认 `https://api.openai.com/v1` 处理的情况只发生在没有 OpenAI Key、且当前引擎不是 OpenAI 时；
- OpenAI Base URL 必须合法（HTTPS 或 localhost/127.0.0.1）；保存时若需要自定义 origin 权限，会调用 `chrome.permissions.request()`；
  - 默认 `api.openai.com` 已在 manifest host 权限内，不会再弹；
  - 用户拒绝权限时：如果当前引擎是 OpenAI，不保存；否则保存设置但提示未授权；
- 保存时会把当前表单里的 Key 写回 `API_KEYS_KEY`，空输入不会覆盖已有 Key；
- 移除 Key 需要点击两次（第一次 `armRemoveButton()` 把按钮改为「再次点击确认移除」，3.2 秒内再次点击才生效；超时自动复位），成功后若该引擎为当前引擎则回退 `free`；
- 玻璃参数保存后写入 `bubbleGlass`，content script 立即应用；「恢复默认」只改当前表单，仍需点击保存才会写入。

### 11.4 与 Popup 的差异

- Options 页可以编辑 Key、模型、OpenAI Base URL、划词行为与玻璃参数；Popup 只能切换语言和引擎；
- Options 页面不提供划词主题/文字颜色手动开关（自动推断）；
- Options 页不在 DSH 预览服务范围内，预览中的「打开设置」只会 toast 提示。

---

## 12. DSH 实时预览（开发用）

位置：[`devtools/dsh-glasstrans-preview/`](devtools/dsh-glasstrans-preview/)。它**不进入扩展构建产物 `dist/`**。

### 12.1 组成

| 文件 | 职责 |
|---|---|
| `index.js` | DSH Host 入口：启动/关闭预览服务器 |
| `client.js` | DSH Client 入口：在右侧边栏 Browser 打开预览并检查 health |
| `server.js` | 127.0.0.1:4310 HTTP + SSE；Popup 预览服务源文件、划词预览服务构建后的 `dist/content.js`；注入预览条/ mock / live.js；文件监听 |
| `package.json` | `@local/glasstrans-live-preview`；DSH bundle patch；peer/inject 声明 |
| `cordis.patch.yml` | 将本地插件注入 DSH 配置 |
| `locale/` | 插件标题/描述（中英文） |
| `preview/mock.js` | `chrome.*` mock：`storage`、`runtime`、`tabs`、setTimeout 延迟、演示译文与词典 JSON；**没有** `contextMenus` / `permissions` mock |
| `preview/live.js` | SSE 客户端：Popup CSS 原地替换，Popup JS/HTML 与划词页整页刷新 |
| `preview/selection.html` / `.css` / `selection-page.js` | 示例阅读页 + 两个演示按钮 |
| `preview/preview.css` | 预览条、模拟网页背景、Popup 预览外壳 |
| `preview/glass-tuner.js` | 划词玻璃 9 滑块；写 mock storage + localStorage |

### 12.2 启动方式

**在 DSH 中：**

- 当前 DSH Desktop profile 已通过本地 link 安装 `@local/glasstrans-live-preview`（`~/.dsh/profiles/desktop/package.json` 的 bundle 列表）；
- Host 侧会启动 `127.0.0.1:4310`；Client 侧首次会自动打开右侧 Browser 标签页；
- 若关闭了预览：在右侧边栏「浏览器」输入 `http://127.0.0.1:4310/popup/popup.html?preview=1`；划词视图直达 `http://127.0.0.1:4310/__preview/selection`；
- 如果修改了 server/plugin 代码，需要在 DSH 插件管理中重新加载/重启对应 bundle；
- **划词预览使用构建产物**：启动预览前先执行 `npm run build`，开发时推荐 `npm run watch`（修改 `content.css`/`content.js` 后自动重建 `dist/content.js`）；否则划词页会 404 或展示旧脚本；
- DSH 重启后 Browser 可能显示「恢复页面」，点击即可恢复。

**脱离 DSH 单独运行：**

```bash
node devtools/dsh-glasstrans-preview/server.js
# 或指定根目录/端口：
GLASSTRANS_PREVIEW_ROOT=/Users/darrenlee/chrome插件 node devtools/dsh-glasstrans-preview/server.js
```

默认监听 `127.0.0.1:4310`；日志写入系统临时目录 `glasstrans-live-preview/server.log`。

**mock 契约（改 mock 前先看）：**

| 项 | 当前行为 |
|---|---|
| 提供的 `chrome.*` | `runtime`（sendMessage/onMessage/getURL/openOptionsPage/getManifest）、`tabs`（getCurrent/query/sendMessage）、`storage.local` + `storage.onChanged` |
| 未提供 | `contextMenus`、`permissions`、`i18n` 等；预览页不会走右键菜单/权限申请 |
| 消息延迟 | `glasstrans:translate` 650ms；其他消息 40ms |
| 词典判定 | `scene === 'selection'` 且文本长度 ≤48、≤4 个词、不以 `.`/`!`/`?`/`。`/`！`/`？`/`…` 结尾 |
| 词典返回 | 划词 `scene === 'selection'` 时固定按 DeepSeek 模拟：短词返回 `engine:'deepseek'` 的双解 `structured`（`quick` 使用与真实 prompt 相同结构的固定数据；其他短词生成同样包含 `other_forms` / `en_summary` / `en_definitions` 的占位数据）；忽略请求里的 `targetLang`/`engine` |
| 整句返回 | 划词句子同样返回 `engine:'deepseek'` / `engineName:'DeepSeek'` / `provider:'DeepSeek'` 的模拟译文，保证卡片 footer 与实际选择 DeepSeek 时一致；长句不返回 `structured` |
| 状态 | Popup 预览的 `engines.deepseek` 固定为 `false`（仅用于 Popup 引擎列表展示）；划词预览不受该状态影响，固定模拟 DeepSeek。Popup 场景仍按 mock 的免费引擎返回 `免费引擎 / Preview` |
| 翻译 | 句子返回固定/占位译文；不调用真实 API |
| health | 固定字面量 `glassTrans-preview-v1` 且带 `Access-Control-Allow-Origin: *`，不是鉴权；真正限制是 Host 白名单 |

### 12.3 路由与注入

| 路径 | 行为 |
|---|---|
| `/` | 302 → `/popup/popup.html?preview=1` |
| `/popup/popup.html` | 读取真实 popup 页面，注入预览条、mock.js、live.js、preview.css；服务端对 popup 页**总是**注入 `.preview-webbackdrop`；`?preview=1` 的作用是让 `popup.js` 不添加 `body.is-extension-popup`（不铺暗色环境底） |
| `/__preview/selection` | 读取 `preview/selection.html`，注入构建后的 `/content.js`（即 `dist/content.js`，已含引擎与 CSS）+ 示例脚本 + 调参脚本 |
| `/__preview/health` | Client 检查服务器；返回固定 token `glassTrans-preview-v1`（不是鉴权，真正限制是 Host 白名单） |
| `/__preview/events` | SSE 事件流 |
| `/__preview/{mock,live,preview.css,selection.css,selection-page.js,glass-tuner.js}` | 预览脚本/样式 |
| `/content.js` | 构建产物 `dist/content.js` |
| `/popup/...`、`/shared/...`、`/icons/...` | 源文件（Popup 预览使用源 ESM/`shared` 模块；`icons` 等静态资源） |
| 其他 | 404 |

- 仅监听 loopback；不是生产服务器；
- 预览条可切换 Popup / 划词卡片；
- 监听范围：`popup/`、`shared/`、`icons/`（Popup 源文件直接服务）以及构建产物 `dist/content.js`（stat 轮询，能跨 `dist/` 删除/重建）；SSE 通知后：
  - Popup 的 CSS 文件：原地替换 `<link>`，保留状态；
  - Popup 的 JS/HTML：整页刷新；
  - 划词页：`npm run build`/`npm run watch` 重建 `dist/content.js` 后整页刷新；`content.css` 已内联进 bundle，不再单独热替换；
- 预览的 Popup 仍直接加载源 `popup/popup.html`/`popup.css`/`popup.js`（ESM）；划词加载 `dist/content.js`（已含引擎与 CSS），因此两种视图的模块加载方式不同，但共享同一套 mock。
- 预览不执行真实 `background.js`，也不读取真实 `chrome.storage`（使用 localStorage mock）；
- 划词预览首次打开前必须已构建 `dist/content.js`；server 启动时若未构建会记录日志，`/content.js` 返回 404。
- 预览中的翻译/词典数据是 mock；不会消耗 API Key。

### 12.4 词典演示

- 划词示例页的「演示词典卡片」按钮选中正文里的 `quick` 并模拟悬停「译」；
- `preview/mock.js`：
  - `scene === 'selection'` 且文本是短词/短语（≤48 字符、≤4 词，且不以 `.`/`!`/`?`/`。`/`！`/`？`/`…` 结尾）→ 返回 DeepSeek 风格的双解 `structured`（`entry` / `phonetics` / `other_forms` / `en_summary` / `definitions` / `en_definitions`（含 `phrase`、`synonyms`）/ `examples`）；请求里的 `targetLang`/`engine` 被忽略；
  - 其他情况（长句/段落）→ 返回模拟译文，并固定 `engineName: 'DeepSeek'` / `provider: 'DeepSeek'`，与真实选择 DeepSeek 时的划词 footer 一致；
  - `quick` 有固定的双语词典演示数据（与真实 prompt 示例一致）；`quick start` 也有短语级固定演示数据；其他短词生成同样包含双语字段的占位数据，用于完整展示双解布局；
- 长句「演示划词卡片」仍展示普通译文；
- 示例脚本合成 `mouseup` 时会把 `clientX/clientY` 放在选中文本末尾，因为 content.js 现在会按鼠标释放点定位气泡；否则合成事件默认 `(0,0)` 会把气泡钉到视口左上角，导致预览与真实划词的定位不一致；
- 划词预览固定模拟 DeepSeek；如果实际扩展使用免费引擎/其他引擎，内容与 footer 仍会不同；预览 mock 不读取真实扩展设置；
- 调参面板与词典卡片可同时使用；截图时如调参面板遮挡卡片可先收起；
- 预览不会模拟 DeepSeek 的 HTTP 错误、reasoner 延迟或真实 TTS 语音包差异。

### 12.5 开发注意

- 不要修改 `mock.js` 去访问真实网络；预览必须离线可跑；
- 新增预览视图时，需同时更新 `server.js` 路由、注入逻辑、`preview/live.js` 的刷新策略；
- 预览 mock 的 `stateResponse().engines.deepseek` 目前固定为 `false`；这是展示用，不影响划词 mock 返回词典结构；
- 截图生成脚本读取 `screenshots/` 下的原始截图，不是直接读取预览页。

---

## 13. 构建、打包与发布

### 13.1 构建

```bash
cd /Users/darrenlee/chrome插件
npm install          # 安装 esbuild（仅 devDependency）
npm run build        # 生产：清理并重建 dist/，minify，无 sourcemap
npm run watch        # 开发：不 minify，inline sourcemap，监听 JS/CSS
npm run zip          # 将 dist/ 打成项目根目录 glasstrans.zip
# 或：bash tools/package.sh（npm run build + npm run zip 的封装）
```

`scripts/build.mjs` 的行为：

1. **清理并重建** `dist/`（`fs.rmSync` + `mkdir`）；旧产物/旧解压副本不会保留；
2. **复制静态文件**（缺失静默跳过）：
   - `manifest.json`
   - `popup/popup.html`、`popup/popup.css`
   - `options/options.html`、`options/options.css`
   - `privacy-policy.html`、`THIRD_PARTY_NOTICES.md`
   - `icons/` 目录（当前包含 16/48/128 与 `icon1024.png`；1024 图未被 manifest 引用，但会随目录复制）
   - 可选：`vocab/`、`_locales/`（存在才复制）、根目录其他 `.html` 页面
3. **构建四个入口**：

| 入口 | 输出 | 格式 | 关键配置 |
|---|---|---|---|
| `background.js` | `dist/background.js` | `esm` | bundle，生产 minify，无 sourcemap |
| `content.js` | `dist/content.js` | `iife` | `loader: { '.css': 'text' }`；`content.css` 与 glass 引擎内联 |
| `popup/popup.js` | `dist/popup/popup.js` | `iife` | `shared/glass-card.js` → 引擎一并打包 |
| `options/options.js` | `dist/options/options.js` | `iife` | `shared/liquid-glass.js` 一并打包 |

公共配置：`bundle: true`、`target: ['chrome114']`、`absWorkingDir` 为项目根；生产 `minify: true` / `sourcemap: false`，watch `minify: false` / `sourcemap: 'inline'`。

4. **watch 模式**：`esbuild.context()` + `ctx.watch()` 分别监听四个入口及其依赖（包括 `content.css`、`shared/*`、`src` 等）；静态文件只在启动时复制一次；`content.css` / `content.js` 修改后自动重建 `dist/content.js`，并带 inline sourcemap；
5. `npm run zip`：`cd dist && zip -r ../glasstrans.zip .`，输出根目录 `glasstrans.zip`。注意 `zip -r` 是更新已有归档，若 `dist/` 中删除了文件，旧条目可能残留；结构性变更后先删除 `glasstrans.zip`，或直接用会先 `rm -f glasstrans.zip` 的 `bash tools/package.sh`。

**产物结构（`dist/`）：**

```text
dist/
├── manifest.json
├── background.js        # ESM
├── content.js           # IIFE，内含 CSS 字符串 + 引擎
├── popup/{popup.html,popup.css,popup.js}
├── options/{options.html,options.css,options.js}
├── icons/{icon16,icon48,icon128,icon1024}.png
├── privacy-policy.html
└── THIRD_PARTY_NOTICES.md
```

**不进入 dist/**：`content.css`（已内联）、`shared/`、`scripts/`、源码 JS、`node_modules/`、`tools/`、`screenshots/`、`store/`、`devtools/`、`README.md`、`DEVELOPMENT.md`、`glasstrans.zip`、`.DS_Store`。

**约束检查：**

- `manifest.json` 的 `content_scripts.js` 只有 `["content.js"]`；没有 `content_scripts.css`；
- 没有 `web_accessible_resources`；
- `background.type === "module"`；
- 根目录不能直接加载；Chrome 只能加载 `dist/`（或解压 `glasstrans.zip` 后的目录）。

### 13.2 修改后的标准流程

1. 修改源码（不要直接编辑 `dist/`；`dist/` 是产物）：
   - 划词样式：`content.css`；
   - 划词逻辑：`content.js`；
   - 构建/静态复制：`scripts/build.mjs`；
   - 其他入口：`background.js`、`popup/`、`options/`、`shared/`。
2. 开发时运行 `npm run watch`（或手动 `npm run build`）；
3. 运行 `npm run build` 做最终生产构建；
4. 如改动静态文件，确认 `dist/` 中对应文件已更新（watch 不会重新复制静态文件；重启 watch 或重新 build）；
5. 在 `chrome://extensions` 加载/重新加载 **`/Users/darrenlee/chrome插件/dist`**；
6. 刷新测试网页 / 重开 Popup / 刷新设置页；
7. 如涉及 UI/商店，重新截图并运行 `python3 tools/generate-store-assets.py`；
8. 如涉及功能/权限/隐私，更新 README、本开发文档、`privacy-policy.html`、`store/listing.md`、`THIRD_PARTY_NOTICES.md`；
9. 需要上传包时执行 `npm run zip`（或 `bash tools/package.sh`）。

> Chrome 加载未打包扩展后**不会自动刷新**。构建只更新 `dist/` 文件；仍需在扩展页点「重新加载」，content script 更新后还必须刷新网页。
>
> **扩展 ID / 设置迁移**：Chrome 未打包扩展 ID 由加载目录路径推导。旧版从 `dist/glasstrans-1.0.0/` 加载，现在改从 `dist/` 加载，扩展 ID 会变化；`chrome.storage.local` 按扩展 ID 隔离，旧 Key/设置不会自动迁移。升级时需在新扩展重新填写 Key 与设置，并移除 `chrome://extensions` 中的旧条目。

### 13.3 版本号与清单

- 版本主线在 `manifest.json` 的 `version` 中维护；`npm run zip` 的 ZIP 名称固定为 `glasstrans.zip`（不再带版本号）；
- 需要同步的硬编码版本/文案：`options/options.html` 的 `v1.0.0` 徽标、`devtools/dsh-glasstrans-preview/preview/mock.js` 的 `version: '1.0.0-preview'`、`store/listing.md` 的版本与提交清单、README/DEVELOPMENT 的状态说明；
- 发布前同步更新 `store/listing.md`、README、DEVELOPMENT；
- 如果新增权限，需要同步：
  - `manifest.json` 的 `permissions` / `host_permissions` / `optional_host_permissions`；
  - `options.js` 的权限请求逻辑（自定义域名路径）；
  - `privacy-policy.html` 权限说明、`store/listing.md` 权限理由；
  - 商店审核备注。
- 当前 `host_permissions`：`translate.googleapis.com`、`api.mymemory.translated.net`、`api-free.deepl.com`、`api.deepl.com`、`api.deepseek.com`、`api.openai.com`；
- `optional_host_permissions`：`https://*/*`、`http://localhost/*`、`http://127.0.0.1/*`。

### 13.4 图标与商店素材

- **图标**：`python3 tools/generate-icons.py` 是**程序化生成器**（需要 Pillow/numpy），直接渲染图形并写出 16/48/128 **以及** `icons/icon1024.png`；它不读取现有 `icon1024.png`，手工修改会被重新生成覆盖。若要改图标设计，改脚本本身；生成后重新 `npm run build` 才会更新 `dist/icons/`；
- **商店截图**：
  - 原始截图放在 `screenshots/`（Popup、划词、词典、设置、预览等）；
  - `python3 tools/generate-store-assets.py` 读取：
    - `popup-result@2x.png` → `screenshot-1-popup.png`
    - `content-bubble.png` → `screenshot-2-selection.png`
    - `popup-engine@2x.png` → `screenshot-3-engines.png`
    - `options-final.png` → `screenshot-4-settings.png`
    - `options-glass.png` → `screenshot-5-bubble-glass.png`
    - 生成 `promo-440x280.png`
  - 脚本依赖 macOS 的 `Hiragino Sans GB.ttc` 字体；其他系统需要改 `FONT_PATH`；
  - 截图规格：1280×800（商店），宣传图 440×280；
  - 词典截图 `screenshots/dictionary-card.png` 目前用于 README/文档，未作为第 6 张商店截图（商店最多 5 张）。
- 当前商店素材与 `store/listing.md` 一致；截图文件在 `store/`。
- 需要注意：`tools/generate-store-assets.py` 依赖 `screenshots/` 中的旧截图；构建迁移不会自动重拍截图。

### 13.5 上架前检查与产物 freshness

构建产物包含编译后的 JS 和复制的静态文件，**不能再用「源码与 dist 同名文件逐字节相等」校验**。每次改动后应重新构建，并检查：

```bash
# 1) 重新构建（包含静态复制与编译）
npm run build

# 2) manifest 与静态文件一致
cmp manifest.json dist/manifest.json
cmp privacy-policy.html dist/privacy-policy.html
cmp popup/popup.html dist/popup/popup.html
cmp options/options.html dist/options/options.html

# 3) content.js 必须为 IIFE，且包含内联 CSS；不能含 import/export
head -c 40 dist/content.js
grep -q ':host {' dist/content.js && echo 'css-inlined'
! grep -qE '^\s*(import|export)\s' dist/content.js && echo 'iife-no-esm'
! grep -q 'content.css' dist/manifest.json && echo 'no-css-in-manifest'

# 4) manifest 关键字段
node -e "const m=require('./dist/manifest.json'); if(m.background.type!=='module')process.exit(1); if(m.content_scripts.some(c=>c.css))process.exit(1); if(m.content_scripts.some(c=>c.js.length!==1||c.js[0]!=='content.js'))process.exit(1); if(m.web_accessible_resources)process.exit(1); console.log('manifest-ok')"

# 5) background 保持 ESM 语义（manifest 声明 module）；生成包并检查 ZIP
npm run zip
unzip -l glasstrans.zip | sed -n '1,40p'
```

> 若更新了 `privacy-policy.html`、`manifest.json` 或任一静态文件，必须重新 `npm run build`；否则 `dist/` 仍是旧版。旧版文档里的 `dist/glasstrans-1.0.0.zip`/解压副本已废弃。

- [ ] 产物 freshness 检查通过（dist 最新；manifest/静态文件一致；content.js IIFE + inline CSS；background ESM；无 `web_accessible_resources`）；
- [ ] 更新版本号、README、DEVELOPMENT、store listing；
- [ ] `npm run build`、`npm run zip` 成功，确认 `dist/` 与 `glasstrans.zip` 文件列表；
- [ ] 从 `dist/`（或解压 `glasstrans.zip`）用真实 Chrome 冷启动加载验证；
- [ ] 隐私政策部署到公开 HTTPS URL，更新 `store/listing.md` 的占位符和扩展商店字段；
- [ ] 商店联系邮箱、单一用途说明、权限理由填好；
- [ ] 上传 3–5 张 1280×800 截图与宣传图；
- [ ] 在真实 Chrome 验证：免费翻译、DeepSeek 词典（真实 Key）、DeepL/OpenAI（如有 Key）、设置保存、移除 Key、右键菜单、受限页面提示；
- [ ] 确认没有把测试 Key、临时文件、`node_modules/`、`__pycache__`、`.DS_Store` 带入 `dist/`/ZIP；
- [ ] 提交审核。

当前待人工完成项：公开隐私政策 URL、商店提交、真实 DeepSeek/DeepL/OpenAI Key 的线上验收。

---

## 14. 测试与验证

### 14.1 现状

- 没有 `npm test`、Playwright/单元测试套件；仅保留 `tools/cdp-lib.mjs` 用于临时 CDP 验证脚本；
- 已验证项目见 README「开发与验证」；本次新增的词典链路使用 **mock DeepSeek 响应** 做了端到端验证（见下）；`screenshots/dictionary-card.png` 也是该受控响应下采集的布局示意，真实内容由 DeepSeek 生成；
- esbuild 构建迁移已验证：`npm run build`、`npm run watch`、生产/开发产物格式与 sourcemap、`dist/` 加载后的 Popup/Options/划词词典卡片、DSH 预览（划词视图加载 `dist/content.js`）均已实际运行验证；
- 发布前需要真实 Key / 真实 Chrome 的人工验收。

### 14.2 静态检查与构建

```bash
cd /Users/darrenlee/chrome插件
node --check background.js
node --check content.js
node --check popup/popup.js
node --check options/options.js
node --check devtools/dsh-glasstrans-preview/server.js
node --check devtools/dsh-glasstrans-preview/preview/mock.js
python3 -m json.tool manifest.json > /dev/null
npm run build
```

> `package.json` 声明 `"type": "module"`，所以源码 `.js`（含 `content.js` 的 import）按 ESM 解析检查；`content.css` 的 import 在 `node --check` 中只做语法解析，不解析文件。最终以 esbuild 构建和 Chrome 实测为准。

### 14.3 用 Chrome for Testing 验证扩展

```bash
# 以实际安装位置为准；本机曾使用：
CHROME="/Users/darrenlee/Library/Caches/ms-playwright/chromium-1217/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"

# 直接加载构建产物 dist/（推荐先 npm run build）
rm -rf /tmp/gt-profile
"$CHROME" --headless=new --disable-gpu --no-first-run --no-default-browser-check \
  --remote-debugging-port=9393 --no-proxy-server --window-size=1280,800 \
  --user-data-dir=/tmp/gt-profile \
  --disable-extensions-except=/Users/darrenlee/chrome插件/dist \
  --load-extension=/Users/darrenlee/chrome插件/dist \
  'http://127.0.0.1:8767/'

# 或先 npm run zip，再解压 glasstrans.zip 做冷启动验证：
# rm -rf /tmp/gt-pkg && mkdir -p /tmp/gt-pkg && unzip -q glasstrans.zip -d /tmp/gt-pkg
# --disable-extensions-except=/tmp/gt-pkg --load-extension=/tmp/gt-pkg
```

- 验证构建产物时，注意 Chrome 不会自动重新加载；每次重新 `npm run build` 后要重启/重新加载扩展；
- `/json/list` 可找到页面 target 和扩展 service worker target（`background.js`）；
- 用 CDP 在扩展页面设置 `chrome.storage.local`，或在 service worker 中替换 `fetch` 返回受控响应；
- 测试页面可用任意本地 HTTP server；注意 content script 只匹配 http/https，`file://` 不生效；
- 无头模式不显示真实弹窗，Popup 可直接以 `chrome-extension://<id>/popup/popup.html` 打开页面测试；真实 `action.openPopup()` 需在非无头 Chrome 中验证。

### 14.4 DeepSeek 词典链路验证方法

因为 DeepSeek 端点固定且需要有效 Key，开发时可在 service worker 中替换 `fetch` 做确定性测试：

1. 找到 `background.js` 的 service worker CDP target；
2. `Runtime.evaluate` 设置：

```js
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, options = {}) => {
  if (String(url).includes('api.deepseek.com')) {
    return new Response(JSON.stringify({
      choices: [{ message: { content: JSON.stringify({
        mode: 'word',
        entry: 'quick',
        phonetics: { us: '/kwɪk/', uk: '/kwɪk/' },
        other_forms: ['quicker', 'quickest', 'quicks'],
        en_summary: 'If you are quick, you move with speed. …',
        definitions: [
          { pos: 'adj.', meaning: '快的；迅速的' },
          { pos: 'n.', meaning: '指甲下的嫩肉' }
        ],
        en_definitions: [{
          pos: 'adjective',
          meaning: 'moving quickly and lightly',
          phrase: 'quick of foot',
          synonyms: ['agile', 'nimble', 'spry', 'active']
        }],
        examples: [{
          en: "A quick start surely can't be much to ask...",
          hl_en: 'quick',
          zh: '一个快速的开局当然少不了……',
          hl_zh: '快速',
          source: 'bbs.qieerxi.com'
        }]
      }) } }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  return realFetch(url, options);
};
```

3. 在 `chrome.storage.local` 写入 `engine:'deepseek'`、`deepseekModel:'deepseek-chat'`、`apiKeys.deepseek` 测试 Key；
4. 打开测试页面选中 `quick`，悬停 trigger；
5. 断言：请求 body 含词典 prompt / `response_format` / `scene` 对应的 prompt；气泡 `.dict` 可见、`.translation` 隐藏；音标、中文释义、`other_forms`、`en_summary`、英文释义/搭配/近义词按钮、例句与发音按钮出现；`theme` 为 `light`/`dark`；
6. 负向用例：返回非 JSON 或非法 JSON → 应回退为 `.translation` 文本，不空白；返回空 choices → `EMPTY_RESPONSE`；401 → `AUTH_ERROR`；
7. 拉取真实 DeepSeek Key 后，再用真实 API 验证 JSON 稳定性与 token 延迟。

### 14.5 自适应主题验证

- 浅色测试页：`bubble.dataset.theme === 'light'`，译文颜色 `rgba(8, 13, 21, 0.96)`；
- 深色测试页（body/容器为深色）：`data-theme === 'dark'`，译文颜色 `rgba(247, 250, 255, 0.94)`，控件描边变浅；
- 深色图/图片背景、iframe、跨域图片属于已知取色边界，需人工确认回退效果；
- DSH 预览页默认浅色，可通过在 DevTools 给 body/容器加暗色样式验证。

### 14.6 手工验收清单

- [ ] Popup：输入文本 → 翻译（免费引擎）；语言/引擎切换；复制；清空；错误重试；未配置引擎跳设置；
- [ ] 划词：按钮模式（悬停 140ms / 点击）；自动模式；键盘选择不自动翻译；Esc；点击外部；滚动；气泡内滚动；关闭按钮；
- [ ] 右键菜单：选中文字 → 使用 glassTrans 翻译 → 出现气泡；
- [ ] DeepSeek：保存 Key / 模型；Popup 普通翻译；划词短词词典、整句译文；`deepseek-reasoner` 长延迟；解析失败回退；移除 Key 回退；
- [ ] DeepL / OpenAI 兼容：配置、认证错误、权限拒绝、移除 Key；
- [ ] 设置页：保存、校验、权限、移除、9 个滑块、重置、⌘S；
- [ ] 玻璃：透明折射（浅/深背景）、9 参数实时更新、减少透明度降级；
- [ ] 预览：Popup / 划词 / 词典演示 / 调参 / 热刷新 / 保存后自动刷新（划词预览需先 build/watch）；
- [ ] 构建：`npm run build` 后 `dist/content.js` 为 IIFE 且含内联 CSS；`npm run watch` 改 `content.css`/`content.js` 会自动重建；`npm run zip` 生成 `glasstrans.zip`；
- [ ] 权限：全站访问、受限页面提示、OpenAI 自定义域名授权；
- [ ] 打包后冷启动（真实 Chrome，从 `dist/` 或解压后的 `glasstrans.zip`，非仅无头）。

### 14.7 尚未自动化/未覆盖

- 真实 DeepSeek 词典输出质量、JSON 稳定性、reasoner 延迟；
- 真实 TTS 语音包可用性（无头环境通常无语音）；
- Safari/Firefox 的 backdrop 回退与交互；
- 真实 Chrome action popup 的 400px 宽度和玻璃 ambient：已有非自动化/人工验证（见 README），但尚未纳入可重复的自动化测试；
- esbuild 构建的 watch 静态文件复制/端口/错误恢复等边缘路径未做自动化测试；
- 商店提交流程与真实审核；
- 无自动化回归测试；改动后需按清单人工验证。

---

## 15. 隐私、权限与安全

### 15.1 数据流与出网端点

| 功能 | 端点/方式 | 发送内容 |
|---|---|---|
| 免费引擎 | `translate.googleapis.com`、`api.mymemory.translated.net` | 用户主动翻译/选中的文本 |
| DeepL | `api-free.deepl.com` 或 `api.deepl.com` | 文本 + DeepL Key |
| DeepSeek | `api.deepseek.com/chat/completions` | 文本 + DeepSeek Key；划词场景包含词典 prompt |
| OpenAI 兼容 | 用户配置的 Base URL + `/chat/completions` | 文本 + 用户 Key |
| 发音 | 浏览器本地 `SpeechSynthesis` | 不上传音频 |

- 没有开发者服务器中转、账号、广告、分析 SDK；
- 不缓存翻译/词典结果；每次重新请求；
- API Key 仅存于 `chrome.storage.local` 和 background/options 内存；popup/content 拿不到明文；
- 词典卡片所有模型输出都经过 `escapeHtml()` 再插入 DOM；`highlightHtml()` 也先转义再包高亮标签；
- 不加载远程代码、不使用 `eval`；
- 预览插件只监听 `127.0.0.1`，不是扩展的一部分。

### 15.2 权限说明

| 权限 | 用途 | 备注 |
|---|---|---|
| `storage` | 保存设置、模型、玻璃参数、API Key | 明文，非加密保险箱 |
| `contextMenus` | 右键菜单 | 选中文字时显示 |
| `content_scripts`（`http://*/*`, `https://*/*`） | 划词交互 | 安装时 Chrome 会显示全站访问提示；脚本只在用户选区/划词 UI 中读取文本；不持续上传页面 |
| `host_permissions` 固定 API 域名 | 免费/DeepL/DeepSeek/OpenAI 默认端点 | 只用于 background 请求翻译 API |
| `optional_host_permissions` | 自定义 OpenAI Base URL | 保存时按 origin 申请 |
| 无 `activeTab` / `<all_urls>` host 额外权限 | 不截屏、不读取整页 | 自适应文字使用 DOM 采样，不申请截图权限 |

### 15.3 安全与合规

- `privacy-policy.html` 已覆盖中文与英文摘要、数据发送方、权限、存储与删除、儿童条款；需托管到公开 HTTPS；
- 商店审核备注与权限理由见 `store/listing.md`；
- DeepSeek 查词/例句与发音需在隐私政策中说明：文本会发往 DeepSeek，发音本地合成（已补充）；
- 第三方许可：Glisse、liquidglass（MIT）见 `THIRD_PARTY_NOTICES.md`；DeepSeek/DeepL/Google/MyMemory 是外部服务，不随扩展分发；
- 若未来加入翻译缓存/历史/生词本，需重新评估隐私政策和存储清理入口。

---

## 16. 已知问题与限制

### 16.1 功能/产品

- **DeepSeek 词典仅限划词 + DeepSeek 引擎**：弹窗仍为普通译文；其他引擎不返回 `structured`；没有生词本/收藏。
- **词典 prompt 面向英汉**：输入为英文单词/短语时效果最好；其他语言方向未专门优化；短句与长句的判定依赖模型（prompt 中按 ≤4 词/完整句判断）。
- **JSON 依赖**：`deepseek-chat` 用 `response_format` 提升稳定性；`deepseek-reasoner` 只能靠 prompt + 解析；非法 JSON 会回退纯文本（卡片不空白，但失去词典布局）。
- **TTS 依赖浏览器语音包**：无英文语音、无 SpeechSynthesis、系统语音质量差异都属于环境限制；只在本地合成，不下载远程音频。
- **自适应文字**：DOM 采样无法准确获知跨域图片/iframe/视频/canvas 的实际像素；渐变是近似平均；页面背景在气泡打开期间变化时需重新定位/重开；`prefers-reduced-transparency` 下强制浅底黑字。
- **Popup 无法透出网页**：真实 Action Popup 是独立窗口，使用暗色环境底模拟；划词气泡和 DSH 预览才能折射真实网页。
- **玻璃引擎**：`backdrop-filter: url()` 仅 Chromium；Firefox/Safari 走模糊回退；Chromium 中 `isolation`/`mix-blend-mode` 会破坏采样；未在 Firefox/Safari 实测。
- **划词范围**：只注入顶层 frame（`all_frames: false`）；`chrome://`、Web Store、PDF 查看器、`file://` 等页面不支持；`<input>`/`<textarea>` 内的选区通常不触发；只排除 glassTrans 自己的 Shadow DOM，页面自身 open Shadow DOM 内的选区仍可能被读取并触发。
- **免费端点**：无 SLA；网络/频控/策略变化可能不可用；长文本切块后逐块请求，整体 9 秒预算。
- **Popup 高度**：最大 600px；极矮屏幕下系统可能压缩。

### 16.2 工程/维护

- **无自动化测试/类型检查**；仓库未初始化 Git；构建依赖 esbuild，需 `npm install`；
- **源码根目录不能直接加载**：`content.js` 含 ESM import；必须 `npm run build` 后加载 `dist/`。旧版 `dist/glasstrans-1.0.0/` 路径已废弃；
- `npm run build` 会清空 `dist/`；`npm run watch` 的静态文件只复制一次；修改静态文件后需重启 watch 或重新 build；
- `content.js` 与 `shared/constants.js` 仍存在常量镜像（`MAX_TEXT_LENGTH`、`MESSAGE`、`BUBBLE_GLASS_*` 等），必须手工同步；漏同步会导致划词参数/消息异常；
- `background.js` 与 `content.js` 源码较大（约 1000 / 1200 行），后续可考虑拆模块；当前 content 通过 esbuild 已可 import 共享模块，但为保持增量最小暂未改常量镜像；
- DeepSeek 词典 CSS 块由快速迭代加入，`content.css` 中该段缩进风格与其余部分不完全一致（原始 `UI_CSS` 内容按原样保留）；
- `icons/` 整目录复制进 `dist/`（含未被引用的 `icon1024.png`），会略微增大包体；如需精简可在 `scripts/build.mjs` 中改为白名单复制；
- 构建脚本只扫描固定的静态清单/可选目录，新增页面类型时需同步更新 `scripts/build.mjs`；
- 预览的 Popup 使用源 ESM，划词使用构建产物 `dist/content.js`；若只改源码而未 build/watch，划词预览会显示旧构建；
- `readSettings()` 的 `needsWrite` 未覆盖 `deepseekModel`/`bubbleGlass`，见 5.2；
- `CACHE_KEY` / `PAGE_TASK_PREFIX` 为未使用占位常量；
- 预览 mock 不执行 `background.js`，不模拟 DeepSeek HTTP 错误/reasoner 延迟/真实 TTS；`engines.deepseek` 固定 false 仅为展示；
- `screenshots/` 中的部分截图（如 popup-*）在重构后可能需要重新采集；商店截图以 `store/` 下产物为准；
- 当前没有翻译缓存、历史、账号同步、整页双语；后续如需，请先设计隐私与存储迁移方案。

### 16.3 发布待办

- 隐私政策公开 HTTPS URL 与商店联系邮箱；
- `store/listing.md` 占位符替换；
- 真实 Chrome 从 `dist/` 或解压后的 `glasstrans.zip` 冷启动验证；
- 真实 DeepSeek（含 reasoner）Key 的线上验收；
- 提交 Chrome Web Store 审核并补充商店链接。

---

## 17. 常见问题排查

### 17.1 设置页纯白/样式丢失

1. 确认已执行 `npm run build`，且 Chrome 加载的是最新的 `/Users/darrenlee/chrome插件/dist`（不是源码根目录，也不是已废弃的 `dist/glasstrans-1.0.0/`）；
2. 在 `chrome://extensions` 点重新加载；
3. 关闭并重新打开设置页（避免旧资源缓存）；
4. 若仍异常，检查扩展卡片是否有加载错误，打开设置页 DevTools Console 看 CSS 404/语法错误；确认 `dist/options/options.css` 存在；
5. 不要直接编辑 `dist/`；先改源码，再 `npm run build`。

### 17.2 划词没有反应

1. 确认已构建并加载 `dist/`，扩展已重新加载、网页已刷新；
2. 检查站点访问权限（所有网站）；
3. 确认是普通 `http(s)` 页面，不是受限页/PDF 查看器；
4. 控制台检查 `document.querySelector('[data-glasstrans-root]')`：
   - `null`：content script 未注入；
   - 有节点：检查选区是否来自 `input`/textarea/iframe/Shadow DOM；
5. `all_frames: false`，iframe 内选区不会触发；
6. 页面自身可能拦截 `mouseup`/`selection`，可尝试键盘选择或右键菜单。

### 17.3 DeepSeek 配置后仍不可用

1. 设置页确认 Key 已保存、模型合法；引擎选择 DeepSeek；
2. `api.deepseek.com` 权限是否被站点访问设置禁用；
3. 无效 Key 会返回 `AUTH_ERROR`（「DeepSeek API Key 无效或权限不足」）；
4. 检查余额/限流；`deepseek-reasoner` 最长 45 秒，UI 等 50 秒；
5. 若划词只显示 JSON 纯文本：检查请求是否为 `scene:'selection'`、是否走 DeepSeek、后台解析是否失败（回退纯文本）；
6. 若弹窗期望词典卡片：Popup 只做普通翻译，词典卡片只在划词出现。

### 17.4 词典卡片不显示/没有发音

- 确认选中的是短词/短语，且模型返回合法 JSON；句子模式会显示普通译文；
- 观察 DevTools Network：`api.deepseek.com/chat/completions` 的响应内容是否为 JSON；
- 若后台日志/错误显示解析失败，会回退纯文本；
- 发音：确认系统/浏览器有英文语音包；`speechSynthesis` 在部分无头环境或 Linux 无语音包环境不可用；
- 音标/释义/例句是模型生成内容，可能出现不准确或缺少字段；`parseStructuredResponse()` 会清洗空字段。

### 17.5 玻璃没有折射/看起来是纯透明

- 确认使用 Chromium（Chrome/Edge/Chromium 内核）；Firefox/Safari 只走 `backdrop-filter` 回退；
- 确认扩展已重新加载、网页已刷新；DSH 预览会自动刷新；
- 检查是否有 `isolation:isolate`、`mix-blend-mode`、不透明背景覆盖在气泡祖先链上；
- `prefers-reduced-transparency`/`prefers-contrast` 下会隐藏玻璃层；
- 真实 Action Popup 的“背景”是暗色环境底；想要网页折射请用划词气泡或 DSH 预览；
- 调整 `bubbleGlass` 的 `refraction`/`blur`/`specular`，确认不是被设为 0。

### 17.6 预览不更新

- 确认 `server.js` 正在运行（`lsof -nP -iTCP:4310 -sTCP:LISTEN`）；DSH 插件更新代码后需要重新加载对应 bundle；
- 查看 `$TMPDIR/glasstrans-live-preview/server.log`；
- 划词预览来自 `dist/content.js`：先确认 `npm run build` 已成功，或 `npm run watch` 正在运行；只改 `content.css`/`content.js` 而不重建不会更新划词预览；
- Popup 预览使用源文件：`popup/`、`shared/`、`icons/` 修改触发刷新（CSS 原地替换，JS/HTML 整页刷新）；
- `background.js`/`options/` 不参与预览（预览不加载它们）；
- DSH 重启后点击「恢复页面」；
- 端口 4310 被占用时检查是否有旧实例。

### 17.7 构建后 Chrome 里仍是旧界面

- `npm run build` 只更新 `dist/` 文件，Chrome 不会自动重载；必须在 `chrome://extensions` 点「重新加载」并刷新网页；
- 确认 Chrome 加载路径是 `/Users/darrenlee/chrome插件/dist`，且没有同时保留其他旧 glassTrans 副本；
- 如果只修改了静态文件（HTML/CSS/icons）而调试时用的是 `npm run watch`，注意 watch 只复制一次静态文件：重启 watch 或重新 `npm run build`；
- 设置页不需要刷新页面，但需要关闭重开或刷新标签页；如果 `dist/` 被重建，仍要重新加载扩展。

---

## 18. 开发约定与后续路线

### 18.1 约定

- **不要**在 content/popup 中直接 fetch 翻译服务；所有出网走 background；
- **不要**把 API Key 暴露给 content/popup；
- 修改 `BUBBLE_GLASS_*`、`MESSAGE`、引擎枚举时同步 `content.js` 镜像；
- 保持划词气泡透明、无填充；新增视觉层前先确认不破坏 `backdrop-filter`；
- 模型输出进入 `innerHTML` 前必须转义；新增结构化字段需在 `normalizeDictionaryPayload()` 中清洗；
- 修改源码后执行 `npm run build`（或保持 `npm run watch`）并在 Chrome 加载 `dist/` 实测；不要直接改 `dist/`；
- 样式只写在 `content.css`，不要加回 `content.js` 模板字符串；不要加入 `content_scripts.css` 或 `web_accessible_resources`；不要向页面顶层注入 `<style>`；
- 隐私/权限/数据发送发生变化时，同步更新隐私政策与商店审核备注；
- 文档（README / DEVELOPMENT / store listing）与代码一起更新；
- 新代码保持原生 JS、无外部运行时依赖；构建辅助只放 `devDependencies`；如引入第三方代码，更新 `THIRD_PARTY_NOTICES.md`；
- 保留无障碍：`[hidden]` 规则、按钮 `aria-label`、减少动态/透明度降级、键盘可操作。

### 18.2 建议的后续工作

1. **自动化测试**：把当前 CDP 验证脚本固化为可重复的测试（构建产物格式、服务 worker mock、词典解析、主题采样、设置校验）；
2. **词典能力扩展**：弹窗查词模式、生词本/历史、更多语种词典 prompt、可选发音口音/语速；
3. **DeepSeek 词典稳定性**：JSON schema 校验、带重试的修复、reasoner 结果字段兼容、失败提示；
4. **自适应文字增强**：手动「自动/黑色/白色」覆盖；对图片/iframe 背景提供截图采样（需评估 host 权限与隐私）；
5. **结构拆分**：把 background 的存储/引擎/消息、content 的取词/渲染/词典/TTS 拆成可测试模块；content 已有 esbuild，可逐步改为 import `shared/constants.js` 消除常量镜像，但要保持构建产物为 IIFE；
6. **设置页/预览**：把 Options 摘要嵌入预览或在预览中打开只读设置；预览 mock 增加 HTTP 错误与延迟模拟；
7. **国际化**：目前界面以简体中文为主；若要上架更多区域，引入 chrome.i18n 或页面字典；
8. **商店发布**：部署隐私政策、替换占位符、真实 Chrome 冷启动验收、提交审核；
9. **版本管理**：初始化 Git（忽略 `node_modules/`、`dist/`、`glasstrans.zip` 视发布策略），给构建/上传包打 tag；在 CI 中跑 `npm run build`、产物格式检查与打包。

---

## 19. 快速参考

### 19.1 常用命令

```bash
# 安装依赖 / 生产构建 / 监听 / 打包
npm install
npm run build
npm run watch
npm run zip
# 或：bash tools/package.sh

# 语法检查
node --check background.js && node --check content.js && node --check popup/popup.js && node --check options/options.js

# 生成图标 / 商店截图
python3 tools/generate-icons.py
python3 tools/generate-store-assets.py

# 独立启动 DSH 预览服务器（划词视图需先 npm run build / watch）
node devtools/dsh-glasstrans-preview/server.js
```

### 19.2 存储键

```text
glasstrans:settings    设置（targetLang, engine, selectionMode, openaiBaseUrl,
                       openaiModel, deepseekModel, bubbleGlass）
glasstrans:apiKeys     Key（deepl, deepseek, openaiCompatible）
glasstrans:cache       预留，未使用
glasstrans:pageTask:*  预留，未使用
```

### 19.3 引擎端点

```text
Free:    https://translate.googleapis.com/translate_a/single
         https://api.mymemory.translated.net/get
DeepL:   https://api-free.deepl.com/v2/translate   (Key 以 :fx 结尾)
         https://api.deepl.com/v2/translate
DeepSeek:https://api.deepseek.com/chat/completions
OpenAI:  <Base URL>/chat/completions（默认 https://api.openai.com/v1/chat/completions）
```

### 19.4 消息类型

```text
glasstrans:translate             翻译（弹窗/划词）
glasstrans:getPopupState         读取 Popup 状态
glasstrans:updateSetting         保存语言/引擎
glasstrans:openOptions           打开设置页
glasstrans:translateSelection    右键菜单 → 内容脚本
glasstrans:ping                  内容脚本就绪探测
```

### 19.5 DeepSeek 词典结构化数据

```json
{
  "mode": "word",
  "entry": "quick",
  "phonetics": { "us": "/kwɪk/", "uk": "/kwɪk/" },
  "other_forms": ["quicker", "quickest", "quicks"],
  "en_summary": "If you are quick, you move with speed. You may be a quick runner or \"a quick study\" — if you tend to learn things quickly.",
  "definitions": [
    { "pos": "adj.", "meaning": "快的；迅速的" },
    { "pos": "n.", "meaning": "指甲下的嫩肉" }
  ],
  "en_definitions": [
    {
      "pos": "adjective",
      "meaning": "moving quickly and lightly",
      "phrase": "quick of foot",
      "synonyms": ["agile", "nimble", "spry", "active"]
    },
    {
      "pos": "adjective",
      "meaning": "hurried and brief",
      "phrase": "a quick inspection",
      "synonyms": ["fast", "speedy", "swift"]
    }
  ],
  "examples": [
    {
      "en": "A quick start surely can't be much to ask...",
      "hl_en": "quick",
      "zh": "一个快速的开局当然少不了……",
      "hl_zh": "快速",
      "source": "bbs.qieerxi.com"
    }
  ]
}
```

句子模式：

```json
{ "mode": "sentence", "translation": "中文译文" }
```

### 19.6 关键文件速查

| 需求 | 看这里 |
|---|---|
| 改设置字段/默认值/语言/引擎列表 | [`shared/constants.js`](shared/constants.js) |
| 改翻译逻辑、端点、超时、DeepSeek prompt | [`background.js`](background.js) |
| 改划词交互、气泡、词典 UI、主题、TTS | [`content.js`](content.js) |
| 改划词 Shadow DOM 样式 | [`content.css`](content.css)（构建时内联进 `dist/content.js`） |
| 改构建/静态复制/产物格式 | [`scripts/build.mjs`](scripts/build.mjs)、[`package.json`](package.json) |
| 改 Popup 入口/引擎打包 | [`popup/popup.js`](popup/popup.js)、[`shared/glass-card.js`](shared/glass-card.js) |
| 改 Popup 交互/外观 | [`popup/`](popup/) |
| 改设置页表单/权限/滑块 | [`options/`](options/) |
| 改玻璃光学/折射算法 | [`shared/liquid-glass-web.js`](shared/liquid-glass-web.js) |
| 改 Popup 玻璃挂载 | [`shared/glass-card.js`](shared/glass-card.js) |
| 改预览 mock/视图/调参 | [`devtools/dsh-glasstrans-preview/`](devtools/dsh-glasstrans-preview/) |
| 改商店素材/截图 | [`tools/generate-store-assets.py`](tools/generate-store-assets.py)、[`store/`](store/) |
| 改权限/隐私/审核说明 | [`manifest.json`](manifest.json)、[`privacy-policy.html`](privacy-policy.html)、[`store/listing.md`](store/listing.md) |

---

*本文档基于当前代码状态整理；如果实现了新引擎、词典能力或权限变更，请同步更新对应章节与 README。*
