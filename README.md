# glassTrans

> 轻盈通透的划词与弹窗翻译工具。免费引擎开箱即用，也可接入自己的 DeepL、DeepSeek 或 OpenAI 兼容接口。

glassTrans 是一个 Manifest V3 Chrome 扩展。当前版本完成 Popup 文本翻译、网页划词翻译、DeepSeek 划词词典、目标语言选择、免费引擎保底与 BYOK（DeepL / DeepSeek / OpenAI 兼容接口）。

> 开发细节、模块职责、消息协议、测试与发布流程见 [DEVELOPMENT.md](DEVELOPMENT.md)。

![glassTrans Popup](screenshots/popup-result@2x.png)

## 当前状态

| 阶段 | 状态 | 说明 |
|---|---|---|
| 0 项目初始化 | 完成 | MV3 骨架、共享常量、图标 |
| 1 MVP 闭环 | 完成 | popup → background fetch → 回传；9 秒超时；可重试错误 |
| 2 折射式液态玻璃 Popup | 完成 | 400px / ≤600px；真实 SVG 位移折射；双 Chip 互斥展开 |
| 3 划词翻译 | 完成 | 默认选中后悬停「译」卡片即译，可切换自动模式；Shadow DOM 折射玻璃气泡；关闭按钮 / Esc / 页面滚动 / 点击卡片外部收起 |
| 4 Options + BYOK | 完成 | 默认语言、引擎、DeepL、DeepSeek、OpenAI 兼容接口、按域名授权、划词卡片玻璃参数 |
| 5 DeepSeek 划词词典 | 完成 | 划词请求带 `scene: 'selection'`；DeepSeek 返回词典/例句 JSON，卡片显示音标、释义、带高亮的例句、发音按钮并支持复制；解析失败回退为普通译文 |
| 6 构建与打包 | 完成 | esbuild 将 `content.css` 内联进 IIFE `content.js`，background ESM、popup/options IIFE；产物在 `dist/`（Chrome 从此加载） |
| 7 打包上架 | 部分完成 | 图标、截图、隐私政策、`glasstrans.zip` 已就绪；**公开隐私政策 URL 与商店提交待人工完成** |

## 快速开始

> 源码位于项目根目录，**不能直接作为扩展加载**；先构建出 `dist/`，再让 Chrome 加载 `dist/`。
>
> 需要 Node.js 22+ 与 npm（建议使用 nvm；项目提供 `.nvmrc`）。如果 `node` 报 `Library not loaded: .../libicui18n.74.dylib`，说明 Homebrew 的旧 Node 链接到了已被升级的 ICU，切换到可用的 NVM Node 22 后再执行构建即可。

```bash
npm install
npm run build     # 生产构建：压缩、无 sourcemap → dist/
# 开发时可用：npm run watch（不压缩，inline sourcemap，监听 JS/CSS）
```

1. 打开 `chrome://extensions`，启用右上角「开发者模式」。
2. 点击「加载已解压的扩展程序」，选择本项目的 **`dist/`** 目录。
3. 固定 glassTrans 图标。
4. 点击图标在 Popup 中输入文本；或直接在网页中选中文字。默认出现「译」卡片，鼠标悬停（或点击）卡片即可翻译；也可以在设置中改为「选中后自动翻译」。
5. 也可以选中文字后右键，选择「使用 glassTrans 翻译…」。

修改源码后：`npm run build`（watch 模式会自动重建）→ 在 `chrome://extensions` 重新加载扩展 → 刷新目标网页。

> **从旧版升级注意**：未打包扩展的 ID 由加载目录路径决定。之前从 `dist/glasstrans-1.0.0/` 加载的扩展，改从 `dist/` 加载后扩展 ID 会变化；旧 ID 下的 API Key、引擎/语言设置与玻璃参数不会自动迁移，请在新扩展里重新填写。旧的 `dist/glasstrans-1.0.0/` 已随新构建清理，请在 `chrome://extensions` 移除旧条目，再加载 `/Users/darrenlee/chrome插件/dist`。

