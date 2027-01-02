// =====================================================================
// Google AI Studio 界面汉化扩展 content.js
//
// 翻译引擎特性：
//   1. 精确词典匹配（撇号自动归一化，' 与 ' 互通；保留首尾空白）
//   2. 前缀规则：处理 "Release date: 9月 2, 2026" 这类动态拼接文本
//   3. 正则规则：处理相对时间、分页、价格行等动态文本（仅限短文本，避免误伤对话内容）
//   4. token 兜底替换：Input:/Output: 等无法整句匹配的片段
//   5. 属性翻译：仅 placeholder（title/aria-label/data-tooltip 与 tooltip 系统冲突会卡死，已禁用）
//   6. characterData 监听：Angular 重新渲染把文本改回英文后自动重译
//   7. 防重复/防循环：WeakMap 记录已处理文本 + 写回前判等 + 丢弃自身 mutation
//   8. 复合内联段落翻译：零 innerHTML 原地更新被 <a>/<code>/<strong>/<span> 拆分的句子，保留事件与节点引用
//   9. 严控内容与用户数据边界：跳过代码块、编辑器、文件树、图标字体、对话正文、用户数据单元格与模型 ID
//  10. 开关支持：配合 popup 与 chrome.storage.local 支持即时暂停与无损恢复原文
//
// 文件结构：词典与规则在前（无 DOM 依赖，可用 Node.js 单独测试），DOM 引擎工厂在后。
// =====================================================================

