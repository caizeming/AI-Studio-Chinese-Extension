# Google AI Studio 浏览器汉化插件

这是一个轻量级的 Edge/Chrome 浏览器扩展，用于将 [Google AI Studio](https://aistudio.google.com/) 的英文界面实时翻译为中文。

## 功能特点
* **全局界面汉化**：覆盖侧边栏、Playground（实验场）、Images/Video/Audio/Live/Decisions 模式、文本转语音（`/generate-speech`）、运行设置、安全设置、结构化输出/函数声明可视化与代码编辑器弹窗、获取代码、对比模式、语音库筛选、全量 51 模型详情卡片、Build 应用库与 Build IDE（含产物、导出、调试面板、分享与 Secrets）、用户设置全部 4 个子页、命令面板与快捷键、管理与仪表板（用量、速率限制、智能体、API 日志及存储设置）与全站悬浮提示（`mattooltip`）。
* **一键开关与无损恢复**：点击浏览器工具栏的扩展图标即可随时暂停或恢复汉化，暂停时自动将已翻译的界面文本（含被超链接拆分的复合段落）与占位符还原为英文，无需刷新页面。
* **零 `innerHTML` 复合段落汉化**：支持原地翻译被 `<a>`、`<code>`、`<strong>`、动画 `<span>` 拆分成多段 `TEXT_NODE` 的说明文案与标题，100% 保留超链接点击事件、内联代码片段与框架状态绑定。
* **实时动态翻译**：支持单页应用（SPA）异步加载的内容；Angular 重新渲染把文本改回英文后会自动重新翻译。
* **严控内容与用户数据边界**：自动跳过代码块（`<code>` / `<pre>`）、代码编辑器（Monaco / CodeMirror / `<ms-text-editor>`）、文件树（`<mat-tree>`）、图标字体（Material / Google Symbols）、对话/Markdown 内容区、仅针对 `<td>` 数据单元格的历史记录/应用标题/密钥/项目/日志正文列（不误跳 `<th>` 表头）、账号按钮、模型 ID（`span.model-subtitle` / `[data-test-id="model-name"]`）及附件芯片（`ms-file-chip` / `ms-media-chip`），绝不误伤用户数据与代码。
* **安全属性翻译**：仅翻译输入框占位符（`placeholder`，兼容 `<input>` / `<textarea>` 与 `contenteditable` 提示词框，跳过受保护容器内部）。为避免与页面 tooltip 系统冲突导致卡死，不直接改写 `title` / `aria-label` / `data-tooltip` 属性（悬浮提示通过 `.cdk-overlay-container` 中的文本节点安全汉化）。
* **智能匹配引擎**：
  * 精确词典匹配（约 880 条词条，遵循 Google 官方中文术语如 `Token`、`系统指令`、`Google 搜索联网`、`信息中心`、`结算`、`了解详情`；直撇号 `'` 与弯撇号 `’` 及连续空白自动归一化）。
  * 上下文消歧：模型卡片/徽章中的 `New` 自动译为“新”，其他场景译为“新建”。
  * 前缀与复合行规则：处理 `Release date: 9月 2, 2026` 及 `Text, image and video • Input: $0.25 / Output: $1.50` 等多段拼接文本。
  * 正则与变量规则：处理 Token 数量（`32,768 tokens`、`0 / 1,048,576 tokens`）、操作时间（`Updated 2 days ago`、`Edited 5 minutes ago`）、删除/重命名确认框（`Delete "xxx"?`）、分页（`Page 1 of 5`）、模型版本与订阅/弃用提示。
  * token 兜底：翻译 `Input:` / `Output:`、`/req`、`through`、`per 1M tokens` 等片段。
* **防重复/防死循环**：基于 `WeakMap` 记录已处理文本并在写回前判等，自动过滤恒等词条，在 `flush()` 末尾丢弃自身产生的 mutation 记录，并采用 `requestAnimationFrame` 批处理调度。

## 安装说明
1. 下载本项目代码（或在 Releases 中下载 `.zip` 压缩包并解压）。
2. 打开 Edge/Chrome 浏览器，在地址栏输入 `edge://extensions/`（Chrome 为 `chrome://extensions/`）。
3. 在页面左侧/右上角开启 **"开发人员模式"**。
4. 点击 **"加载解压缩的扩展"** 按钮。
5. 选择项目文件夹即可。
6. 更新代码后，在扩展页面点击 **"重新加载"**，再刷新 AI Studio 页面生效。

## 项目结构
* `manifest.json` — 扩展清单（Manifest V3，仅申请 `storage` 权限，匹配 `https://aistudio.google.com/*`）。
* `content.js` — 词典、匹配规则与 DOM 翻译引擎。
* `popup.html` / `popup.js` — 工具栏弹窗开关与状态展示。
* `icons/` — 扩展图标（16 / 48 / 128 px）。
* `test/dict.test.js` — 词典命中率、完整性、防误伤、DOM 引擎、清单与隐私静态扫描测试。
* `.github/workflows/ci.yml` — GitHub Actions 自动测试工作流。

## 如何扩充词典？
如果你发现有未翻译的英文，打开 `content.js`，按以下三种方式添加：

1. **固定文案**（最常用）：在 `dictionary` 对象中添加 `"英文": "中文"`。请勿添加首尾带空格或原文与译文完全相同的词条。
2. **动态拼接文本**（英文 + 动态后缀，如日期）：在 `prefixRules` 数组中添加 `["英文前缀", "中文前缀"]`。
3. **动态格式文本**（如相对时间、分页、模型版本文案）：在 `regexRules` 数组中添加正则与替换函数。

> 提示：添加词条时注意撇号类型——引擎会自动把弯撇号 `’` 和直撇号 `'` 归一化，无需两种都写。

保存后在浏览器扩展页面点击"重新加载"即可生效。

## 运行测试
项目内置综合测试套件（Node.js）：

```bash
node test/dict.test.js
```

测试内容包括：
* 真实 AI Studio 页面文本样本命中率与译文有效性（目标 100%）。
* 防误伤检查与词典完整性校验（无恒等词条、无首尾空白 key、无归一化重复 key）。
* Mock DOM 引擎行为测试（中英混排日期、死循环零写入防护、代码块/编辑器/对话区跳过、`placeholder` 翻译与 `$` 转义、开关恢复原文）。
* `manifest.json` 引用文件与 MV3 CSP 校验。
* 隐私与敏感信息静态扫描（检查是否误含个人邮箱、本地用户路径或密钥）。

## 免责声明

* 本插件为非官方第三方工具，与 Google 无任何关联，也未得到 Google 的授权、背书或认可。
* 本插件仅供个人学习交流使用，请勿用于任何商业用途或违反相关服务条款的场景。
* 翻译文案可能存在不完整、不准确或滞后于官方界面更新的情况，最终请以 Google AI Studio 官方英文界面为准。
* 本插件仅在你本地浏览器中替换界面显示文本，不修改、不上传、不收集你的提示词、对话内容或任何个人信息。
* 由于 Google 官方界面结构调整或翻译带来的遗漏，可能造成部分英文未能翻译或个别术语不符直觉，均属正常。
* Google、Google AI Studio、Gemini 等相关名称与商标归其各自权利人所有。
* 使用本插件所产生的一切后果与风险由使用者自行承担。