### BYOK 配置

打开 Popup 右上角齿轮，或扩展详情页 →「扩展程序选项」：

- **DeepL**：填入 API Key。以 `:fx` 结尾的 Free Key 自动走 `api-free.deepl.com`。
- **DeepSeek**：填入 DeepSeek API Key，选择 `deepseek-chat`（通用对话）或 `deepseek-reasoner`（推理）。使用官方接口 `https://api.deepseek.com`；`deepseek-reasoner` 的超时放宽到 45 秒。划词时 DeepSeek 会走词典/例句模式；弹窗里仍是普通翻译。
- **OpenAI 兼容接口**：填写 Base URL、模型名和 API Key。支持 HTTPS 地址，以及 `http://localhost` / `http://127.0.0.1` 本地地址。保存时会请求该域名的可选 host 权限。
- 移除 Key 后，当前引擎会自动回退到免费引擎。

![DeepSeek / DeepL / OpenAI 兼容接口设置](screenshots/options-deepseek.png)

### DeepSeek 划词词典

当保存的引擎为 **DeepSeek** 时，划词气泡走查词模式；其他引擎与弹窗仍返回普通译文。

- 短词/短语（通常 ≤ 4 个词）→ 双解词典卡片：
  - 中文侧：音标（美/英）、词性 + 中文释义；
  - 英文侧：Other forms（比较级/最高级/复数等）、一段英文概述（en_summary）、最多 3 条英文释义（词性 pill + 英文释义 + 常见搭配短语 + 可点击的近义词）、带高亮的中英文例句与来源；
  - 音标/例句/词条支持浏览器本地发音（Web Speech API），复制按钮复制全部中英文内容；近义词点击会直接查该词。
- 完整句子/段落 → 普通译文卡片。
- 请求 prompt 和 `scene` 由 background 的 `translateWithDeepSeek()` 构造；prompt 要求 `other_forms` / `en_summary` / `en_definitions`（含 `phrase`、`synonyms`）等双解字段；`deepseek-chat` 额外使用 `response_format: { type: 'json_object' }`，`deepseek-reasoner` 只依赖 prompt + 解析兜底。
- 返回 JSON 由 `parseStructuredResponse()` 清洗成 `structured` 字段；若模型输出不是合法 JSON，会自动回退为普通纯文本译文，不会让卡片空白。
- 词典/例句由 DeepSeek 生成，内容仅供参考；发音使用浏览器自带语音包，不发送音频，缺少英文语音包时会提示。

![DeepSeek 词典卡片](screenshots/dictionary-card.png)

> 上图为使用受控 mock 响应采集的卡片布局示意；真实场景的释义、音标与例句由 DeepSeek 生成。

## 架构

```
popup / content script 捕获文本
        │
        └── chrome.runtime.sendMessage({ type: 'glasstrans:translate' })
                    │
                    ▼
        background service worker（唯一的翻译 fetch 入口）
                    │
                    ├── 免费引擎：MyMemory / Google web endpoint
                    ├── DeepL API
                    ├── DeepSeek API（普通译文 / 划词词典 JSON）
                    └── OpenAI 兼容 /chat/completions
                    │
                    ▼
        { success, data: { translation, structured? } } / { success: false, error }
                    │
                    └── 发起方渲染结果 / 错误 / 重试
```

关键约束：

- content script 与 popup **不直接 fetch 翻译 API**，避免宿主页面 CORS / CSP 干扰。
- 所有 fetch 使用 `AbortController`；免费 / DeepL / OpenAI 请求预算 9 秒，DeepSeek 15 秒（reasoner 45 秒），超时返回可重试错误。Popup / 划词卡片的 UI 等待上限为 50 秒，避免提前截断 DeepSeek 响应。
- `chrome.runtime.onMessage` 监听器本身不是 `async`，异步回调后 `return true` 保留消息通道。
- API Key 只由 background 在发起请求时读取；popup 只收到 `engines` 布尔状态。
- 划词气泡使用 Shadow DOM + constructable stylesheet 隔离宿主样式。
- 不依赖内存全局状态存配置；设置写入 `chrome.storage.local`。
- 划词请求带 `scene: 'selection'`，弹窗请求带 `scene: 'popup'`；目前只有 DeepSeek 会根据 `scene` 切换 prompt，其他引擎忽略该字段。