// ==================== 1. 精确匹配词典 ====================
const dictionary = {
  // === 全局搜索栏与快捷命令 ===
  "Start a chat or vibe code an app": "开始聊天或使用 Vibe 编码应用",
  "Vibe code an app": "使用 Vibe 编码应用",
  "Start a chat with a model": "与模型开始聊天",
  "Create an API key": "创建 API 密钥",
  "View keyboard shortcuts": "查看键盘快捷键",
  "Recent activity": "近期活动",
  "Chat session": "聊天会话",
  "Vibe coding session": "Vibe 编码会话",

  // === 侧边栏与全局导航 ===
  "Home": "首页",
  "Playground": "实验场",
  "Explore": "探索",
  "History": "历史记录",
  "Build": "构建",
  "New app": "新应用",
  "My apps": "我的应用",
  "Gallery": "应用库",
  "Dashboard": "信息中心",
  "Documentation": "文档",
  "View all history": "查看所有历史记录",
  "View all history →": "查看所有历史记录 →",
  "Search": "搜索",
  "What's new": "最新动态",
  "Library": "我的库",
  "Get API key": "获取 API 密钥",
  "API keys": "API 密钥",
  "Billing": "结算",
  "Settings": "设置",
  "Help": "帮助",
  "Sign out": "退出登录",
  "Collapse navigation menu": "收起导航菜单",
  "Upgrade to unlock more": "升级以解锁更多",
  "Access higher limits, Pro models, and more.": "获取更高配额、Pro 模型等。",
  "View more actions": "查看更多操作",
  "More options": "更多选项",
  "Manage": "管理",

  // === 顶部导航与产品菜单 ===
  "Products and apps": "产品与应用",
  "Gemini App": "Gemini 应用",
  "Chat with Gemini": "与 Gemini 聊天",
  "Our agentic development platform": "我们的智能体开发平台",

  // === 通用状态与提示 ===
  "Page not found": "页面未找到",
  "Check that the URL was entered correctly and try again": "请检查 URL 输入是否正确后重试",
  "Go to library": "前往我的库",
  "Google AI Studio uses cookies from Google to deliver and enhance the quality of its services and to analyze traffic.": "Google AI Studio 使用 Google 的 Cookie 来提供和改进服务并分析流量。",
  "OK, got it": "知道了",
  "Learn more": "了解详情",
  "Learn more.": "了解详情。",
  "Learn more about how Google uses cookies. Opens in a new tab.": "了解 Google 如何使用 Cookie（在新标签页中打开）。",
  "Skip to main content": "跳转到主要内容",
  "Loading": "加载中",
  "Error": "错误",
  "Warning": "警告",

  // === Playground 主界面 ===
  "Share prompt": "分享提示词",
  "New chat": "新对话",
  "New Chat": "新对话",
  "Already in a new chat": "已在新对话中",
  "Link an API key to unlock Antigravity Agent Preview": "关联 API 密钥以解锁 Antigravity 智能体预览",
  "Antigravity Agent Preview is available via an API key. Link an API key to get started.": "Antigravity 智能体预览需通过 API 密钥使用，关联一个 API 密钥即可开始。",
  "Link API Key": "关联 API 密钥",
  "Antigravity Agent Preview": "Antigravity 智能体预览",
  "Drop files here": "将文件拖放到此处",
  "Enter a prompt": "输入提示词",
  "This agent can execute code, take real actions, and use large number of tokens. You can stop the agent at any time.": "此智能体可以执行代码、执行真实操作并消耗大量 Token。你可以随时停止它。",
  "Set up token cap": "设置 Token 上限",
  "Collapse agent disclaimer": "折叠智能体提示",
  "Show agent disclaimer": "显示智能体提示",
  "Insert images or files": "插入图片或文件",
  "No API key selected": "未选择 API 密钥",
  "Open tools menu": "打开工具菜单",
  "Speech to text": "语音转文本",
  "Scroll left": "向左滚动",
  "Scroll right": "向右滚动",
  "You need to create and run a prompt in order to share it": "需要先创建并运行提示词才能分享",

  // === Tools 菜单与提示 ===
  "Tools": "工具",
  "Lets Gemini use code to solve complex tasks": "让 Gemini 用代码解决复杂任务",
  "Use Google Search": "使用 Google 搜索",
  "Google Search": "Google 搜索",
  "Browse the url context": "浏览 URL 上下文",
  "Filesystem tools": "文件系统工具",
  "Filesystem tools are always enabled for this agent": "此智能体始终启用文件系统工具",
  "Remove Code execution": "移除代码执行",
  "Remove Grounding with Google Search": "移除 Google 搜索联网",
  "Remove URL context": "移除 URL 上下文",
  "Remove Filesystem tools": "移除文件系统工具",

  // === Run settings 面板 ===
  "Run settings": "运行设置",
  "Reset default settings": "重置默认设置",
  "Close run settings panel": "关闭运行设置面板",
  "Select primary model": "选择主模型",
  "A general-purpose autonomous agent running in a remote, Google-hosted Linux environment.": "在 Google 托管的远程 Linux 环境中运行的通用自主智能体。",
  "Selected model": "已选模型",
  "Select Antigravity agent harness model": "选择 Antigravity 智能体框架模型",
  "Expand or collapse tools": "展开或折叠工具",
  "Expand or collapse environment settings": "展开或折叠环境设置",
  "Environment": "环境",
  "Each execution spins up an isolated environment where your agent can run code and manage files.": "每次执行都会启动一个隔离环境，你的智能体可在其中运行代码和管理文件。",
  "Type": "类型",
  "New": "新建",
  "Existing": "现有",
  "Sources": "来源",
  "Add sources": "添加来源",
  "Network": "网络",
  "Add rules": "添加规则",
  "Source:": "来源：",
  "Source: Google Search": "来源：Google 搜索",
  "Sources to be mounted in the environment": "要挂载到环境中的来源",
  "Network configuration for the environment": "环境的网络配置",
  "The type of environment to use": "要使用的环境类型",
  "This model requires a paid API key to use. Please select an API key.": "此模型需要付费 API 密钥才能使用。请选择一个 API 密钥。",
  "Get SDK code to chat with Gemini": "获取与 Gemini 对话的 SDK 代码",
  "Developer docs": "开发者文档",

  // === API 价格说明 ===
  "API pricing per 1M tokens.": "按每 100 万 Token 计费的 API 价格。",
  "API pricing per 1M tokens. Usage in AI Studio UI is free of charge when no API key is selected": "按每 100 万 Token 计费的 API 价格。未选择 API 密钥时，在 AI Studio 界面中使用免费。",
  "API pricing per 1M tokens. Audio tokens correspond to 25 tokens per second of audio. Equivalent to $0.0368 per minute. Usage in AI Studio UI is free of charge when no API key is selected": "按每 100 万 Token 计费的 API 价格。音频按每秒 25 个 Token 计算，约合每分钟 $0.0368。未选择 API 密钥时，在 AI Studio 界面中使用免费。",
  "Image output is priced at $120 per 1,000,000 tokens. Output images up to 1024x1024px consume 1120 tokens and are equivalent to $0.134 per image.": "图像输出按每 100 万 Token $120 计费。不超过 1024x1024px 的输出图片消耗 1120 Token，约合每张 $0.134。",
  "Video output price is equivalent to $0.10 per second of video (720p)": "视频输出价格约合每秒 $0.10（720p）",

  // === 提示词与主界面文字 ===
  "Create New Prompt": "创建新提示词",
  "Create new prompt": "创建新提示词",
  "Chat prompt": "对话提示词",
  "Freeform prompt": "自由格式提示词",
  "Structured prompt": "结构化提示词",
  "How Can I Help?": "我能帮上什么忙？",
  "Start typing a prompt to see what our agents can do": "开始输入提示词，看看我们的智能体能做些什么",
  "This model is not stable and may not be suitable for production use.": "此模型不稳定，可能不适合在生产环境中使用。",

  // === 聊天对话、顶部菜单与报错信息 ===
  "User": "用户",
  "Agent": "智能体",
  "Temporary chat": "临时聊天",
  "No changes to save": "没有要保存的更改",
  "Make a copy": "创建副本",
  "Raw Mode": "原始模式",
  "Compare mode": "对比模式",
  "Show conversation without markdown formatting": "显示不带 Markdown 格式的对话",
  "Moves to Google Drive Trash (Permanently deleted after 30 days)": "移入 Google 云端硬盘回收站（30 天后永久删除）",
  "Failed to create interaction: permission denied. Please try again.": "创建交互失败：权限被拒绝。请重试。",
  "An internal error has occurred.": "发生内部错误。",
  "Google AI models may make mistakes, so double-check outputs.": "Google AI 模型可能会犯错，请仔细核对输出内容。",

  // === 媒体与文件上传 ===
  "Insert:": "插入：",
  "Text": "文本",
  "Image": "图片",
  "Video": "视频",
  "Audio": "音频",
  "File": "文件",
  "Folder": "文件夹",
  "Upload to Drive": "上传到云端硬盘",
  "Drive": "云端硬盘",
  "Upload files": "上传文件",
  "Record Audio": "录制音频",
  "Camera": "相机",
  "YouTube Video": "YouTube 视频",
  "Sample Media": "示例媒体",
  "Add files": "添加文件",
  "Add files from Google Drive": "从 Google 云端硬盘添加文件",
  "Import a GitHub repository as an app": "导入 GitHub 仓库作为应用",
  "Insert files (text, images, audio, video) into your prompt.": "将文件（文本、图片、音频、视频）插入提示词。",
  "Take a picture and insert it into your prompt.": "拍照并插入提示词。",

  // === 通用状态与操作按钮 ===
  "Enabled": "启用",
  "Disabled": "禁用",
  "Run": "运行",
  "Stop": "停止",
  "Save": "保存",
  "Share": "分享",
  "Get code": "获取代码",
  "Get Code": "获取代码",
  "Export": "导出",
  "Rename": "重命名",
  "Delete": "删除",
  "Duplicate": "创建副本",
  "Cancel": "取消",
  "Confirm": "确认",
  "Copy": "复制",
  "Skip": "跳过",
  "Next": "下一步",
  "Back": "返回",
  "Done": "完成",
  "Pin": "置顶",
  "Remix": "二次创作",
  "Remix this app": "二次创作此应用",
  "Copy to clipboard": "复制到剪贴板",
  "Sort": "排序",
  "Items per page:": "每页显示：",

  // === 右侧参数、模型与系统指令 ===
  "Model": "模型",
  "Temperature": "温度 (Temperature)",
  "Thinking level": "思考级别",
  "Low": "低",
  "Medium": "中",
  "High": "高",
  "Stop sequences": "停止序列",
  "System Instructions": "系统指令",
  "System instructions": "系统指令",
  "Optional tone and style instructions for the model": "模型的可选语气和风格指令",
  "Safety settings": "安全设置",
  "Edit": "编辑",
  "Advanced settings": "高级设置",
  "Maximum output tokens": "最大输出 Token 数",
  "Tokens": "Token",
  "Media resolution": "媒体分辨率",
  "Default": "默认",
  "Add stop sequence": "添加停止序列",
  "Add stop...": "添加停止...",
  "Output length": "输出长度",

  // === 右侧 Tools (工具) 列表 ===
  "Structured outputs": "结构化输出",
  "Code execution": "代码执行",
  "Function calling": "函数调用",
  "Grounding with Google Search": "Google 搜索联网",
  "Grounding with Google Maps": "Google 地图联网",
  "URL context": "URL 上下文",
  "Thinking summaries": "思考过程摘要",
  "Visualization": "可视化",
  "Collaborative planning": "协同规划",

  // === 安全设置选项 ===
  "Harassment": "骚扰",
  "Hate speech": "仇恨言论",
  "Sexually explicit": "色情内容",
  "Dangerous content": "危险内容",
  "Block none": "不拦截",
  "Block few": "拦截极少",
  "Block some": "拦截部分",
  "Block most": "拦截大部分",

  // === 设置面板 (Settings) ===
  "Theme": "主题",
  "Light": "浅色",
  "Dark": "深色",
  "System": "跟随系统",
  "Submit prompt key": "提交提示词快捷键",
  "Autocomplete": "自动补全",
  "Applet notifications": "应用通知",
  "View status": "查看状态",
  "Terms of service": "服务条款",
  "Privacy policy": "隐私政策",
  "Send feedback": "发送反馈",
  "Billing Support": "结算支持",
  "User settings": "用户设置",
  "Other products": "其他产品",
  "Account status": "账号状态",
  "View AI Studio and Gemini status page": "查看 AI Studio 和 Gemini 状态页面",
  "Enable applet notifications": "启用应用通知",
  "Disable applet notifications": "禁用应用通知",
  "Enable autocomplete suggestions while typing": "输入时启用自动补全建议",
  "Disable autocomplete suggestions while typing": "输入时禁用自动补全建议",
  "Disable autocomplete suggestions": "禁用自动补全建议",
  "Submit: Ctrl + Enter Newline: Enter": "提交：Ctrl + Enter　换行：Enter",
  "Submit: Enter Newline: Shift + Enter": "提交：Enter　换行：Shift + Enter",

  // === API Key 页面 ===
  "Create API key in new project": "在新项目中创建 API 密钥",
  "Search projects": "搜索项目",

  // === Library / 历史记录页面 ===
  "My files": "我的文件",
  "Shared": "已共享",
  "Name": "名称",
  "Updated": "已更新",
  "Created by you": "你创建的",
  "Recent": "最近",
  "Recents": "最近",
  "Select library view": "选择库视图",
  "Open in Drive": "在云端硬盘中打开",
  "Click to clear search query": "点击清除搜索内容",

  // === Build (构建) 页面与应用库 ===
  "Start": "开始",
  "Your apps": "你的应用",
  "Apps": "应用",
  "By you": "我创建的",
  "By others": "他人创建的",
  "Explore gallery": "浏览应用库",
  "Create new app": "创建新应用",
  "Suggest an app": "推荐一个应用",
  "Build your ideas with Gemini": "使用 Gemini 构建你的想法",
  "your ideas with Gemini": "结合 Gemini 实现你的想法",
  "Describe an app and let Gemini do the rest": "描述一个应用，剩下的交给 Gemini",
  "I'm feeling lucky": "试试手气",
  "I'm feeling lucky.": "试试手气。",
  "Discover and remix app ideas": "发现并二次创作应用创意",
  "Browse the app gallery →": "浏览应用库 →",
  "Browse the app gallery": "浏览应用库",
  "Start building →": "开始构建 →",
  "Start building": "开始构建",
  "Convert text to speech": "文本转语音",
  "Generate music": "生成音乐",
  "Add database and auth": "添加数据库和身份验证",
  "Create & edit images": "创建和编辑图片",
  "Add voice conversations": "添加语音对话",
  "Animate images into video": "将图片转为视频动画",
  "Use Google Search data": "使用 Google 搜索数据",
  "Use Google Maps data": "使用 Google 地图数据",
  "Generate high-quality images": "生成高质量图片",
  "Add Gemini intelligence": "添加 Gemini 智能",
  "Add a Gemini chatbot": "添加 Gemini 聊天机器人",
  "Generate video from text": "从文本生成视频",
  "Control image aspect ratios": "控制图片宽高比",
  "Analyze images": "分析图片",
  "Add low-latency responses": "添加低延迟响应",
  "Analyze video content": "分析视频内容",
  "Transcribe audio": "转录音频",
  "Enable high thinking": "启用深度思考",
  "Build an Android app": "构建 Android 应用",
  "Create a native app with Kotlin and the Android SDK": "使用 Kotlin 和 Android SDK 创建原生应用",

  // === Build 能力卡片描述 ===
  "Natural-sounding speech with Gemini TTS": "使用 Gemini TTS 生成自然语音",
  "AI music generation with Lyria": "使用 Lyria 进行 AI 音乐生成",
  "Firestore & Auth with Firebase": "Firebase 的 Firestore 与身份验证",
  "Fast image generation & editing with Nano Banana 2": "使用 Nano Banana 2 快速生成和编辑图片",
  "Real-time voice with the Gemini Live API": "使用 Gemini Live API 进行实时语音",
  "Turn images into cinematic video with Veo 3": "使用 Veo 3 将图片转为电影感视频",
  "Access real-time info with Search Grounding": "通过搜索联网获取实时信息",
  "Access real-time info with Maps Grounding": "通过地图联网获取实时信息",
  "Studio-quality 4K images with Nano Banana Pro": "使用 Nano Banana Pro 生成影棚级 4K 图片",
  "The best Gemini model is chosen automatically": "自动选择最合适的 Gemini 模型",
  "Context-aware chat powered by Gemini": "由 Gemini 驱动的上下文感知聊天",
  "Text-to-video generation with Veo 3": "使用 Veo 3 进行文生视频",
  "Choose exact image aspect ratios": "选择精确的图片宽高比",
  "Upload & understand images with Gemini 3.1 Pro": "使用 Gemini 3.1 Pro 上传并理解图片",
  "Lightning-fast responses with Gemini 3.1 Flash-Lite": "使用 Gemini 3.1 Flash-Lite 获得闪电般的快速响应",
  "Summarize & extract info from video with Gemini 3.1 Pro": "使用 Gemini 3.1 Pro 汇总和提取视频信息",
  "Audio transcription with Gemini 3.5 Transcribe": "使用 Gemini 3.5 Transcribe 转录音频",
  "Extended reasoning for complex queries with Gemini 3.1 Pro": "使用 Gemini 3.1 Pro 对复杂查询进行深度推理",

  // === Google 集成标题（Build 页集成卡片） ===
  "Google Drive": "Google 云端硬盘",
  "Google Sheets": "Google 表格",
  "Google Docs": "Google 文档",
  "Google Slides": "Google 幻灯片",
  "Google Tasks": "Google 任务",
  "Google Calendar": "Google 日历",
  "Google Forms": "Google 表单",
  "Contacts": "通讯录",

  // === Google 集成描述（Build 页集成卡片） ===
  "Access Drive files and folders": "访问云端硬盘文件和文件夹",
  "Transform your spreadsheet data": "转换你的电子表格数据",
  "Manage emails with code": "用代码管理邮件",
  "Create & manage events": "创建和管理活动",
  "Build custom Google Docs workflows": "构建自定义 Google 文档工作流",
  "Integrate your slide decks": "集成你的演示文稿",
  "Create and manage tasks": "创建和管理任务",
  "Read and summarize Chat spaces": "读取和汇总 Chat 空间",
  "Collect responses simply & effectively": "简单高效地收集回复",
  "Organize ideas and notes": "整理想法和笔记",
  "Streamline video meeting workflows": "简化视频会议工作流",
  "Sync & manage your contacts": "同步和管理联系人",

  // === Build 新手引导弹窗 ===
  "An updated flow for using Gemini in your apps": "在应用中使用 Gemini 的全新流程",
  "We've improved how AI Studio Build manages your Gemini API usage. Your API key is now attached automatically to your apps. You can view or manage your key in the Secrets panel.": "我们改进了 AI Studio Build 管理 Gemini API 用量的方式。你的 API 密钥现在会自动关联到应用，可在 Secrets 面板中查看或管理。",
  "Usage and costs": "用量与费用",
  "When sharing your apps with others, API calls count toward your usage limits. If you use paid models, costs may apply. We'll give you a heads-up during setup and before you share if your app could incur costs.": "与他人分享应用时，API 调用计入你的用量限额。使用付费模型可能产生费用。如果应用可能产生费用，我们会在设置过程中和分享前提醒你。",

  // === Gallery 应用库 ===
  "All apps": "全部应用",
  "Games and Visualizations": "游戏与可视化",
  "Multimodal understanding": "多模态理解",
  "Tools and MCP": "工具与 MCP",
  "Code gen": "代码生成",
  "Developer quickstarts": "开发者快速入门",
  "API key needed": "需要 API 密钥",
  "Gemini 3.8 Flash is here": "Gemini 3.8 Flash 闪亮登场",
  "Gemini 3.8 Flash just launched, bringing noticeable improvements to both output quality and the overall builder experience in Google AI Studio.": "Gemini 3.8 Flash 刚刚发布，在输出质量和 Google AI Studio 的整体构建体验上都有显著提升。",

  // === 模型选择面板 ===
  "Model selection": "模型选择",
  "Model carousel": "模型轮播",
  "Search for a model or agent": "搜索模型或智能体",
  "Star model": "收藏模型",
  "See model card": "查看模型卡片",
  "All": "全部",
  "Featured": "精选",
  "Images": "图像",
  "Music": "音乐",
  "Live": "实时",
  "Paid": "付费",

  // === 主要模型描述 ===
  "Our most intelligent Flash model, engineered for long-horizon software engineering, autonomous agents, and complex enterprise workflows.": "我们最智能的 Flash 模型，专为长周期软件工程、自主智能体和复杂企业工作流而设计。",
  "Our fastest, most cost-effective 3.5 model for high-throughput execution.": "我们速度最快、性价比最高的 3.5 模型，适合高吞吐量任务。",
  "Our latest SOTA reasoning model with unprecedented depth and nuance, and powerful multimodal understanding and coding capabilities": "我们最新的 SOTA 推理模型，具备前所未有的深度和细腻度，以及强大的多模态理解和编码能力",
  "A real-time speech-to-speech translation model delivering low latency translation for 70+ languages.": "实时语音到语音翻译模型，为 70 多种语言提供低延迟翻译。",
  "Our most cost-efficient model, optimized for high-volume agentic tasks, translation, and simple data processing.": "我们最具成本效益的模型，针对大批量智能体任务、翻译和简单数据处理优化。",
  "Our legacy Flash model, providing baseline speed and intelligence.": "我们的旧版 Flash 模型，提供基准速度和智能。",
  "Our smallest and most cost effective image generation and editing model, built for at scale usage.": "我们最小、最具性价比的图像生成与编辑模型，专为大规模使用而构建。",
  "Pro-level visual intelligence with Flash-speed efficiency and reality-grounded generation capabilities.": "专业级视觉智能，兼具 Flash 级速度与基于现实的生成能力。",
  "State-of-the-art image generation and editing model.": "最先进的图像生成与编辑模型。",
  "Our specialized, high-accuracy speech-to-text model optimized for processing pre-recorded files and static payloads. Engineered to deliver deep, structured transcripts with rich archival metadata.": "我们专用的高精度语音转文本模型，针对预录制文件和静态负载优化，可提供带有丰富归档元数据的深度结构化转录。",
  "Our ultra-low latency, real-time streaming speech-to-text model. Engineered to transcribe live audio inputs on-the-fly with rapid-fire textual updates.": "我们的超低延迟实时流式语音转文本模型，可实时转录音频输入并快速输出文本。",
  "An alias to our latest Pro model which changes over time.": "指向我们最新 Pro 模型的别名，会随时间变化。",
  "An alias to our latest Flash model which changes over time.": "指向我们最新 Flash 模型的别名，会随时间变化。",
  "An alias to our latest Flash-Lite model which changes over time.": "指向我们最新 Flash-Lite 模型的别名，会随时间变化。",
  "Embodied reasoning model delivering advanced video understanding, spatial reasoning, multi-step tool orchestration, and multi-robot collaboration for robotics tasks.": "具身推理模型，为机器人任务提供先进的视频理解、空间推理、多步骤工具编排和多机器人协作。",
  "Production-ready generative video with keyframe control and scene extension. Bring text, image, and video references to life, seamlessly extend scenes up to 30 seconds, and upscale outputs up to 4K.": "支持关键帧控制和场景扩展的生产级视频生成。让文本、图片和视频参考焕发生机，可无缝将场景扩展至 30 秒，并将输出放大至 4K。",

  // === 相对时间 ===
  "just now": "刚刚",
  "a minute ago": "1 分钟前",
  "an hour ago": "1 小时前",
  "yesterday": "昨天",

  // === 侧边栏与推广横幅（实测补充） ===
  "Decisions": "决策",
  "Speed and efficiency in everyday workflows.": "在日常工作流中兼顾速度与效率。",

  // === Playground 空状态、示例提示与 Live 模式 ===
  "Cutting-edge intelligence, with speed and efficiency for everyday coding and agentic workflows.": "前沿智能水平，在日常编程与智能体工作流中兼顾速度与效率。",
  "Prompts to try": "试试这些提示词",
  "Review my code before I ship it": "在发布前审查我的代码",
  "Find the errors in my hospital bill": "查找医院账单中的错误",
  "Should my next car be an EV or a hybrid": "我的下一辆车该选纯电还是混动",
  "Spot the red flags in my apartment lease": "找出租房合同中的风险条款",
  "Interactive Data Dashboard Template": "交互式数据仪表板模板",
  "3D Product Landing Page Template": "3D 产品落地页模板",
  "Event & Conference Website Template": "活动与会议网站模板",
  "Gemini Decisions API Playground": "Gemini Decisions API 实验场",
  "Previous apps": "上一组应用",
  "Next apps": "下一组应用",
  "App pages": "应用分页",
  "Talk naturally in real time over voice, camera, or screen share. Interrupt anytime or try an interactive app.": "通过语音、摄像头或屏幕共享进行自然的实时对话。可随时打断，或体验交互式应用。",
  "Hide frozen lake": "隐藏动态背景",
  "Microphone": "麦克风",
  "Screen": "屏幕",

  // === Run settings 与子面板（文本 / 图像 / 视频 / Live） ===
  "+ Create new instruction": "+ 创建新指令",
  "Delete system instruction": "删除系统指令",
  "Instructions are saved in local storage.": "指令保存在浏览器本地存储中。",
  "Set the thinking level": "设置思考级别",
  "Edit JSON schema": "编辑 JSON Schema",
  "Edit function declarations": "编辑函数声明",
  "Higher resolutions may provide better understanding but use more tokens.": "更高的分辨率可提升理解效果，但会消耗更多 Token。",
  "Edit safety settings": "编辑安全设置",
  "Run safety settings": "运行安全设置",
  "Hate": "仇恨言论",
  "Sexually Explicit": "色情内容",
  "Dangerous Content": "危险内容",
  "Off": "关闭",
  "Reset defaults": "重置默认值",
  "Output format": "输出格式",
  "Images & text": "图片与文本",
  "Images only": "仅图片",
  "Aspect ratio": "宽高比",
  "Auto": "自动",
  "Resolution": "分辨率",
  "Background": "背景",
  "Opaque": "不透明",
  "Transparent": "透明",
  "Image search": "图片搜索",
  "Not supported for this model": "此模型不支持",
  "Video duration": "视频时长",
  "Frame rate": "帧率",
  "Video task": "视频任务",
  "Unspecified": "未指定",
  "Turn coverage": "对话轮次范围",
  "Voice": "语音",
  "Automatic Function Response": "自动返回函数结果",

  // === 模型选择面板补充 ===
  "Periodic table of Gemini": "Gemini 模型全景图",
  "Agents": "智能体",
  "developer guide": "开发者指南",
  "Audio in / Text out": "音频输入 / 文本输出",
  "Text in / Audio out": "文本输入 / 音频输出",
  "Text, image and video": "文本、图片与视频",
  "Video with native audio output": "带原生音频输出的视频",
  "Song generation": "歌曲生成",
  "(*Output per image)": "（*按每张图片输出计费）",
  "(*Output per song)": "（*按每首歌曲输出计费）",

  // === Build 页面与 Build IDE 工作区 ===
  "Default mode": "默认模式",
  "Select mode": "选择模式",
  "Add attachment": "添加附件",
  "Voice input": "语音输入",
  "Create editable layers": "创建可编辑图层",
  "Sort, score & decide": "排序、评分与决策",
  "Live translation": "实时翻译",
  "Create playable worlds": "创建可游玩世界",
  "Google Maps": "Google 地图",
  "Create a game": "创建游戏",
  "Analyze docs & files": "分析文档与文件",
  "Run deep research": "运行深度研究",
  "Smart search & match": "智能搜索与匹配",
  "Three.js 3D scenes": "Three.js 3D 场景",
  "Build an XR Blocks app": "构建 XR Blocks 应用",
  "Add a SQL database": "添加 SQL 数据库",
  "Gallery apps": "应用库应用",
  "Websites": "网站",
  "Dashboards": "仪表板",
  "Games & 3D": "游戏与 3D",
  "Images & Design": "图像与设计",
  "Video & Audio": "视频与音频",
  "Learning": "学习",
  "Back to start": "返回开始页",
  "Copy app": "复制应用",
  "Remix to make this app your own": "二次创作以拥有此应用",
  "Here are some ideas to try": "这里有一些可以尝试的想法",
  "View more": "查看更多",
  "Try it": "试一试",
  "Next suggestion": "下一条建议",
  "Preview": "预览",
  "Artifacts": "产物",
  "Code": "代码",
  "Export options": "导出选项",
  "Fullscreen": "全屏",
  "Open app debug panel": "打开应用调试面板",
  "File explorer": "文件浏览器",
  "Search in files": "在文件中搜索",
  "Collapse all folders": "折叠所有文件夹",
  "Files": "文件",

  // === Library / 历史记录空状态 ===
  "You don't have any prompts yet.": "你还没有任何提示词。",
  "New chat prompt": "新建对话提示词",
  "No prompts match your search": "没有匹配搜索条件的提示词",

  // === 设置菜单、用户设置弹窗与命令面板 ===
  "View AI Studio and Gemini status": "查看 AI Studio 与 Gemini 状态",
  "Search settings": "搜索设置",
  "Close settings": "关闭设置",
  "General": "常规",
  "Privacy": "隐私",
  "Appearance": "外观",
  "Input": "输入",
  "Submit prompt with": "提交提示词方式",
  "Enter adds a new line": "按 Enter 换行",
  "Show predictive text suggestions as you type": "输入时显示预测文本建议",
  "Used for voice input and dictation": "用于语音输入与听写",
  "Defaults": "默认项",
  "Default framework": "默认框架",
  "Used when starting a new app": "创建新应用时使用",
  "Notifications": "通知",
  "Build notifications": "构建通知",
  "Notify you in the browser when a build finishes": "构建完成时在浏览器中通知你",
  "Code editor": "代码编辑器",
  "Word wrap": "自动换行",
  "Line numbers": "行号",
  "Minimap": "缩略图",
  "Show a compact overview beside the scrollbar": "在滚动条旁显示代码缩略概览",
  "Font ligatures": "字体连字",
  "Combine multi-character operators like ->": "合并多字符运算符（如 ->）",
  "Account": "账号",
  "Signed in as": "当前登录账号",
  "Hide email": "隐藏邮箱",
  "Hide your email on the sidebar account button and in settings": "在侧边栏账号按钮和设置中隐藏邮箱",
  "Service terms": "服务条款",
  "Unpaid services": "免费层级服务",
  "Legal": "法律信息",
  "Command Palette": "命令面板",
  "Search the Gemini API documentation": "搜索 Gemini API 文档",
  "Submit": "提交",
  "Focus input": "聚焦输入框",
  "Focus the main input field": "将光标聚焦到主输入框",
  "Open command palette": "打开命令面板",
  "Open the command palette anywhere": "在任意位置打开命令面板",
  "Search docs": "搜索文档",
  "Toggle raw mode": "切换原始模式",
  "Show/hide raw markdown output": "显示/隐藏原始 Markdown 输出",
  "Toggle run settings": "切换运行设置",
  "Show/hide the run settings panel": "显示/隐藏运行设置面板",
  "View a list of keyboard shortcuts": "查看键盘快捷键列表",

  // === 管理 / 仪表板 / 用量 / 智能体 / 日志 ===
  "Set up billing": "设置结算信息",
  "Usage data may take up to 15 minutes to update. Usage information displayed is for the API and does not reflect AI Studio usage, which is offered free of charge (when no API key is selected). For latency/traffic data & method filtering please visit the Cloud Console": "用量数据最多可能需要 15 分钟更新。此处显示的是 API 用量，不包含 AI Studio 界面使用量（未选择 API 密钥时免费）。如需查看延迟/流量数据及按方法筛选，请访问 Cloud Console。",
  "Gemini 3 and newer": "Gemini 3 及更新版本",
  "No agents yet": "暂无智能体",
  "See the quickstart guide to create your first agent with custom instructions, skills, and a sandboxed environment.": "请参阅快速入门指南，使用自定义指令、技能和沙盒环境创建你的第一个智能体。",
  "View quickstart": "查看快速入门",
  "Gemini API Logs": "Gemini API 日志",
  "Docs": "文档",
  "Dataset": "数据集",
  "All datasets": "全部数据集",
  "Items per page selection": "每页显示数量",
  "Create dataset": "创建数据集",
  "Add to existing dataset": "添加到现有数据集",
  "Datasets": "数据集",
  "API Type": "API 类型",
  "Interactions": "交互",

  // === 占位符（placeholder）补充 ===
  "Start typing a prompt to see what our models can do": "开始输入提示词，看看我们的模型能做些什么",
  "Start typing a prompt": "开始输入提示词",
  "Search for an app": "搜索应用",
  "Make changes, add new features, ask for anything": "进行修改、添加新功能或提出任何问题",
  "Search for a shortcut": "搜索快捷键",
  "Add a filter": "添加筛选条件",

  // === 全量 51 模型补充描述与计费片段 ===
  "Pricing is based on the configured model.": "按所配置模型的标准计费。",
  "Our agent for long-running context gathering & synthesis tasks, optimized for speed and efficiency.": "面向长时间上下文收集与综合任务的智能体，针对速度与效率进行了优化。",
  "Our SOTA agent for long-running context gathering & synthesis tasks, optimized for maximum search exhaustiveness and report comprehensiveness.": "我们最先进的长时间上下文收集与综合任务智能体，专为极致搜索广度与全面报告而优化。",
  "Frontier-level intelligence with fast end-to-end task completion across complex software engineering, analytical, and science workflows.": "具备前沿智能水平，可在复杂软件工程、分析与科研工作流中快速完成端到端任务。",
  "Best-in-class intelligence with speed and efficiency for high-volume workloads, parallel subagents, and complex everyday tasks.": "兼具一流智能水平、速度与效率，适用于高并发负载、并行子智能体及复杂日常任务。",
  "An efficient model with cutting-edge intelligence for fast, dependable execution across coding, agentic workflows, and multimodal knowledge work.": "兼具前沿智能与高效率的模型，可在编程、智能体工作流和多模态知识工作中快速可靠地执行任务。",
  "Our most intelligent frontier model built for sustained long-horizon agentic tasks across coding, knowledge work, and science.": "我们最智能的前沿模型，专为编程、知识工作和科研领域的长周期持续性智能体任务而打造。",
  "Frontier model for calibrated yes/no, choice, and rubric decisions across text, images, audio, video, and PDFs.": "前沿决策模型，支持跨文本、图像、音频、视频和 PDF 的校准式是/否判断、选择题及评分标准决策。",
  "Fast, calibrated yes/no, choice, and rubric decisions across text, images, audio, video, and PDFs.": "快速执行跨文本、图像、音频、视频和 PDF 的校准式是/否判断、选择题及评分标准决策。",
  "Flagship TTS model for Voice Design and dual-speaker screenplay control. Prompt custom vocal personas, direct line-by-line delivery, and add vocal bursts.": "旗舰级语音合成（TTS）模型，支持音色设计与双人剧本控制。可自定义声线人设、逐句指导演绎并添加情绪人声效果。",
  "Our previous-generation Pro model for complex reasoning, multimodal understanding, and general coding tasks.": "上一代 Pro 模型，适用于复杂推理、多模态理解和通用编程任务。",
  "Our previous generation Flash model, balancing speed and multimodal capabilities across general agentic and everyday tasks.": "上一代 Flash 模型，在通用智能体与日常任务中兼顾速度与多模态能力。",
  "Next-generation image generation and precision editing model with native alpha transparency, layer decomposition, object segmentation, and enhanced spatial control.": "新一代图像生成与精细编辑模型，原生支持 Alpha 透明通道、图层拆分、对象分割及更强的空间控制能力。",
  "High-quality image generation and editing model with enhanced factuality, visual fidelity, and multi-turn consistency at Flash scale.": "以 Flash 级效率提供高质量图像生成与编辑，增强了事实准确性、视觉保真度和多轮编辑一致性。",
  "High-accuracy speech-to-text model for pre-recorded audio up to 8 hours, with word-level timestamps, speaker diarization, custom vocabulary, and smart transcription.": "高精度语音转文本模型，支持最长 8 小时的预录制音频，提供词级时间戳、说话人分离、自定义词表和智能转录。",
  "Our state-of-the-art image generation and editing model.": "我们最先进的图像生成与编辑模型。",
  "Our low-latency, real-time dialogue model optimized for fluid, uninterrupted conversations with optional thinking and seamless, background async function calling.": "低延迟实时对话模型，针对流畅不间断交流优化，支持可选思考过程及无缝后台异步函数调用。",
  "Full-duplex audio-visual model for real-time voice, camera, and screen conversations with backchanneling, seamless barge-in, and live visual understanding.": "全双工音视频模型，支持语音、摄像头与屏幕实时对话，具备自然附和反馈、无缝插话打断与实时视觉理解能力。",
  "Real-time speech-to-speech translation for 70+ languages. Starts translating while the speaker is still talking, keeps the speaker's voice or uses a preset voice, and auto-detects the spoken language for two-way conversations.": "支持 70 多种语言的实时语音同声传译。可在说话人开口时边听边译，保留原声或切换预设音色，并自动检测双向对话语种。",
  "Our low-latency, real-time dialogue model optimized for fluid, uninterrupted conversations with seamless, background async function calling.": "低延迟实时对话模型，针对流畅不间断交流优化，支持无缝后台异步函数调用。",
  "Our high-precision audio model engineered for complex tasks, capable of in-depth reasoning while speaking with natural verbal cues.": "专为复杂任务打造的高精度音频模型，能够在深度推理的同时以自然的口语提示进行播报。",
  "Our low-latency, audio-to-audio model optimized for real-time dialogue with acoustic nuance detection, numeric precision, and multimodal awareness.": "低延迟端到端音频模型，针对实时对话优化，具备声学细微差别感知、数字精确理解及多模态感知能力。",
  "Low-latency, real-time streaming speech-to-text model with interim transcripts, tunable end-of-speech detection, 8 kHz telephony support, custom vocabulary, and smart transcription.": "低延迟实时流式语音转文本模型，支持临时字幕、可调语音结束检测、8 kHz 电话音频、自定义词表与智能转录。",
  "Embodied reasoning model optimized for real-time text streaming. Delivers advanced video understanding, spatial reasoning, multi-step tool orchestration, and multi-robot collaboration at faster speeds.": "针对实时文本流优化的具身推理模型，以更快速度提供先进的视频理解、空间推理、多步骤工具编排与多机器人协作能力。",
  "Our first real-time interactive world model. Generate, explore, and direct dynamic 3D-consistent video and native audio environments on the fly using text prompts, a starting reference image, and live keyboard and mouse controls.": "我们首个实时交互式世界模型。可通过文本提示词、初始参考图以及实时键盘和鼠标操作，即时生成、探索并操控 3D 一致的动态视频与原生音频环境。",
  "High-speed and cost-efficient, ideal for rapid dubbing, media localization, and high-throughput voice agents. Direct replacement for gemini-3.1-flash-tts-preview.": "高速且高性价比，适合快速配音、媒体本地化和高吞吐语音智能体。为 gemini-3.1-flash-tts-preview 的直接替代版本。",
  "Gemini 3.1 Flash TTS: Powerful, low-latency speech generation. Enjoy natural outputs, steerable prompts, and new expressive audio tags for precise narration control.": "Gemini 3.1 Flash TTS：强大且低延迟的语音生成模型，输出自然、提示可控，支持全新表现力音频标签以精准控制旁白。",
  "Our most advanced music generation and editing model for 48 kHz stereo songs up to 5 minutes, supporting instrumental audio references and iterative song and stem editing.": "我们最先进的音乐生成与编辑模型，支持生成最长 5 分钟的 48 kHz 立体声歌曲，支持纯音乐参考以及迭代式歌曲与分轨编辑。",
  "Our advanced, full-song generative model with enhanced audio fidelity and vocal clarity, optimized for precise prompt adherence and rich, cohesive musical arrangements.": "先进的完整歌曲生成模型，提升了音质保真度与人声清晰度，针对精准提示词遵循及丰富连贯的编曲进行了优化。",
  "Our advanced, full-song generative model with deep compositional understanding, optimized for precise structural control and complex transitions across diverse musical styles.": "先进的完整歌曲生成模型，具备深厚作曲理解能力，专为多种音乐风格下的精准结构控制与复杂转场而优化。",
  "Our low-latency, music generation model optimized for high-fidelity audio clips and precise rhythmic control.": "低延迟音乐生成模型，针对高保真音频片段和精准节奏控制进行了优化。",
  "Our 2.5 Pro text-to-speech audio model optimized for powerful, low-latency speech generation for more natural outputs and easier to steer prompts.": "2.5 Pro 文本转语音模型，提供强大且低延迟的语音生成能力，输出更自然、提示词更易控制。",
  "Our 2.5 Flash text-to-speech audio model optimized for price-performant, low-latency, controllable speech generation.": "2.5 Flash 文本转语音模型，兼具高性价比、低延迟与可控的语音生成能力。",
  "Generate and edit up to 15 seconds of video with native audio from text, images and video, with stronger character and subject consistency.": "基于文本、图片和视频生成或编辑最长 15 秒带原生音频的视频，并具备更强的人物与主体一致性。",
  "A Mixture-of-Experts model that activates only 4B parameters per inference, delivering high-performance reasoning with a fraction of the memory cost — ideal for cost-efficient, high-throughput server deployments.": "混合专家（MoE）模型，每次推理仅激活 4B 参数，以极低显存开销实现高性能推理，适合高性价比、高吞吐的服务端部署。",
  "Google DeepMind's flagship open-weight dense model, purpose-built for maximum quality in data center environments with a 256K context window and advanced long-context architecture.": "Google DeepMind 旗舰级开源权重稠密模型，专为数据中心极致质量打造，配备 256K 上下文窗口与先进的长上下文架构。",
  "Output": "输出",
  "Image/video": "图片/视频",
  "Text, image input · Text output": "文本、图片输入 · 文本输出",
  "Text, Image, Video": "文本、图片、视频",
  "Image (*Output per image)": "图片（*按每张图片输出计费）",
  "Song generation (*Output per song)": "歌曲生成（*按每首歌曲输出计费）",

  // === 获取代码 / 对比模式 / 更多操作菜单 ===
  "View All Libraries": "查看所有库",
  "Open in Colab": "在 Colab 中打开",
  "API Docs": "API 文档",
  "Show run settings": "显示运行设置",
  "Close chat": "关闭对话",
  "Close?": "确定关闭？",
  "Closing the chat will lose the data. Do you want to continue?": "关闭此对话将丢失当前数据，确定继续吗？",
  "Copy as Markdown": "复制为 Markdown",

  // === 结构化输出、函数声明与安全设置弹窗 ===
  "Enter an OpenAPI schema object to constrain the model output. See the API documentation for examples.": "输入 OpenAPI Schema 对象以约束模型输出格式。示例请参阅 API 文档。",
  "Code Editor": "代码编辑器",
  "Visual Editor": "可视化编辑器",
  "Add property": "添加属性",
  "Function declarations": "函数声明",
  "Enter a list of function declarations for the model to call upon. See the API documentation for examples.": "输入可供模型调用的函数声明列表。示例请参阅 API 文档。",
  "Add function declaration": "添加函数声明",
  "Close Run Safety Settings": "关闭运行安全设置",
  "Adjust how likely you are to see responses that could be harmful. Content is blocked based on the probability that it is harmful. This only applies to text outputs.": "调整看到潜在有害回复的可能性。系统会根据内容有害的概率进行拦截（仅适用于文本输出）。",
  "You are responsible for ensuring that safety settings for your intended use case comply with the Terms and Use Policy. Learn more.": "你有责任确保所选安全设置符合目标使用场景的服务条款与使用政策。了解详情。",

  // === 多模态与模式下拉选项 / 模板 ===
  "Extra High": "极高",
  "Minimal": "极低",
  "Video duration in seconds": "视频时长（秒）",
  "Video Resolution": "视频分辨率",
  "Video Frame Rate": "视频帧率",
  "Video Task": "视频任务",
  "Text to Video": "文生视频",
  "Image to Video": "图生视频",
  "Reference to Video": "参考生视频",
  "Edit Video": "视频编辑",
  "Extend Video": "视频延展",
  "Upgrade": "升级",
  "Ramen bar diorama, first to last frame": "拉面馆微缩景观（首尾帧过渡）",
  "Four-character conservatory scene": "温室四人对话场景",
  "Hive science explainer with live callouts": "蜂巢科普解说（含动态标注）",
  "Call Live": "实时通话",
  "Just start talking": "开口即可对话",
  "Share my screen": "共享屏幕",
  "A tab, window, or app": "浏览器标签页、窗口或应用",
  "Stream webcam": "开启摄像头",
  "Point it at anything": "对准任意物体即可识别",

  // === 语音库（Voice library）筛选选项 ===
  "Language": "语言",
  "All languages": "全部语言",
  "English (US)": "英语（美国）",
  "French": "法语",
  "German": "德语",
  "Italian": "意大利语",
  "Korean": "韩语",
  "Spanish": "西班牙语",
  "Japanese": "日语",
  "Hindi": "印地语",
  "Portuguese": "葡萄牙语",
  "Chinese": "中文",
  "Gender": "音色性别",
  "All genders": "全部性别",
  "Masculine": "男声",
  "Feminine": "女声",
  "Neutral": "中性",
  "Pitch": "音调",
  "All pitches": "全部音调",
  "Style": "风格",
  "All styles": "全部风格",
  "Approachable": "亲切",
  "Articulate": "吐字清晰",
  "Authoritative": "权威",
  "Calm": "沉稳",
  "Casual": "随性",
  "Clear": "清晰",
  "Confident": "自信",
  "Crisp": "利落",
  "Direct": "直率",
  "Empathetic": "共情",
  "Energetic": "充满活力",
  "Even": "平稳",
  "Firm": "坚定",
  "Friendly": "友好",
  "Gravelly": "沙哑磁性",
  "Informative": "信息丰富",
  "Intimate": "亲密",
  "Resonant": "浑厚共鸣",
  "Smooth": "顺滑",
  "Soft": "柔和",
  "Soothing": "舒缓",
  "Upbeat": "轻快",
  "Warm": "温暖",
  "Witty": "机智风趣",
  "Use case": "适用场景",
  "All use cases": "全部场景",
  "Tutor": "导师辅导",
  "Commercial Voiceover": "商业配音",
  "Instructional": "教学讲解",
  "Podcast": "播客",
  "Storyteller": "故事讲述",
  "Digital Assistant": "数字助手",
  "Call Center": "呼叫中心",
  "Concierge": "礼宾接待",
  "Tech Support": "技术支持",
  "Professional": "专业商务",

  // === Decisions 模式 ===
  "Our fastest, most capable model for the Decisions API. Full native multimodality, zero output tokens.": "我们速度最快、能力最强的 Decisions API 专用模型。支持原生全模态输入，零输出 Token 消耗。",
  "Parking Bench Table Top Puzzle": "长椅桌面推理谜题",
  "Find the Zoo Keeper": "找出动物园管理员",

  // === Showcase 应用库、我的应用、速率限制与日志筛选 ===
  "Built with AI Studio": "基于 AI Studio 构建",
  "Apps, websites, games, and demos built with AI Studio Build and Gemini. Try one live, see how it works, and remix it as your own.": "使用 AI Studio Build 与 Gemini 构建的应用、网站、游戏和演示。可在线体验、查看实现原理，或二次创作为你的作品。",
  "3D worlds": "3D 世界",
  "Games & puzzles": "游戏与解谜",
  "Photo editors": "图片编辑",
  "Product & brand design": "产品与品牌设计",
  "Video & motion": "视频与动效",
  "Music studios": "音乐创作",
  "Voice & speech": "语音与对话",
  "Maps & travel": "地图与出行",
  "AI assistants": "AI 助手",
  "Learning & study": "学习与教育",
  "Build a habit tracker with streaks and daily reminders": "构建一个带打卡连胜和每日提醒的习惯追踪应用",
  "Items per page": "每页项数",
  "View in charts": "在图表中查看",
  "Usage data may take up to 15 minutes to update.": "用量数据最多可能需要 15 分钟更新。",
  "None (unassigned)": "无（未分配）",
  "Individually contributed logs": "单条提交的日志",
  "Date range": "日期范围",
  "Status": "状态",
  "Google Tools": "Google 工具",
  "Custom Tools": "自定义工具",
  "Rating": "评分",
  "System Instruction": "系统指令",
  "Choose visible columns": "选择显示列",

  // === 被内联链接拆分段落的独立兜底片段 ===
  "Usage data may take up to 15 minutes to update. Usage information displayed is for the API and does not reflect AI Studio usage, which is offered free of charge (when no API key is selected). For latency/traffic data & method filtering please visit the": "用量数据最多可能需要 15 分钟更新。此处显示的是 API 用量，不包含 AI Studio 界面使用量（未选择 API 密钥时免费）。如需查看延迟/流量数据及按方法筛选，请访问 ",
  "OpenAPI schema object": "OpenAPI Schema 对象",
  "API documentation": "API 文档",
  "Use Policy": "使用政策",
  "Unpaid Services": "免费层级服务",
  "stateful features": "有状态功能",
  "Do not include personal, sensitive, or confidential information. Do not share a dataset with Google if your API client is available to end users in EEA, Switzerland, or the UK": "请勿包含个人、敏感或机密信息。如果你的 API 客户端面向欧洲经济区（EEA）、瑞士或英国的终端用户提供服务，请勿与 Google 共享数据集。",

  // === 用户设置（Playground 与 Build 子页签补充） ===
  "Chat layout": "对话布局",
  "Bubbles": "气泡模式",
  "Classic": "经典模式",
  "Default language": "默认语言",
  "Selected first when opening code snippets": "打开代码片段时默认选中",
  "Include chat history": "包含对话历史",
  "Add earlier turns to generated snippets": "将此前的对话轮次一并加入生成的代码中",
  "Combine multi-character operators like =>": "合并多字符运算符（如 =>）",
  "Code folding": "代码折叠",
  "Collapse and expand code blocks": "折叠与展开代码块",
  "Sticky scroll": "粘性滚动",
  "Keep enclosing blocks pinned while scrolling": "滚动时在顶部固定显示当前外层代码块",
  "Indentation guides": "缩进参考线",

  // === 可视化编辑器（Visual Editor）与插入菜单变体 ===
  "Property": "属性",
  "Add parameters": "添加参数",
  "Remove parameters": "移除参数",
  "My Drive": "我的云端硬盘",
  "Upload File": "上传文件",

  // === Decisions / Live / 语音库 / 语音合成（/generate-speech） ===
  "Doorstep Parcels QA": "门口包裹质检",
  "Speed Sketch": "快速草图识别",
  "Start talking live": "开始实时对话",
  "Stream my webcam": "开启摄像头画面",
  "The Hot Seat": "快问快答挑战",
  "Cold Read": "即兴台词试读",
  "Co-working Partner": "协作办公搭档",
  "Talk naturally in real time over voice, camera, or screen share. Interrupt anytime.": "通过语音、摄像头或屏幕共享进行自然的实时对话，随时可以打断。",
  "VOICE": "音色",
  "Current voice": "当前音色",
  "Low pitch": "低音调",
  "Medium pitch": "中音调",
  "High pitch": "高音调",
  "Quiet and intimate.": "安静亲切。",
  "Turn text into natural-sounding speech": "将文本转换为自然流畅的语音",
  "Explore Text to speech": "探索文本转语音",
  "Create new dialog": "创建新对话剧本",
  "The Everyday Assistant": "日常全能助手",
  "A helpful and professional personal assistant.": "乐于助人且专业的私人助手。",
  "The Guarded NPC": "警惕的游戏 NPC",
  "Creates multi-character dialogue in a fantasy setting.": "创作奇幻背景下的多角色对话。",
  "The Energetic Co-Host": "活力播客搭档",
  "Podcast style conversation.": "播客风格的轻松对谈。",
  "The Master Storyteller": "故事讲述大师",
  "Crafts storytelling narration.": "演绎引人入胜的故事旁白。",
  "The Ad Voiceover": "商业广告配音",
  "A smooth, premium commercial voice.": "顺滑且富有质感的商业广告声线。",
  "The Training Guide": "企业培训讲师",
  "A clear and authoritative corporate trainer.": "吐字清晰、专业权威的企业培训师。",
  "The Game Show Host": "综艺节目主持",
  "A vibrant and theatrical host.": "充满活力与戏剧张力的节目主持人。",
  "The Patient Teacher": "耐心的语言教师",
  "A patient and encouraging language teacher.": "耐心细致、善于鼓励的语言老师。",
  "The Grizzled Detective": "沧桑硬汉侦探",
  "The Mad Scientist": "疯狂科学家",
  "Explore thousands of voices": "探索数千种音色",
  "Create new voice": "创建新音色",
  "Model settings": "模型设置",

  // === Build 应用详情、产物、导出、调试面板与分享密钥 ===
  "Brand studio website": "品牌工作室官网",
  "Art director portfolio": "艺术总监作品集",
  "Ecommerce storefront": "电商精品店面",
  "Electric car showcase": "电动汽车展示站",
  "Boutique hotel website": "精品酒店官网",
  "Editorial fashion store": "时尚买手店",
  "Graphic designer portfolio": "平面设计师作品集",
  "Photographer Portfolio": "摄影师作品集",
  "Developer / Software Engineer Portfolio": "开发者 / 软件工程师作品集",
  "Pages": "页面",
  "Features": "功能特性",
  "Built with": "技术栈",
  "Setup": "环境配置",
  "Nothing to connect. Runs in the browser.": "无需额外连接，直接在浏览器中运行。",
  "Remix ideas": "二次创作灵感",
  "Rebrand for my agency": "改编为我的工作室品牌",
  "Add a pricing estimator": "添加报价估算器",
  "Add an AI brand brief helper": "添加 AI 品牌简报助手",
  "Build a website with vibe coding": "使用 Vibe 编码构建网站",
  "Brand & Creative Agency Template": "品牌与创意机构模板",
  "Plan": "规划模式",
  "Max": "最大模式",
  "Make changes right away": "直接执行代码修改",
  "No artifacts to show": "暂无可显示的产物",
  "When Gemini makes an implementation plan, it will show up here. Try asking for a plan in your next prompt.": "当 Gemini 生成实现方案时，会显示在这里。试试在下一条提示词中让它先制定计划。",
  "Download as .zip file": "下载为 .zip 压缩包",
  "Standard project archive": "标准项目归档文件",
  "Show in editor": "在编辑器中显示",
  "Copy path": "复制路径",
  "Download": "下载",
  "Types:": "类型：",
  "Log": "日志",
  "Sources:": "来源：",
  "Dismiss all": "全部清除",
  "Render Start": "渲染开始",
  "Render End": "渲染结束",
  "Secrets": "密钥（Secrets）",
  "Share the app": "分享应用",
  "Default to fullscreen": "默认全屏打开",
  "Copy link": "复制链接",
  "Value": "值",
  "AI Studio Free Tier": "AI Studio 免费层级",
  "Select key": "选择密钥",

  // === 日志管理（/logs）子筛选菜单、日志存储设置与创建数据集 ===
  "Show columns": "显示列",
  "Created": "创建时间",
  "Human Eval": "人工评估",
  "All time": "全部时间",
  "Last hour": "最近 1 小时",
  "Success": "成功",
  "Fail": "失败",
  "Search grounding": "Google 搜索联网",
  "Computer use": "计算机操作（Computer Use）",
  "MCP servers": "MCP 服务器",
  "File search": "文件搜索",
  "Google maps": "Google 地图",
  "No tools found": "未找到工具",
  "Good": "好评",
  "Bad": "差评",
  "Has SI": "含系统指令",
  "No SI": "无系统指令",
  "Clear all filters": "清除所有筛选条件",
  "Gemini API log settings": "Gemini API 日志设置",
  "Storage": "日志存储",
  "API request storage enables observability (logs) and server-side state management.": "开启 API 请求存储即可使用可观测性（日志）与服务端状态管理功能。",
  "Retention": "保留期限",
  "The oldest logs are automatically deleted on a rolling basis according to the selected retention timeframe below, or sooner if the storage limit is reached.": "系统会按下方所选保留期限滚动自动删除最早的日志；若达到存储上限则会提前清理。",
  "Delete project logs": "删除项目日志",
  "Name your dataset": "为数据集命名",
  "Share dataset with Google": "与 Google 共享数据集",
  "Create a dataset": "创建数据集",

  // === 全站悬浮提示（mattooltip）与新增占位符（placeholder） ===
  "Adjust harmful response settings": "调整有害内容拦截设置",
  "Truncate response including and after string": "遇到指定字符串时截断后续输出",
  "Maximum number of tokens in response": "单次回复允许的最大 Token 数",
  "Output format that the model should generate": "模型应生成的输出格式",
  "Background transparency mode for generated images": "生成图片的背景透明模式",
  "Resolution of the generated images": "生成图片的分辨率",
  "Task for video generation": "视频生成任务类型",
  "Insert images、videos、audio或files": "插入图片、视频、音频或文件",
  "Insert images、videos或files": "插入图片、视频或文件",
  "Select the audio source for the speech-to-text feature": "选择语音转文本功能的音频输入源",
  "Type of the property": "属性的数据类型",
  "Delete property": "删除属性",
  "Name of the function": "函数名称",
  "Description of the function": "函数功能描述",
  "Delete function declaration": "删除函数声明",
  "Copy link to app": "复制应用链接",
  "Peak requests per minute": "每分钟峰值请求数（RPM）",
  "Peak input tokens per minute": "每分钟峰值输入 Token 数（TPM）",
  "Peak requests per day": "每日峰值请求数（RPD）",
  "View and manage settings": "查看与管理设置",
  "Choose columns to show or hide.": "选择要显示或隐藏的表格列。",
  "Create a meal planner that generates weekly grocery lists": "创建一个可自动生成每周采购清单的膳食规划应用",
  "Secret name": "密钥名称",
  "Briefly describe your dataset.": "简要描述你的数据集。",

  // === 对话进行态 UI 控件、Toast 提示与常见配额报错 ===
  "Thoughts": "思考过程",
  "Thinking": "思考过程",
  "Thinking...": "思考中...",
  "Expand to view model thoughts": "展开查看模型思考过程",
  "Collapse thoughts": "收起思考过程",
  "Rerun": "重新运行",
  "Rerun this turn": "重新运行此轮",
  "Branch from here": "从此处创建分支",
  "Good response": "回答得好",
  "Bad response": "回答不好",
  "Add a turn": "添加对话轮次",
  "Counting tokens...": "正在计算 Token...",
  "Copied to clipboard": "已复制到剪贴板",
  "Link copied to clipboard": "链接已复制到剪贴板",
  "Prompt saved": "提示词已保存",
  "Saved to Drive": "已保存到云端硬盘",
  "Moved to trash": "已移入回收站",
  "Resource has been exhausted (e.g. check quota).": "资源配额已耗尽（请检查配额限制）。",
  "Quota exceeded": "超出配额限制",
  "Rate limit exceeded": "超出速率限制",
  "API key not valid. Please pass a valid API key.": "API 密钥无效，请提供有效的 API 密钥。",
  "Blocked by safety settings": "已被安全设置拦截",
  "Content blocked": "内容已被拦截"
};

