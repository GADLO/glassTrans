# glassTrans — Chrome Web Store 上架资料

> 提交前请把占位符替换为真实信息，并确认隐私政策已部署到公开 HTTPS 地址。

## 基本信息

| 字段 | 内容 |
|---|---|
| 名称 | glassTrans - 划词翻译与弹窗翻译 |
| 版本 | 1.0.0 |
| 类别 | Productivity / 生产工具 |
| 语言 | 简体中文 |
| 单一用途 | 翻译用户主动输入或选中的文字，并提供划词查词/例句辅助 |
| 官网 | 可留空，或填写隐私政策托管站点 |
| 支持邮箱 | 使用 Chrome Web Store 开发者账号中的联系邮箱 |
| 隐私政策 URL | **【待部署：https://your-domain.example/glassTrans/privacy-policy.html】** |

## 简短说明（≤132 字符）

轻盈通透的划词与弹窗翻译工具。免费引擎开箱即用，支持 DeepL、DeepSeek 与 OpenAI 兼容接口，资料只留在本机。

## 详细说明

**选中，即译。输入，即得。**

glassTrans 是一款专注于翻译本身的浏览器扩展。它把翻译放在刚好需要的位置：选中网页文字时浮出一个小气泡，点击扩展图标时展开一张轻盈的液态玻璃卡片。

### 功能

- **划词翻译**：选中文字后出现「译」卡片，鼠标悬停或点击即可翻译，译文在 Shadow DOM 气泡中呈现，不被网页样式污染；也可切换为「选中后自动翻译」。
- **DeepSeek 划词查词**：DeepSeek 引擎下，短词/短语会以双解词典卡片展示美/英音标、中文释义、Other forms、英文概述、英文释义与搭配、可点击近义词、带高亮的例句和来源；点击发音按钮用浏览器本地语音朗读；整句仍返回普通译文；解析失败自动回退纯文本。
- **弹窗翻译**：输入或粘贴文本，`⌘/Ctrl + Enter` 快速翻译；一键复制译文。
- **目标语言**：19 种常用语言，常用语言置顶，选择即保存。
- **免费引擎保底**：无需账号和 API Key，默认可用；网络异常时自动在多个免费端点间回退。
- **划词行为可选**：默认悬停「译」卡片翻译，也可以改为选中后自动翻译。
- **BYOK 可选**：接入你自己的 DeepL API、DeepSeek API（deepseek-chat / deepseek-reasoner），或任意 OpenAI 兼容接口（Base URL + 模型名 + Key）。
- **折射式液态玻璃界面**：卡片没有自己的底色；划词气泡直接以网页为背景折射，Popup 在预览页中折射其背后的网页；SVG 位移整面弯折，带边缘高光与轻微色散。
- **划词卡片可调**：宽度、最小高度、圆角、折射、边缘宽度、曲率、色散、磨砂、高光 9 个参数，在设置页调整后实时生效。
- **配音与复制**：词典卡片支持美式/英式发音与例句朗读，复制按钮可复制整张词典内容；发音使用浏览器本地语音包，不上传音频。
- **文字自动适配背景**：浅色页面用近黑字，深色页面用近白字，透明玻璃卡片不铺底色。
- **设置交互**：两个设置 Chip 同屏只展开一个，平滑过渡。
- **隐私优先**：没有账号、广告、分析 SDK 或开发者服务器中转。翻译文本只发送到你选择的翻译服务。
- **右键菜单**：选中文字后可直接右键调用。
- **点击外部收起**：点击翻译卡片以外的页面区域即可关闭。

### 怎么使用

1. 在网页中选中文字，鼠标移到浮出的「译」卡片上即可翻译；也可以点击卡片；或右键选择「使用 glassTrans 翻译…」。
2. 点击工具栏中的 glassTrans 图标，在弹窗中输入文字并翻译。
3. 在设置页选择默认目标语言与翻译引擎；需要 BYOK 时填入自己的 API Key。
4. 键盘快捷键：弹窗内 `⌘/Ctrl + Enter` 翻译；设置页 `⌘/Ctrl + S` 保存。

### 数据与隐私