## 免费引擎策略

无需任何 Key，默认即可使用：

- 短文本优先 MyMemory（在中国大陆网络通常更可达），失败或超时后尝试 Google web endpoint。
- 长文本优先 Google web endpoint，失败后在剩余时间预算内尝试 MyMemory。
- 两个服务都不可达时，Popup / 气泡显示可重试错误。

> 免费端点不是带 SLA 的商用 API，可能受网络、频控或服务策略影响。需要稳定质量或大批量翻译时请配置 DeepL / DeepSeek / OpenAI 兼容接口。

## 隐私

- 没有账号、广告、分析 SDK、开发者服务器中转。
- 不缓存翻译文本；每次翻译重新请求所选服务。
- API Key 存在 `chrome.storage.local`，它不是加密保险箱；共享设备使用后请移除。
- DeepSeek 划词查词时会把所选文本发送给 DeepSeek；词典发音使用浏览器本地语音合成，不上传音频。
- 完整说明见 [privacy-policy.html](privacy-policy.html)。

上架前需要把该 HTML **托管到公开 HTTPS 地址**，并填入 Chrome Web Store 的隐私政策字段。

## 开发与验证

项目使用 esbuild（`scripts/build.mjs`）构建：

```bash
npm install
npm run build     # 生产：minify、无 sourcemap、重建 dist/
npm run watch     # 开发：不压缩、inline sourcemap，监听 content.css / content.js 等
```

修改源码后：等待 `npm run watch` 重建（或手动 `npm run build`）→ 在 `chrome://extensions` 点击扩展卡片上的刷新按钮（加载的是 `dist/`）→ 刷新目标网页 / 重新打开 Popup。样式位于 `content.css`，由 esbuild 以字符串内联进 `dist/content.js`，运行时注入 ShadowRoot 的 `CSSStyleSheet`。

已验证：

- `manifest.json` 可被 Chrome for Testing 147 正常加载，无运行时报错。
- esbuild 生产构建已验证：`dist/content.js` 为 IIFE 且内联 `content.css` 字符串；`dist/background.js` 为 ESM；`dist/popup/popup.js`、`dist/options/options.js` 为 IIFE；`dist/` 可直接加载。watch 模式已验证可监听 `content.css` / `content.js` 并重建，且带 inline sourcemap。
- 构建后的扩展已验证：Popup 引擎面板/玻璃、Options 9 滑块/DeepSeek 设置、划词词典卡片（`CSSStyleSheet` 注入、`adoptedStyleSheets` 生效、页面无 `<style>` 污染、无 console 错误）。
- 免费引擎真实翻译链路（MyMemory）返回中文译文。
- DeepL / DeepSeek / OpenAI 兼容接口的配置、鉴权错误与设置跳转；DeepSeek 已验证 Key 保存、引擎就绪、Popup 引擎列表与请求路径（使用无效 Key 时能正确返回鉴权错误；真实译文需填入有效 DeepSeek Key）。
- Popup 在真实 `action.openPopup()` 环境下为 400px 宽；SVG 位移滤镜（`filter: url(...)`）与入口的 `backdrop-filter` 回退均生效。
- Popup 与划词气泡在真实扩展环境中均已加载折射引擎；划词气泡在 ShadowRoot 内生成滤镜，网页内容被当作背景正常折射。
- 划词卡片自定义已验证：设置页 9 个滑块写入 `bubbleGlass` 后，已打开的网页气泡立即更新宽度、最小高度、圆角、侧边内边距和滤镜参数；DSH 划词预览右上角的「调参」浮层也会实时重绘气泡。
- 文字自适应已验证：浅色页面气泡 `data-theme="light"`、近黑文字；深色页面 `data-theme="dark"`、近白文字与浅色描边，气泡背景仍为透明玻璃。
- DeepSeek 词典链路已用受控 mock 响应验证：background 收到 `scene: 'selection'` 后发送词典 prompt / JSON response_format，`parseStructuredResponse()` 产出 `structured`，气泡正确渲染 `.dict`、音标、中文释义、Other forms、英文概述、英文释义/搭配/近义词、例句高亮与发音按钮；长句回退普通译文；失败时回退纯文本。真实 DeepSeek 输出质量需用有效 Key 实测。
- DSH 划词预览与 `dist` 已验证对齐：预览的「演示词典卡片」选中 `quick`，mock 返回与真实 DeepSeek 相同结构的双解数据；在相同数据下，预览气泡与真实构建气泡的 `.dict` DOM 完全一致（HTML 长度 3452、气泡 360×462、footer `DeepSeek · DeepSeek → 简体中文`）。预览固定模拟 DeepSeek 划词；实际扩展需要选择 DeepSeek 引擎才会出现词典卡片。
- 两个 Chip 互斥展开；`grid-template-rows` 过渡；语言选择与划词行为持久化。
- 未配置 BYOK 显示「未配置」，点击后打开 Options。
- 划词：默认选中后显示「译」卡片，悬停即翻译，点击同样可用；自动模式下松手直接翻译；Shadow DOM 气泡支持关闭按钮 / Esc / 页面滚动 / 点击卡片外部收起。
- 气泡内部滚动不会关闭气泡。
- SVG/PNG 图标、Options 保存 / 移除 Key、回退免费引擎。