// ==================== 2. 前缀规则 ====================
// 处理动态拼接文本，例如 "Release date: 9月 2, 2026"
const prefixRules = [
  ["Search (", "搜索 ("],
  ["Release date: ", "发布日期："],
  ["Knowledge cut off: ", "知识截止日期："],
  ["All context lengths", "所有上下文长度"],
  ["Session: ", "会话："]
];

// 相对时间与日期片段格式化 helper
function formatTimeExpr(expr) {
  const s = expr.trim();
  const lower = s.toLowerCase();
  if (lower === "just now") return "刚刚";
  if (lower === "yesterday") return "昨天";
  if (lower === "a minute ago") return "1 分钟前";
  if (lower === "an hour ago") return "1 小时前";
  const rel = [
    [/^(\d+)\s+seconds?\s+ago$/i, (m) => `${m[1]} 秒前`],
    [/^(\d+)\s+minutes?\s+ago$/i, (m) => `${m[1]} 分钟前`],
    [/^(\d+)\s+hours?\s+ago$/i, (m) => `${m[1]} 小时前`],
    [/^(\d+)\s+days?\s+ago$/i, (m) => `${m[1]} 天前`],
    [/^(\d+)\s+weeks?\s+ago$/i, (m) => `${m[1]} 周前`],
    [/^(\d+)\s+months?\s+ago$/i, (m) => `${m[1]} 个月前`],
    [/^(\d+)\s+years?\s+ago$/i, (m) => `${m[1]} 年前`]
  ];
  for (const [re, fn] of rel) {
    const m = s.match(re);
    if (m) return fn(m);
  }
  if (/^(\d{4}年.+|[A-Z][a-z]{2,8}\s+\d{1,2},\s+\d{4}|\d{4}-\d{2}-\d{2})$/.test(s)) {
    return s;
  }
  return null;
}