- 没有开发者服务器；翻译请求由扩展后台直接发送至所选服务。
- 免费引擎使用 Google 翻译网页端点与 MyMemory；BYOK 使用你配置的 DeepL、DeepSeek 或 OpenAI 兼容接口。
- 目标语言、引擎、DeepSeek 模型、划词卡片玻璃参数和 API Key 保存在浏览器本地 `chrome.storage.local`。
- 不缓存翻译文本，不做云端同步。
- API Key 明文存放在本地存储中，不是加密保险箱；共享设备使用后请移除。

完整隐私政策：**【待部署的公开 HTTPS URL】**

## 权限理由

| 权限 | 用途 |
|---|---|
| `storage` | 保存目标语言、引擎、DeepSeek 模型、划词玻璃参数、OpenAI Base URL / 模型名和 API Key |
| `contextMenus` | 提供「使用 glassTrans 翻译…」右键菜单 |
| `content_scripts` 匹配 `http://*/*`、`https://*/*` | 捕获用户选中的文字并显示划词翻译气泡；不持续读取或上传未选中的页面内容 |
| `host_permissions`: `translate.googleapis.com`、`api.mymemory.translated.net` | 免费引擎翻译请求 |
| `host_permissions`: `api-free.deepl.com`、`api.deepl.com` | DeepL API 请求 |
| `host_permissions`: `api.deepseek.com` | DeepSeek 官方 API 请求 |
| `host_permissions`: `api.openai.com` | 默认 OpenAI 兼容接口请求 |
| `optional_host_permissions`: `https://*/*`、`http://localhost/*`、`http://127.0.0.1/*` | 用户配置自定义 OpenAI 兼容 Base URL 时，按实际域名请求可选权限 |

- 扩展不加载远程代码，不使用 `eval`。
- 扩展不收集浏览历史、不注入广告、不接入分析 SDK。
- 所有翻译 fetch 只在 service worker 中发起。

## 截图

| 文件 | 建议说明 |
|---|---|
| `store/screenshot-1-popup.png` | 透明玻璃弹窗：背后内容被折射，输入、译文、目标语言与引擎 |
| `store/screenshot-2-selection.png` | 网页划词：悬停「译」卡片即译，透明玻璃气泡折射网页背景（DeepSeek 短词/短语另见词典卡片） |
| `store/screenshot-3-engines.png` | 免费引擎保底 + BYOK 引擎选择 |
| `store/screenshot-4-settings.png` | 设置页：DeepL、DeepSeek、OpenAI 兼容接口 |
| `store/screenshot-5-bubble-glass.png` | 划词卡片玻璃参数：宽度、高度、圆角、折射、边缘宽度、曲率、色散、磨砂、高光 |

宣传图：`store/promo-440x280.png`

## 审核备注

- 本扩展的单一用途是翻译用户主动提交或选中的文字（含 DeepSeek 划词查词/例句）。
- 内容脚本仅用于划词交互；不会在后台持续读取页面。
- OpenAI 兼容接口域名使用 optional host permission，仅在用户保存自定义 Base URL 时按域名申请。
- 免费引擎会向 Google 翻译网页端点与 MyMemory 发送用户主动提交的文本；DeepSeek 引擎会向 api.deepseek.com 发送文本（划词查词时请求词典/例句 JSON）；隐私政策中已明确说明。
- 发音使用浏览器 `SpeechSynthesis` 在本地合成，不发送或下载音频。
- 商店描述不包含生词本、字幕、整页双语等未实现功能；DeepSeek 划词查词是已实现的划词翻译呈现方式。

## 提交清单

- [ ] 隐私政策已托管到公开 HTTPS URL，并在商店后台填写
- [ ] 商店联系邮箱已填写
- [ ] 3–5 张 1280×800 截图已上传
- [ ] 440×280 宣传图已上传（可选）
- [ ] 已执行 `npm run build` 与 `npm run zip`，上传项目根目录的 `glasstrans.zip`（解压后即 `dist/` 内容）
- [ ] 权限理由与单一用途说明已填写
- [ ] 已在真实 Chrome 中加载 `dist/`（或解压 `glasstrans.zip`）做一次冷启动验证