### 划词没有弹出时

1. 在 `chrome://extensions` 点击 glassTrans 的「重新加载」。
2. **刷新网页**。扩展重载前已打开的页面不会自动注入新的 content script。
3. 检查扩展详情 →「网站访问权限」，确认是「在所有网站上」。
4. 确认测试页面是普通 `http(s)` 页面，不是 `chrome://`、Chrome Web Store、PDF 查看器。
5. 刷新页面后，在 DevTools Console 执行：

   ```js
   document.querySelector('[data-glasstrans-root]')
   ```

   - 返回 `null`：content script 未被注入，优先检查扩展是否启用、站点访问权限、页面是否受限。
   - 返回节点：脚本已注入；如果划词仍无反应，通常是从 `<input>` / `<textarea>` 内部选择、iframe 内选择，或选区被页面脚本拦截。

Popup 在网页上打开时，也会通过 content script ping 在占位区提示当前页面能否划词。若显示“当前页面无法划词”，按上面的步骤处理。

静态检查（构建立即也会检查语法；`content.js` 源码现在含 ESM import，需在 `package.json` 的 `"type":"module"` 语境下解析）：

```bash
node --check background.js
node --check content.js
node --check popup/popup.js
node --check options/options.js
npm run build
```

## 构建与打包

```bash
npm run build     # 清理并重建 dist/，生成可直接加载的扩展目录
npm run zip       # 将 dist/ 打成项目根目录的 glasstrans.zip
# 或一步完成：bash tools/package.sh
```

- `npm run build` 会**清理并重建 `dist/`**：复制 `manifest.json`、`icons/`、`popup/*.html|css`、`options/*.html|css`、`privacy-policy.html`、`THIRD_PARTY_NOTICES.md` 等静态文件，并构建四个 JS 入口（background ESM；content/popup/options IIFE；`content.css` 通过 esbuild `text` loader 内联到 `dist/content.js`）。
- `npm run zip` 在项目根目录生成 `glasstrans.zip`（内容即 `dist/` 的全部文件）；`zip -r` 会更新已有归档，若 `dist/` 有文件删减请先删除旧 `glasstrans.zip`，或使用 `bash tools/package.sh`（会先删除旧包）。
- 生产构建：minify 开启、sourcemap 关闭；`npm run watch`：minify 关闭、inline sourcemap 开启，静态文件只在启动时复制一次，监听 JS/CSS 并在 `dist/` 重建。
- `content.css` **不会**进入 `content_scripts.css`，不会污染宿主页面；也没有新增 `web_accessible_resources`。
- 静态文件缺失会跳过不报错；额外的根级 `.html` 页面、`vocab/`、`_locales/` 若存在会一并复制（当前项目暂无）。
- `dist/` 加载流程：`npm run build` → `chrome://extensions` 加载/重新加载 `dist/` → 刷新网页。
- 详细发布步骤见 [DEVELOPMENT.md](DEVELOPMENT.md)。