// ==================== 3. 正则规则 ====================
// 处理相对时间、分页、动态日期、模型版本、带变量弹窗与状态提示文案（锚定匹配，避免误伤对话内容）
const regexRules = [
  [/^(\d+)\s+seconds?\s+ago$/, (m) => `${m[1]} 秒前`],
  [/^(\d+)\s+minutes?\s+ago$/, (m) => `${m[1]} 分钟前`],
  [/^(\d+)\s+hours?\s+ago$/, (m) => `${m[1]} 小时前`],
  [/^(\d+)\s+days?\s+ago$/, (m) => `${m[1]} 天前`],
  [/^(\d+)\s+weeks?\s+ago$/, (m) => `${m[1]} 周前`],
  [/^(\d+)\s+months?\s+ago$/, (m) => `${m[1]} 个月前`],
  [/^(\d+)\s+years?\s+ago$/, (m) => `${m[1]} 年前`],
  [/^(Updated|Edited|Modified|Created|Saved|Last used)\s+(.{2,40})$/, (m) => {
    const verbMap = {
      Updated: "更新于",
      Edited: "编辑于",
      Modified: "修改于",
      Created: "创建于",
      Saved: "保存于",
      "Last used": "上次使用于"
    };
    const formatted = formatTimeExpr(m[2]);
    return formatted ? `${verbMap[m[1]]} ${formatted}` : null;
  }],
  [/^([\d,]+)\s*[–-]\s*([\d,]+)\s+of\s+([\d,]+)$/, (m) => `第 ${m[1]}–${m[2]} 项，共 ${m[3]} 项`],
  [/^Page\s+(\d+)\s+of\s+(\d+)$/i, (m) => `第 ${m[1]} / ${m[2]} 页`],
  [/^Page\s+(\d+)$/, (m) => `第 ${m[1]} 页`],
  [/^([\d,]+(?:\.\d+)?[KMB]?)\s+tokens?$/i, (m) => `${m[1]} Token`],
  [/^([\d,]+(?:\.\d+)?[KMB]?)\s*\/\s*([\d,]+(?:\.\d+)?[KMB]?)\s+tokens?$/i, (m) => `${m[1]} / ${m[2]} Token`],
  [/^([<>]=?\s*[\d,.]+[KMB]?)\s+tokens?$/i, (m) => `${m[1]} Token`],
  [/^([\d,]+)\s+logs?\s+selected$/, (m) => `已选择 ${m[1]} 条日志`],
  [/^([\d,]+)\s+items?\s+selected$/i, (m) => `已选择 ${m[1]} 项`],
  [/^View all\s+(\d+)$/i, (m) => `查看全部 ${m[1]} 项`],
  [/^Search\s+([\d,]+\+?)\s+voices$/i, (m) => `搜索 ${m[1]} 种音色`],
  [/^(\d+)\s+days?\s*\(Default\)$/i, (m) => `${m[1]} 天（默认）`],
  [/^(\d+)\s+days?$/i, (m) => `${m[1]} 天`],
  [/^(\d+)\s+hours?$/i, (m) => `${m[1]} 小时`],
  [/^Remove filter\s+(.{1,50})$/, (m) => `移除筛选条件：${dictMap.get(m[1]) || m[1]}`],
  [/^Frame rate of the generated video is currently limited to\s+(\S+)\s+on\s+(.{2,50})$/, (m) => `当前 ${m[2]} 生成视频的帧率限制为 ${m[1]}`],
  [/^Thought for\s+([\d.]+)\s*(?:s|sec|secs|second|seconds)$/i, (m) => `已思考 ${m[1]} 秒`],
  [/^Speaker\s+(\d+)$/i, (m) => `说话人 ${m[1]}`],
  [/^Delete\s+["“](.+?)["”]\?$/, (m) => `确定要删除“${m[1]}”吗？`],
  [/^Remove\s+["“](.+?)["”]\?$/, (m) => `确定要移除“${m[1]}”吗？`],
  [/^Rename\s+["“](.+?)["”]\??$/, (m) => `重命名“${m[1]}”`],
  [/^Copy of\s+(.{1,80})$/, (m) => `${m[1]} 的副本`],
  [/^Points to\s+((?=[a-z0-9._-]*[-0-9])[a-z0-9][a-z0-9._-]+)$/, (m) => `指向 ${m[1]}`],
  [/^Go to step\s+(\d+)$/, (m) => `前往步骤 ${m[1]}`],
  [/^Build with\s+(Gemini[\w.\-\s]{0,30})$/, (m) => `使用 ${m[1]} 构建`],
  [/^Try\s+(Gemini[\w.\-\s]{0,30})\s+today$/, (m) => `立即体验 ${m[1]}`],
  [/^Talk with\s+(Gemini[\w.\-\s]{0,30})$/, (m) => `与 ${m[1]} 对话`],
  [/^Unlock\s+((?:Gemini|Nano Banana|Lyria|Genie|Veo)[\w.\-\s]{0,35})$/, (m) => `解锁 ${m[1]}`],
  [/^((?:Gemini|Nano Banana|Lyria|Genie|Veo)[\w.\-\s]{0,35})\s+is only available with a Google AI plan, or pay per request with an API key\.\s*Upgrade for expanded model access, higher limits, advanced features, and more\.$/, (m) => `${m[1]} 仅限 Google AI 订阅计划使用，或关联 API 密钥按请求付费使用。升级即可解锁更多模型、更高配额及高级功能。`],
  [/^Session:\s*\$([\d.]+)\/min audio,\s*\$([\d.]+)\/min audio \+ video\.\s*Thinking:\s*\$([\d.]+) input\s*\/\s*\$([\d.]+) output per 1M tokens\.$/, (m) => `会话：音频 $${m[1]}/分钟，音视频 $${m[2]}/分钟。思考：每 100 万 Token 输入 $${m[3]} / 输出 $${m[4]}。`],
  [/^Route, score, and verify with\s+(.{2,40})$/, (m) => `使用 ${m[1]} 进行路由、评分与验证`],
  [/^See more actions for\s+(.{1,60})$/, (m) => `查看 ${m[1]} 的更多操作`],
  [/^through\s+([A-Z][a-z]+\s+\d{1,2},\s+\d{4})$/, (m) => `截至 ${m[1]}`],
  [/^Up to\s+([\d,]+)\.\s*Responses beyond\s+([\d,]+)\s+tokens continue automatically in multiple parts, so they take longer\.$/, (m) => `最高支持 ${m[1]}。超过 ${m[2]} Token 的回复会自动分多段继续输出，因此耗时更长。`],
  [/^This model is deprecated and will be shut down on\s+([^;]+);\s*please switch to\s+(.+)$/, (m) => `此模型已弃用，将于 ${m[1]} 停用；请切换至 ${m[2]}`],
  [/^This model uses\s+(.+?)\s+pricing\.\s*Developers may see both items on their bill\.$/, (m) => `此模型采用 ${m[1]} 的计费标准。开发者可能会在账单中同时看到这两项费用。`],
  [/^(Gemini\s+[\w.\-\s]{1,30})\s+is\s+here$/, (m) => `${m[1]} 闪亮登场`],
  [/^Upload & understand images with (.{2,40})$/, (m) => `使用 ${m[1]} 上传并理解图片`],
  [/^Lightning-fast responses with (.{2,40})$/, (m) => `使用 ${m[1]} 获得闪电般的快速响应`],
  [/^Summarize & extract info from video with (.{2,40})$/, (m) => `使用 ${m[1]} 汇总和提取视频信息`],
  [/^Audio transcription with (.{2,40})$/, (m) => `使用 ${m[1]} 转录音频`],
  [/^Extended reasoning for complex queries with (.{2,40})$/, (m) => `使用 ${m[1]} 对复杂查询进行深度推理`]
];