## 目录

```
.
├── manifest.json
├── package.json                   # npm scripts + esbuild devDependency
├── .nvmrc                         # Node 22（建议用 nvm 切换）
├── package-lock.json
├── background.js                  # service worker 源码（构建为 ESM）
├── content.js                     # 划词逻辑源码（import cssText + 引擎；构建为 IIFE）
├── content.css                    # 划词 Shadow DOM 样式源文件（内联进 dist/content.js）
├── scripts/
│   └── build.mjs                  # esbuild 生产/监听构建 + 静态复制
├── popup/                         # Action Popup（html/css + popup.js 源码，构建为 IIFE）
├── options/                       # 设置页（html/css + options.js 源码，构建为 IIFE）
├── shared/
│   ├── constants.js               # 设置/语言/引擎/消息/玻璃参数
│   ├── liquid-glass-web.js        # vendored 折射引擎（globalThis.LiquidGlassWeb）
│   ├── liquid-glass.js            # Options 页 Glisse 风格边缘高光
│   ├── glass-card.js              # Popup 卡片透明玻璃挂载
│   └── messages.js                # MESSAGE 再导出
├── icons/                         # 16/48/128 图标与生成脚本输出的 1024 图
├── privacy-policy.html
├── THIRD_PARTY_NOTICES.md
├── README.md
├── DEVELOPMENT.md                 # 本开发文档
├── dist/                          # 构建产物（Chrome 加载此目录；不含源码/文档）
├── glasstrans.zip                 # npm run zip 生成（可选上传包）
├── screenshots/                   # 开发/文档截图
├── store/                         # 商店文案、截图、宣传图
├── devtools/
│   └── dsh-glasstrans-preview/    # DSH 右侧实时预览插件（本地开发用）
└── tools/
    ├── package.sh                 # npm run build + zip 的便捷封装
    ├── generate-icons.py
    ├── generate-store-assets.py
    └── cdp-lib.mjs
```

## DSH 右侧实时预览（开发用）

当前 DSH Desktop 配置已安装本地插件 `@local/glasstrans-live-preview`，文件位于 `devtools/dsh-glasstrans-preview/`。

预览条可在两个视图之间切换：

- **Popup**：直接加载真实的 `popup/popup.html`、`popup.css`、`popup.js`（源文件 ESM）；预览页在卡片后面画了一块模拟网页，用来演示「网页就是背景」的透明玻璃折射。
- **划词卡片**：运行构建后的 `dist/content.js`，在示例阅读页上选中文字后悬停「译」按钮即可看到译文气泡；「演示划词卡片」展示长句译文，「演示词典卡片」选中 `quick` 展示完整的 DeepSeek 风格双解词典（中文释义 + 英文释义/搭配/近义词 + 例句 + 发音）。划词预览的 mock 固定模拟 DeepSeek 引擎；实际扩展需要配置并选中 DeepSeek 才会出现词典卡片。

打开方式与行为：