// ==================== 4. token 兜底替换 ====================
// 整句匹配失败后，替换句中个别英文 token（无变化则返回 null）
const tokenRules = [
  [/^([<>]=?\s*[\d,.]+[KMB]?)\s+tokens\b/i, "$1 Token"],
  [/\bInput:\s*\$/g, "输入：$"],
  [/\bOutput:\s*\$/g, "输出：$"],
  [/\bper 1M tokens\b/g, "每 100 万 Token"],
  [/\$(\d+(?:\.\d+)?)\/req\b/g, "$$$1/次请求"],
  [/\s+through\s+([A-Z][a-z]+\s+\d{1,2},\s+\d{4})\b/g, "（截至 $1）"],
  [/\(\*Output per image\)/g, "（*按每张图片输出计费）"],
  [/\(\*Output per song\)/g, "（*按每首歌曲输出计费）"]
];

// ==================== 翻译核心（无 DOM 依赖，可在 Node.js 中单测） ====================

const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
const ASCII_LETTER_RE = /[A-Za-z]/;
const APOSTROPHE_RE = /[\u2018\u2019]/g;

function containsChinese(s) {
  return CJK_RE.test(s);
}

function normalizeKey(s) {
  // 撇号归一化 + 连续空白（含换行）归一化为单个空格，
  // 使 "Submit: Ctrl + Enter\nNewline: Enter" 这类带换行的文本能命中词典（词典 key 用空格分隔）
  return s.replace(APOSTROPHE_RE, "'").replace(/\s+/g, " ");
}