- 在右侧边栏打开「浏览器」标签页并加载 `http://127.0.0.1:4310/popup/popup.html?preview=1`。首次安装会自动打开一次；关闭后可从右侧边栏的浏览器入口重新输入该地址。
- 划词视图的直达地址是 `http://127.0.0.1:4310/__preview/selection`，也可以点预览条上的「划词卡片」。
- 使用划词预览前需先构建：`npm run watch`（推荐，修改 `content.css`/`content.js` 后自动重建 `dist/content.js`）或 `npm run build`。
- Host 侧在 DSH 内自动启动 `127.0.0.1:4310` 服务，并监听 `popup/`、`shared/`、`icons/` 与构建后的 `dist/content.js`。
- Popup 预览仍直接使用源文件：只改 CSS 时原地替换样式表，保留输入框与面板状态；改 JS/HTML 时整页刷新。划词预览使用构建产物 `dist/content.js`：修改 `content.css`/`content.js` 后由 esbuild 重建，预览检测到 `dist/content.js` 变化后整页刷新。
- DSH 重启后，浏览器标签页可能显示「恢复页面」，点击即可恢复实时预览。
- 预览里的翻译和词典 JSON 都是 `preview/mock.js` 模拟的，不会请求真实翻译 API，也不会执行 `background.js`；划词预览固定按 DeepSeek 场景返回数据（短词 → 双解词典、整句 → 译文），因此实际扩展也需要选择 DeepSeek 才能看到相同的卡片类型与页脚。真实内容以 DeepSeek 的返回为准，预览内容为占位/mock 数据。
- 划词预览右上角有「调参」浮层，可实时拖动 9 个玻璃参数；预览里的取值保存在 localStorage，不会修改扩展设置。
- 服务日志在系统临时目录下的 `glasstrans-live-preview/server.log`。
- 这个插件不包含在 Chrome 扩展构建产物中，属于本地开发辅助。

以下截图是预览页面本身（Chrome 中打开同一 URL）；DSH 右侧边栏外壳未包含在图中。

| Popup 卡片视图 | 划词卡片视图 |
| --- | --- |
| ![Popup 预览页面](screenshots/preview-page.png) | ![划词卡片预览页面](screenshots/preview-selection-card.png) |

## 折射式液态玻璃

Popup 卡片和划词气泡使用 [liquidglass.dev](https://liquidglass.dev) 的
[liquidglass](https://github.com/gentpan/liquidglass) 引擎（MIT，Copyright © 2026 gentpan），
不再是单纯的 `backdrop-filter` 模糊：

- 运行时按圆角轮廓生成位移贴图（R/G 为法线偏移，B 为边缘高光，alpha 为镜片覆盖），
  再用 SVG `feDisplacementMap` 真实弯折背景；源码见 `shared/liquid-glass-web.js`。
- **卡片没有自己的背景**：Popup 卡片和划词气泡都只是透明玻璃，背后是什么就折射什么。
  在网页上，网页就是它的背景；在 DSH 预览里，预览页就是它的背景。卡片不再内置任何
  极光底图。Popup 在玻璃层之上另叠了一层 `.glass-tint` 暗色读数层与细噪点来压住背景、
  保证文字清晰；划词气泡没有任何 tint 或填充。（真实 Chrome action popup 是独立窗口，
  无法透出网页；弹窗页会铺一层暗色环境底作为玻璃背后的页面，详见「已知限制」。）
- **整面透镜（静态）**：两张卡片把 playground 那枚镜头的光学直接做在整块表面上
  （不跟随鼠标）。Chromium 中引擎把 `backdrop-filter: url(#…)` 挂到透明玻璃层上，
  整面背景被放大、弯折，带清晰的边缘高光和色散；文案和控件压在玻璃层之上保持清晰。
  其他引擎回退为毛玻璃。
- **划词气泡**是完全透明的胶囊透镜：不铺任何底色/渐变/scrim，网页文字和图片直接从气泡里
  透出来并发生折射；文字/图标颜色会自动跟随气泡背后的页面底色：浅色背景用近黑字，深色
  背景用近白字。品牌/语言/关闭/复制等控件只保留细描边、无填充，描边和文字随主题切换。
  尺寸和光学参数可在「设置 → 划词卡片玻璃」中调整（默认
  宽度 360 / 最小高度 98 / 圆角 80 / 折射 28 / 边缘宽度 0.6 / 曲率 4.5 / 色散 0.15 /
  磨砂 1 / 高光 0.5，即 playground 截图里的那组值）。

| 浅色页面：近黑文字 | 深色页面：近白文字 |
| --- | --- |
| ![浅色背景的透明划词卡片](screenshots/content-bubble.png) | ![深色背景的透明划词卡片](screenshots/content-bubble-dark.png) |
- 低动态 / 减少透明度 / 高对比度偏好均有降级（玻璃层隐藏、改用实色底）。
- 引擎内置 Chromium / WebKit / Gecko 的位移比例补偿，以及 WebKit 的滤镜缓存、映射表解码
  处理（均为上游实现）；本次在 Chromium 中完成了实测，未在 Safari / Firefox 上运行验证。
  Chrome 扩展本身以 Chromium 为目标。
- 调参位置：Popup 的整卡透镜参数在 `popup/popup.js` 的 `optics`（当前 refraction 30 /
  bezel .8 / blur 4），行为在 `shared/glass-card.js`，玻璃 tint 在 `popup/popup.css` 的
  `.glass-tint`；划词气泡的默认参数在 `shared/constants.js` 的 `BUBBLE_GLASS_DEFAULTS`
  （与 `content.js` 里的副本同步），运行时由「划词卡片玻璃」设置覆盖；划词气泡没有
  `.bubble-tint` 或任何填充层，只有透明玻璃、镜片边缘高光、透明控件描边和随背景切换的
  文字颜色。文字主题在每次定位气泡时通过 `elementsFromPoint` 采样气泡区域的页面背景
  （纯色、渐变、可读的图片/视频元素）；跨域图片、iframe 等无法采样时回退到页面配色。
- Options 页卡片暂时保留之前的 Glisse 式边缘高光（`shared/liquid-glass.js`），
  与翻译卡片的引擎分开。

引擎来源、修改说明和完整 MIT 许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 划词卡片自定义

划词气泡的 9 个参数可以在扩展的「设置」页 →「划词卡片玻璃」里调整，保存后对所有已打开的
网页实时生效（不需要刷新页面）：

| 参数 | 默认值 | 范围 |
| --- | --- | --- |
| 宽度 | 360 px | 280–480 px |
| 高度 | 98 px（最小高度） | 80–240 px |
| 圆角 | 80 px | 0–120 px |
| 折射 | 28 px | 0–48 px |
| 边缘宽度（bezel） | 0.6 | 0.2–1 |
| 曲率（curvature） | 4.5 | 2–8 |
| 色散（chroma） | 0.15 | 0–0.4 |
| 磨砂（blur） | 1 px | 0–12 px |
| 高光（specular） | 0.5 | 0–1 |

- 「高度」是最小高度：译文较长时气泡会自动增高；「宽度」在窄屏会自动收缩到视口内。
- 圆角较大时，气泡自动增加顶部/底部内边距，保证标题、关闭按钮、译文和 footer 不会被
  胶囊边缘裁切。
- 参数保存在 `chrome.storage.local` 的 `glasstrans:settings.bubbleGlass` 中；content
  script 监听 `chrome.storage.onChanged`，把新参数实时应用到已显示的气泡（尺寸通过
  CSS 变量、光学参数通过 `createGlass().update()`）。
- DSH 划词预览页还有一个「调参」浮层（右上角，可收起），滑块与设置页一致，保存后立即
  重绘气泡。它只写入预览的 mock storage/localStorage，用于试参数；要永久生效请到扩展
  设置页保存同样的数值。

![划词卡片玻璃参数设置](screenshots/options-glass.png)

## 浏览器里样式没更新？

**Chrome 里已加载的未打包扩展不会自动刷新**；项目根目录是源码，**不要直接加载根目录**，要加载构建产物 `dist/`。如果只有预览生效、浏览器里的 Popup / 划词卡片还是旧样式，按下面顺序检查：

1. 确认已经执行 `npm run build`（或 `npm run watch` 正在运行并完成重建）；`dist/` 里应有 `manifest.json`、`content.js`、`background.js`、`popup/`、`options/`、`icons/`。
2. 打开 `chrome://extensions`，确认右上角「开发者模式」已开启。
3. 找到 glassTrans，点击卡片上的**重新加载**按钮（↻）；如果同时存在多个旧副本，先移除。
   旧的 `dist/glasstrans-1.0.0/` 路径已由新构建流程废弃，不要再从那里加载。
4. 确认加载的是 **`/Users/darrenlee/chrome插件/dist`**；不要把 ZIP 直接拖进扩展页，也不要用之前解压的旧副本。
5. **刷新网页**后再划词：content script 只在页面加载时注入，已经打开的标签页不会自动换成新脚本。
6. 关闭并重新打开 Popup；设置页按 `⌘R` 刷新。
7. 新版本的判断标志：设置页能看到「划词卡片玻璃」9 个滑块；划词预览右上角能看到「调参」；
   划词气泡默认是圆角很大的胶囊，并且背后网页文字会透过玻璃被折射；`dist/content.js` 为 IIFE 且包含内联 CSS 字符串。

如果这样还不行，请提供：出问题的界面（Popup / 划词气泡 / 设置页）、浏览器名称与版本、
以及 `chrome://extensions` 里该扩展的报错或 Popup 控制台报错。

另外，真实 Chrome action popup 是独立窗口，网页不会绘制在它后面；在真实 Popup 里看不到
「网页透过来」的效果是平台的限制，不是样式丢失；划词气泡和 DSH 预览中才会出现网页背景折射。

## 已知限制

- `chrome.storage.local` 不加密；请不要在共享浏览器中长期保存 Key。
- 内容脚本运行在普通 `http(s)` 页面；`chrome://`、Chrome Web Store 等受限页面不支持划词。
- 扩展声明了全站内容脚本以支持划词翻译，安装时 Chrome 会展示相应的网站访问提示。
- 免费端点可能受网络环境影响；Popup 的最大高度为 600px，极矮屏幕下系统可能压缩弹窗。
- 真实 Chrome action popup 是独立窗口：浏览器不会把网页绘制在它后面。因此真实弹窗页自己
  铺了一层暗色环境底（`body.is-extension-popup`），透明卡片折射的是这层页面背景，而不是当前
  网页；「网页作为背景」的真实折射在划词气泡和 DSH 预览（预览页铺了模拟网页）中可见。若要让
  Popup 也浮在真实网页上，需要改成页面内浮层而不是 action popup。
- 划词默认先显示「译」卡片，悬停或点击后才发送文本；如希望选中后立即发送，可在设置中切换为「选中后自动翻译」。
- DeepSeek 词典模式目前只作用于**划词 + DeepSeek 引擎**：弹窗里仍是普通译文；词典/例句结果依赖模型返回合法 JSON，失败会回退纯文本；prompt 以英汉词典为主，其他语种组合的查词质量未专门优化。
- 发音按钮依赖浏览器 `speechSynthesis` 和本地中/英文语音包；无可用英文语音包时只提示不发声，不下载远程音频。
- 文字颜色自适应基于 DOM 背景采样：跨域图片、iframe、部分复杂背景无法准确取色时会回退到页面配色/系统深浅色；页面背景在气泡打开期间发生大幅变化时，重新打开或缩放后才会重新取色。
- 源码根目录不能直接作为扩展加载：`content.js` 是带 ESM import 的源文件，必须经 esbuild 打包成 `dist/content.js`（IIFE）后再加载 `dist/`。
- `npm run watch` 只复制一次静态文件；修改 HTML/CSS/图标等静态文件后需重启 watch（或执行 `npm run build`）才会复制到 `dist/`。修改 `content.css`/`content.js` 时会重建 `dist/content.js`。
- 当前没有翻译缓存、历史记录、账号同步、生词本与整页双语；这些属于后续迭代。

## 商店上架待办

1. 将 `privacy-policy.html` 部署到公开 HTTPS 地址。
2. 在 `store/listing.md` 中填入该 URL 和开发者联系方式。
3. 使用 `store/` 下 1280×800 截图与 440×280 宣传图。
4. 在 Chrome Web Store 提交 ZIP，填写单一用途说明与权限理由。
5. 审核通过后补充商店链接。