// 归一化撇号后的词典（弯撇号 ’ 与直撇号 ' 互通），自动过滤恒等映射防止死循环
const dictMap = new Map();
for (const [k, v] of Object.entries(dictionary)) {
  const nk = normalizeKey(k);
  if (nk === normalizeKey(v)) continue;
  dictMap.set(nk, v);
}

function translateExact(text) {
  return dictMap.get(normalizeKey(text)) || null;
}

function applyTokens(text) {
  let out = text;
  for (const [re, rep] of tokenRules) {
    out = out.replace(re, rep);
  }
  return out === text ? null : out;
}

function translateCoreRules(segment) {
  const exact = dictMap.get(segment);
  if (exact !== undefined && exact !== segment) {
    return exact;
  }

  // 前缀规则（短文本限定）
  if (segment.length <= 80) {
    for (const [prefix, translation] of prefixRules) {
      if (segment.startsWith(prefix)) {
        const rest = segment.slice(prefix.length);
        const result = translation + (applyTokens(rest) || rest);
        return result !== segment ? result : null;
      }
    }
  }
  // 锚定正则规则（支持稍长的模型弃用/分段输出/订阅引导提示）
  if (segment.length <= 220) {
    for (const [re, fn] of regexRules) {
      const m = segment.match(re);
      if (m) {
        const result = fn(m);
        if (result !== null && result !== segment) return result;
      }
    }
  }

  return null;
}

function translateSingleSegment(segment) {
  const core = translateCoreRules(segment);
  return core !== null ? core : applyTokens(segment);
}

// 综合翻译入口：返回译文，无法翻译或结果无变化时返回 null
function translateText(text) {
  if (typeof text !== "string" || !text) return null;
  const normalized = normalizeKey(text);

  const core = translateCoreRules(normalized);
  if (core !== null && core !== text && core !== normalized) {
    return core;
  }

  // 复合价格/音色特征/元数据行（如 "Text, image and video • Input: $0.25 / Output: $1.50"
  // 或 "Quiet and intimate. · Low pitch"）必须在整句 token 兜底之前逐段组合翻译
  if (normalized.length <= 160) {
    for (const sep of [" • ", " · "]) {
      if (!normalized.includes(sep)) continue;
      const parts = normalized.split(sep);
      let changed = false;
      const translatedParts = parts.map((part) => {
        const res = translateSingleSegment(part);
        if (res !== null && res !== part) {
          changed = true;
          return res;
        }
        return part;
      });
      if (changed) {
        const joined = translatedParts.join(sep);
        return joined !== text && joined !== normalized ? joined : null;
      }
    }
  }

  // token 兜底
  const tok = applyTokens(normalized);
  return tok !== null && tok !== text && tok !== normalized ? tok : null;
}

// ==================== DOM 引擎（浏览器专用，可通过依赖注入在 Node.js 中测试） ====================

// 仅翻译 placeholder。
// title / aria-label / data-tooltip 必须禁用：AI Studio 的 tooltip 系统在鼠标悬停时会
// 动态读写这些属性，一旦被改写就会与其形成反馈循环，导致靠近图标按钮（如“用户设置”）时
// 页面卡死。经验证这与是否监听属性变化无关——只要改写这些属性就会触发，故彻底不翻译。
const TRANSLATABLE_ATTRS = ["placeholder"];
const ATTR_SELECTOR = TRANSLATABLE_ATTRS.map((a) => `[${a}]`).join(",");
// 流式回复/长文本会随每次 characterData 变更被反复全量处理，导致 O(n²) 卡顿；
// 超过此长度的文本视为内容（而非 UI 标签），跳过翻译。
const MAX_TEXT_LEN = 360;

// 子树跳过标签：脚本、样式、代码、图标组件与文件树等，其文本与后代属性都不翻译
const SKIP_CONTAINER_TAGS = new Set([
  "SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "KBD", "SAMP", "SVG", "MAT-ICON", "MAT-TREE"
]);
// 仅跳过文本内容（不跳过自身 placeholder 属性）的标签
const SKIP_TEXT_TAGS = new Set(["INPUT", "TEXTAREA"]);
// 代码编辑器、对话/Markdown 内容、用户数据单元格（仅限 td，绝不跳过 th 表头）、模型 ID 与附件文件名等严禁翻译容器
const SKIP_CONTAINER_SELECTOR = [
  ".monaco-editor",
  ".cm-editor",
  ".CodeMirror",
  "ms-text-editor",
  "ms-cmark-node",
  "ms-code-block",
  "ms-text-chunk",
  "ms-thought-chunk",
  "td.name-cell",
  "td.mat-column-name",
  "td.cdk-column-Key",
  "td.mat-column-Key",
  "td.cdk-column-Project",
  "td.mat-column-Project",
  "td.cdk-column-Input",
  "td.mat-column-Input",
  "td.cdk-column-Output",
  "td.mat-column-Output",
  "td.cdk-column-Datasets",
  "td.mat-column-Datasets",
  "td.cdk-column-System-Instruction",
  "td.mat-column-System-Instruction",
  "a[href^=\"/logs/\"]",
  "button[aria-label^=\"Google 账号\"]",
  "button[aria-label^=\"Google Account\"]",
  "ms-media-chip",
  "ms-file-chip",
  ".file-name",
  ".filename",
  ".attachment-name",
  ".property-name",
  ".function-name",
  ".voice-name",
  "span.model-subtitle",
  "[data-test-id=\"model-name\"]"
].join(", ");
const ANY_SKIP_CLASSES = [
  "monaco-editor",
  "cm-editor",
  "CodeMirror",
  "model-subtitle",
  "file-name",
  "filename",
  "attachment-name",
  "property-name",
  "function-name",
  "voice-name"
];
const TD_ONLY_SKIP_CLASSES = [
  "name-cell",
  "mat-column-name",
  "cdk-column-Key",
  "mat-column-Key",
  "cdk-column-Project",
  "mat-column-Project",
  "cdk-column-Input",
  "mat-column-Input",
  "cdk-column-Output",
  "mat-column-Output",
  "cdk-column-Datasets",
  "mat-column-Datasets",
  "cdk-column-System-Instruction",
  "mat-column-System-Instruction"
];
const SKIP_CONTAINER_TAG_NAMES = new Set([
  "MS-TEXT-EDITOR",
  "MS-CMARK-NODE",
  "MS-CODE-BLOCK",
  "MS-TEXT-CHUNK",
  "MS-THOUGHT-CHUNK",
  "MS-MEDIA-CHIP",
  "MS-FILE-CHIP"
]);

// 被内联 <a> / <code> / <strong> / <span> 拆分的复合 UI 段落规则：
// 仅原地更新各槽位的 TEXT_NODE.nodeValue（null 表示保留如 <CODE> 的原节点不动），
// 绝不使用 innerHTML，100% 保留超链接点击事件、Angular 绑定与开关无损恢复能力。
const COMPOUND_ELEMENT_RULES = new Map([
  // 1. Structured outputs -> Edit JSON schema 顶部说明（2 个 <a>）
  [
    "Enter an | <A:OpenAPI schema object> | to constrain the model output. See the | <A:API documentation> | for examples.",
    ["输入 ", "OpenAPI Schema 对象", " 以约束模型输出格式。示例请参阅 ", "API 文档", "。"]
  ],
  // 2. Function calling -> Edit function declarations 顶部说明（1 个 <a>）
  [
    "Enter a list of function declarations for the model to call upon. See the | <A:API documentation> | for examples.",
    ["输入可供模型调用的函数声明列表。示例请参阅 ", "API 文档", "。"]
  ],
  // 3. Safety settings 弹窗底部服务条款与使用政策合规提示（3 个 <a>，兼容有无句号节点）
  [
    "You are responsible for ensuring that safety settings for your intended use case comply with the | <A:Terms> | and | <A:Use Policy> | <A:Learn more>",
    ["你有责任确保所选安全设置符合目标使用场景的", "服务条款", "与", "使用政策", " · 了解详情"]
  ],
  [
    "You are responsible for ensuring that safety settings for your intended use case comply with the | <A:Terms> | and | <A:Use Policy> | . | <A:Learn more>",
    ["你有责任确保所选安全设置符合目标使用场景的", "服务条款", "与", "使用政策", "。", "了解详情"]
  ],
  // 4. /usage 用量页底部 Cloud Console 说明（兼容有无尾部句号节点）
  [
    "Usage data may take up to 15 minutes to update. Usage information displayed is for the API and does not reflect AI Studio usage, which is offered free of charge (when no API key is selected). For latency/traffic data & method filtering please visit the | <A:Cloud Console>",
    ["用量数据最多可能需要 15 分钟更新。此处显示的是 API 用量，不包含 AI Studio 界面使用量（未选择 API 密钥时免费）。如需查看延迟/流量数据及按方法筛选，请访问 ", "Cloud Console"]
  ],
  [
    "Usage data may take up to 15 minutes to update. Usage information displayed is for the API and does not reflect AI Studio usage, which is offered free of charge (when no API key is selected). For latency/traffic data & method filtering please visit the | <A:Cloud Console> | .",
    ["用量数据最多可能需要 15 分钟更新。此处显示的是 API 用量，不包含 AI Studio 界面使用量（未选择 API 密钥时免费）。如需查看延迟/流量数据及按方法筛选，请访问 ", "Cloud Console", "。"]
  ],
  // 5. /logs 创建数据集弹窗隐私与免费服务条款声明（<a> + <strong>）
  [
    "When you share a dataset with Google, your logs in that dataset, including requests and responses, will be processed in accordance with our | <A:Terms> | for \" | <A:Unpaid Services> | \" meaning the dataset may be used to develop and improve Google products, services, and machine learning technologies, including improving and training our models. | <STRONG:Do not include personal, sensitive, or confidential information. Do not share a dataset with Google if your API client is available to end users in EEA, Switzerland, or the UK> | <A:Learn more>",
    ["与 Google 共享数据集时，该数据集中的日志（含请求与响应）将依据我们的", "服务条款", "中关于“", "免费层级服务", "”的规定进行处理，即该数据集可能用于开发和改进 Google 产品、服务及机器学习技术（包括改进和训练模型）。", "请勿包含个人、敏感或机密信息。如果你的 API 客户端面向欧洲经济区（EEA）、瑞士或英国的终端用户提供服务，请勿与 Google 共享数据集。", "了解详情"]
  ],
  [
    "When you share a dataset with Google, your logs in that dataset, including requests and responses, will be processed in accordance with our | <A:Terms> | for \" | <A:Unpaid Services> | \" meaning the dataset may be used to develop and improve Google products, services, and machine learning technologies, including improving and training our models. | <STRONG:Do not include personal, sensitive, or confidential information. Do not share a dataset with Google if your API client is available to end users in EEA, Switzerland, or the UK> | . | <A:Learn more>",
    ["与 Google 共享数据集时，该数据集中的日志（含请求与响应）将依据我们的", "服务条款", "中关于“", "免费层级服务", "”的规定进行处理，即该数据集可能用于开发和改进 Google 产品、服务及机器学习技术（包括改进和训练模型）。", "请勿包含个人、敏感或机密信息。如果你的 API 客户端面向欧洲经济区（EEA）、瑞士或英国的终端用户提供服务，请勿与 Google 共享数据集。", "。", "了解详情"]
  ],
  // 6. /logs Gemini API 日志设置弹窗：GenerateContent API（保留内联 <CODE> 不变）
  [
    "With this disabled, GenerateContent API (standard Gemini API) requests are not stored. To override this, set | <CODE> | in the API to opt-in per request.",
    ["关闭此项后，系统不会存储 GenerateContent API（标准 Gemini API）请求。如需覆盖此设置，请在 API 请求中设置 ", null, " 以按单次请求启用存储。"]
  ],
  // 7. /logs Gemini API 日志设置弹窗：Interactions API（<a> + 保留内联 <CODE> 不变）
  [
    "With this disabled, Interactions API requests are not stored, disabling | <A:stateful features> | . To override this, set | <CODE> | in the API to opt-in per request.",
    ["关闭此项后，系统不会存储 Interactions API 请求，且将停用", "有状态功能", "。如需覆盖此设置，请在 API 请求中设置 ", null, " 以按单次请求启用存储。"]
  ],
  // 8. /apps 首页逐词动画标题（保留各动画 <span> 元素结构）
  [
    "<SPAN:Build> | <SPAN:your> | <SPAN:ideas> | <SPAN:with> | <SPAN:Gemini>",
    ["使用", " Gemini ", "构建", "你的", "想法"]
  ],
  [
    "Build | <SPAN:your> | <SPAN:ideas> | <SPAN:with> | <SPAN:Gemini>",
    ["使用 ", "Gemini ", "构建", "你的", "想法"]
  ],
  [
    "<SPAN:your> | <SPAN:ideas> | <SPAN:with> | <SPAN:Gemini>",
    ["结合", " Gemini ", "实现", "你的想法"]
  ]
]);
const INLINE_COMPOUND_TAGS = new Set(["A", "STRONG", "B", "SPAN"]);
// Material / Google 图标字体：文本内容是图标连字名（如 "menu_open"/"search"/"code"）
const ICON_CLASS_RE = /material-symbols|material-icons|google-symbols/i;

function createDomEngine(env = {}) {
  const doc = env.document;
  const win = env.window || (typeof window !== "undefined" ? window : globalThis);
  const MutationObs =
    env.MutationObserver || (typeof MutationObserver !== "undefined" ? MutationObserver : null);
  const raf =
    env.requestAnimationFrame ||
    (win && typeof win.requestAnimationFrame === "function"
      ? win.requestAnimationFrame.bind(win)
      : (cb) => setTimeout(cb, 16));
  const caf =
    env.cancelAnimationFrame ||
    (win && typeof win.cancelAnimationFrame === "function"
      ? win.cancelAnimationFrame.bind(win)
      : clearTimeout);
  const setTO = env.setTimeout || setTimeout;
  const clearTO = env.clearTimeout || clearTimeout;
  const NODE_ELEMENT = (env.Node && env.Node.ELEMENT_NODE) || 1;
  const NODE_TEXT = (env.Node && env.Node.TEXT_NODE) || 3;
  const FILTER_ACCEPT = (env.NodeFilter && env.NodeFilter.FILTER_ACCEPT) || 1;
  const FILTER_REJECT = (env.NodeFilter && env.NodeFilter.FILTER_REJECT) || 2;
  const FILTER_SKIP = (env.NodeFilter && env.NodeFilter.FILTER_SKIP) || 3;
  const SHOW_ELEMENT = (env.NodeFilter && env.NodeFilter.SHOW_ELEMENT) || 1;
  const SHOW_TEXT = (env.NodeFilter && env.NodeFilter.SHOW_TEXT) || 4;

  // 记录已处理值与原文，用于防死循环和关闭开关时无损恢复
  const processedText = new WeakMap();
  const originalTextMap = new WeakMap();
  const originalAttrMap = new WeakMap();

  const pendingText = new Set();
  const pendingEls = new Set();
  const pendingRoots = new Set();
  let scheduled = false;
  let rafId = 0;
  let flushTimer = 0;
  let initTimers = [];
  let observer = null;
  let active = false;

  function getParentElement(node) {
    if (!node) return null;
    if (node.parentElement) return node.parentElement;
    if (node.parentNode && node.parentNode.nodeType === NODE_ELEMENT) {
      return node.parentNode;
    }
    return null;
  }

  function hasIconClass(el) {
    if (!el || !el.getAttribute) return false;
    const cls = el.getAttribute("class");
    return typeof cls === "string" && ICON_CLASS_RE.test(cls);
  }

  function matchesSkipSelector(el) {
    if (typeof el.matches === "function") {
      try {
        return el.matches(SKIP_CONTAINER_SELECTOR);
      } catch (_) {
        // 仅当宿主环境不支持复杂 CSS 选择器抛出异常时，回退至下方属性精确匹配
      }
    }
    const tag = (el.tagName || "").toUpperCase();
    if (SKIP_CONTAINER_TAG_NAMES.has(tag)) return true;
    if (el.getAttribute) {
      if (el.getAttribute("data-test-id") === "model-name") return true;
      if (tag === "A" && (el.getAttribute("href") || "").startsWith("/logs/")) return true;
      if (tag === "BUTTON") {
        const aria = el.getAttribute("aria-label") || "";
        if (aria.startsWith("Google 账号") || aria.startsWith("Google Account")) return true;
      }
    }
    const cls = el.getAttribute ? el.getAttribute("class") : "";
    if (typeof cls === "string" && cls) {
      const tokens = cls.split(/\s+/);
      for (const t of ANY_SKIP_CLASSES) {
        if (tokens.includes(t)) return true;
      }
      if (tag === "TD") {
        for (const t of TD_ONLY_SKIP_CLASSES) {
          if (tokens.includes(t)) return true;
        }
      }
    }
    return false;
  }

  function normalizeCompoundSlot(s) {
    return normalizeKey(s).replace(/[\u201c\u201d]/g, "\"");
  }

  // 原地翻译被内联子元素（<a>/<code>/<strong>/<span>）拆分的复合段落（不使用 innerHTML）
  function translateCompoundElement(el) {
    if (!el || el.nodeType !== NODE_ELEMENT) return false;
    const children = el.childNodes;
    if (!children || children.length < 2 || children.length > 12) return false;
    if (shouldSkipContainer(el)) return false;

    let hasElementChild = false;
    const slots = [];
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (child.nodeType === NODE_TEXT) {
        const raw = child.nodeValue || "";
        const trimmed = raw.trim();
        if (!trimmed) continue;
        if (raw.length > MAX_TEXT_LEN) return false;
        slots.push({ node: child, key: normalizeCompoundSlot(trimmed) });
      } else if (child.nodeType === NODE_ELEMENT) {
        hasElementChild = true;
        const cTag = (child.tagName || "").toUpperCase();
        if (cTag === "CODE") {
          slots.push({ node: null, key: "<CODE>" });
        } else if (INLINE_COMPOUND_TAGS.has(cTag) && !hasIconClass(child)) {
          const grand = child.childNodes;
          if (!grand || grand.length === 0) return false;
          let singleText = null;
          for (let j = 0; j < grand.length; j++) {
            const g = grand[j];
            if (g.nodeType === NODE_ELEMENT) return false;
            if (g.nodeType === NODE_TEXT && (g.nodeValue || "").trim()) {
              if (singleText !== null) return false;
              singleText = g;
            }
          }
          if (!singleText || (singleText.nodeValue || "").length > MAX_TEXT_LEN) return false;
          slots.push({
            node: singleText,
            key: `<${cTag}:${normalizeCompoundSlot(singleText.nodeValue.trim())}>`
          });
        } else {
          return false;
        }
      } else {
        return false;
      }
    }

    if (!hasElementChild || slots.length < 2) return false;
    const signature = slots.map((s) => s.key).join(" | ");
    const replacements = COMPOUND_ELEMENT_RULES.get(signature);
    if (!replacements || replacements.length !== slots.length) return false;

    for (let i = 0; i < slots.length; i++) {
      const target = replacements[i];
      const textNode = slots[i].node;
      if (target === null || !textNode) continue;
      const orig = textNode.nodeValue;
      if (target !== orig) {
        originalTextMap.set(textNode, { original: orig, lastTranslated: target });
        textNode.nodeValue = target;
      }
      processedText.set(textNode, target);
    }
    return true;
  }

  function isBadgeContext(node) {
    let cur = node;
    while (cur && cur.nodeType === NODE_ELEMENT) {
      const tag = (cur.tagName || "").toUpperCase();
      if (tag === "MS-BADGE" || tag === "MS-MODEL-CAROUSEL-ROW") return true;
      const cls = cur.getAttribute ? cur.getAttribute("class") : "";
      if (typeof cls === "string" && cls.split(/\s+/).includes("badge")) return true;
      cur = getParentElement(cur);
    }
    return false;
  }

  function shouldSkipNonEditableContainer(el) {
    if (!el || el.nodeType !== NODE_ELEMENT) return false;
    const tag = (el.tagName || "").toUpperCase();
    if (SKIP_CONTAINER_TAGS.has(tag)) return true;
    if (hasIconClass(el)) return true;
    if (matchesSkipSelector(el)) return true;
    return false;
  }

  function shouldSkipContainer(el) {
    if (!el || el.nodeType !== NODE_ELEMENT) return false;
    if (el.isContentEditable) return true;
    return shouldSkipNonEditableContainer(el);
  }

  function shouldSkipTextParent(el) {
    if (!el || el.nodeType !== NODE_ELEMENT) return false;
    if (shouldSkipContainer(el)) return true;
    const tag = (el.tagName || "").toUpperCase();
    return SKIP_TEXT_TAGS.has(tag);
  }

  function isInsideSkippedContainer(node) {
    let cur = getParentElement(node);
    while (cur) {
      if (shouldSkipContainer(cur)) return true;
      cur = getParentElement(cur);
    }
    return false;
  }

  function hasAncestorInSet(node, set) {
    let cur = getParentElement(node);
    while (cur) {
      if (set.has(cur)) return true;
      cur = getParentElement(cur);
    }
    return false;
  }

  // 翻译单个文本节点（保留首尾空白与图标前缀）
  function translateTextNode(node) {
    if (!node) return;
    const original = node.nodeValue;
    if (!original || !original.trim()) return;
    if (original.length > MAX_TEXT_LEN) return; // 内容文本（流式回复等），跳过
    if (processedText.get(node) === original) return; // 已处理过相同文本，防循环

    // 纯中文/数字/符号文本无需进入规则匹配
    if (!ASCII_LETTER_RE.test(original)) {
      processedText.set(node, original);
      return;
    }

    // 跳过代码块、图标字体、编辑器、输入框与对话内容容器
    const parent = getParentElement(node);
    if (shouldSkipTextParent(parent) || isInsideSkippedContainer(parent)) {
      processedText.set(node, original);
      return;
    }

    const core = original.trim();
    const leading = original.slice(0, original.length - original.trimStart().length);
    const trailing = original.slice(original.trimEnd().length);

    // 剥离前导装饰符号（如 "✦ "），翻译后加回
    let icon = "";
    let body = core;
    const iconMatch = body.match(/^(\u2726\s+|\u2726)/);
    if (iconMatch) {
      icon = iconMatch[0];
      body = body.slice(icon.length).trim();
    }

    if (body.length > MAX_TEXT_LEN) {
      processedText.set(node, original);
      return;
    }

    const translated =
      body === "New" && isBadgeContext(parent) ? "新" : translateText(body);
    if (translated !== null) {
      const next = leading + icon + translated + trailing;
      if (next !== original) {
        originalTextMap.set(node, { original, lastTranslated: next });
        node.nodeValue = next;
        processedText.set(node, next);
        return;
      }
    }
    processedText.set(node, original);
  }

  // 翻译元素的可翻译属性（允许 INPUT / TEXTAREA / contenteditable 自身的 placeholder，
  // 但跳过代码块、编辑器、文件树等受保护容器及其后代）
  function translateElement(el) {
    if (!el || el.nodeType !== NODE_ELEMENT) return;
    if (shouldSkipNonEditableContainer(el) || isInsideSkippedContainer(el)) return;

    for (const attr of TRANSLATABLE_ATTRS) {
      if (!el.hasAttribute || !el.hasAttribute(attr)) continue;
      const val = el.getAttribute(attr);
      if (!val || val.length > MAX_TEXT_LEN) continue;
      if (!ASCII_LETTER_RE.test(val)) continue;
      const core = val.trim();
      if (!core) continue;
      const translated = translateText(core);
      if (translated !== null) {
        // 使用回调避免 translated 中的 $ 符号被 replace 当作特殊替换模式
        const next = val.replace(core, () => translated);
        if (next !== val) {
          let attrRecords = originalAttrMap.get(el);
          if (!attrRecords) {
            attrRecords = new Map();
            originalAttrMap.set(el, attrRecords);
          }
          attrRecords.set(attr, { original: val, lastTranslated: next });
          el.setAttribute(attr, next);
        }
      }
    }
  }

  // 遍历子树：翻译文本节点与带属性的元素
  function translateDOM(rootNode) {
    if (!rootNode) return;
    if (rootNode.nodeType === NODE_TEXT) {
      translateTextNode(rootNode);
      return;
    }
    if (rootNode.nodeType !== NODE_ELEMENT) return;
    if (shouldSkipNonEditableContainer(rootNode) || isInsideSkippedContainer(rootNode)) return;
    if (rootNode.isContentEditable) {
      translateElement(rootNode);
      return;
    }

    translateCompoundElement(rootNode);

    const walker = doc.createTreeWalker(
      rootNode,
      SHOW_ELEMENT | SHOW_TEXT,
      {
        acceptNode(n) {
          if (n.nodeType === NODE_ELEMENT) {
            const tag = (n.tagName || "").toUpperCase();
            if (shouldSkipContainer(n) || SKIP_TEXT_TAGS.has(tag)) {
              return FILTER_REJECT;
            }
            translateCompoundElement(n);
            return FILTER_SKIP;
          }
          return FILTER_ACCEPT;
        }
      }
    );
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === NODE_TEXT) translateTextNode(node);
    }

    translateElement(rootNode);
    if (rootNode.querySelectorAll) {
      rootNode.querySelectorAll(ATTR_SELECTOR).forEach(translateElement);
    }
  }

  // 恢复所有仍保持译文状态的文本节点与属性为原文（无强引用残留）
  function restoreDOM(rootNode) {
    if (!rootNode || rootNode.nodeType !== NODE_ELEMENT) return;

    const walker = doc.createTreeWalker(rootNode, SHOW_ELEMENT | SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === NODE_TEXT) {
        const rec = originalTextMap.get(node);
        if (rec) {
          if (node.nodeValue === rec.lastTranslated) {
            node.nodeValue = rec.original;
          }
          originalTextMap.delete(node);
          processedText.delete(node);
        }
      } else if (node.nodeType === NODE_ELEMENT) {
        restoreElementAttrs(node);
      }
    }
    restoreElementAttrs(rootNode);
  }

  function restoreElementAttrs(el) {
    const attrRecords = originalAttrMap.get(el);
    if (!attrRecords) return;
    for (const [attr, rec] of attrRecords.entries()) {
      if (el.getAttribute && el.getAttribute(attr) === rec.lastTranslated) {
        el.setAttribute(attr, rec.original);
      }
    }
    originalAttrMap.delete(el);
  }

  function clearScheduled() {
    scheduled = false;
    caf(rafId);
    clearTO(flushTimer);
    rafId = 0;
    flushTimer = 0;
    pendingText.clear();
    pendingEls.clear();
    pendingRoots.clear();
  }

  function flush() {
    scheduled = false;
    caf(rafId);
    clearTO(flushTimer);
    rafId = 0;
    flushTimer = 0;

    if (!active) {
      pendingText.clear();
      pendingEls.clear();
      pendingRoots.clear();
      return;
    }

    for (const node of pendingText) {
      if (node.isConnected) translateTextNode(node);
    }
    for (const el of pendingEls) {
      if (el.isConnected) translateElement(el);
    }
    for (const root of pendingRoots) {
      if (root.isConnected && !hasAncestorInSet(root, pendingRoots)) {
        translateDOM(root);
      }
    }

    // 丢弃本次翻译自身写回 DOM 产生的变更记录，杜绝自激循环
    if (observer && typeof observer.takeRecords === "function") {
      observer.takeRecords();
    }

    pendingText.clear();
    pendingEls.clear();
    pendingRoots.clear();
  }

  function schedule() {
    if (!active || scheduled) return;
    scheduled = true;
    // 用 requestAnimationFrame 而非微任务调度：微任务会在每次 mutation 后同步、
    // 无间隔地触发 flush，一旦与页面 tooltip/组件在悬停时的重渲染形成反馈循环，
    // 微任务队列永不退出，直接占死主线程。rAF 每帧最多执行一次，帧间主线程仍可响应输入。
    rafId = raf(flush);
    // 兜底：后台标签页/整页刷新阶段可能长时间无渲染帧，用 setTimeout 强制 flush。
    clearTO(flushTimer);
    flushTimer = setTO(flush, 250);
  }

  function handleMutations(mutations) {
    if (!active) return;
    for (const mutation of mutations) {
      if (mutation.type === "characterData") {
        pendingText.add(mutation.target);
      } else if (mutation.type === "attributes") {
        if (mutation.target && mutation.target.nodeType === NODE_ELEMENT) {
          pendingEls.add(mutation.target);
        }
      } else if (mutation.type === "childList") {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === NODE_TEXT) {
            pendingText.add(node);
          } else if (node.nodeType === NODE_ELEMENT) {
            pendingRoots.add(node);
          }
        }
      }
    }
    schedule();
  }

  function start() {
    if (active || !doc || !doc.body) return false;
    active = true;
    translateDOM(doc.body);

    if (MutationObs) {
      observer = new MutationObs(handleMutations);
      observer.observe(doc.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: TRANSLATABLE_ATTRS
      });
      if (typeof observer.takeRecords === "function") {
        observer.takeRecords();
      }
    }

    // 兜底：Angular 应用在整页首次加载时可能延迟挂载，延迟多次重扫确保不漏翻。
    initTimers = [800, 2000, 4000].map((ms) =>
      setTO(() => {
        if (!active || !doc.body) return;
        translateDOM(doc.body);
        if (observer && typeof observer.takeRecords === "function") {
          observer.takeRecords();
        }
      }, ms)
    );
    return true;
  }

  function stop() {
    active = false;
    clearScheduled();
    for (const id of initTimers) clearTO(id);
    initTimers = [];
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function enable() {
    return start();
  }

  function disable() {
    stop();
    if (doc && doc.body) restoreDOM(doc.body);
  }

  return {
    start,
    stop,
    enable,
    disable,
    isActive: () => active,
    translateTextNode,
    translateElement,
    translateDOM,
    restoreDOM,
    flush
  };
}

if (typeof document !== "undefined" && document.body) {
  const engine = createDomEngine({ document, window });

  const hasStorage =
    typeof chrome !== "undefined" &&
    chrome.storage &&
    chrome.storage.local &&
    typeof chrome.storage.local.get === "function";

  if (hasStorage) {
    chrome.storage.local.get({ enabled: true }, (res) => {
      if (res && res.enabled !== false) {
        engine.enable();
      }
    });

    if (chrome.storage.onChanged && typeof chrome.storage.onChanged.addListener === "function") {
      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== "local" || !changes.enabled) return;
        if (changes.enabled.newValue === false) {
          engine.disable();
        } else {
          engine.enable();
        }
      });
    }
  } else {
    engine.enable();
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    dictionary,
    dictMap,
    prefixRules,
    regexRules,
    tokenRules,
    containsChinese,
    normalizeKey,
    translateExact,
    applyTokens,
    translateText,
    createDomEngine
  };
}
