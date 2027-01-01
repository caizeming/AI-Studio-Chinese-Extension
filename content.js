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
//   8. 内容保护：跳过代码块、图标字体、代码编辑器与对话消息区，避免误翻
//   9. 开关支持：配合 popup 与 chrome.storage.local 支持即时暂停与恢复原文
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
  "Dashboard": "仪表板",
  "Documentation": "文档",
  "View all history": "查看所有历史记录",
  "View all history →": "查看所有历史记录 →",
  "Search": "搜索",
  "What's new": "最新动态",
  "Library": "我的库",
  "Get API key": "获取 API 密钥",
  "API keys": "API 密钥",
  "Billing": "计费与配额",
  "Settings": "设置",
  "Help": "帮助",
  "Sign out": "退出登录",
  "Collapse navigation menu": "折叠导航菜单",
  "Upgrade to unlock more": "升级以解锁更多",
  "Access higher limits, Pro models, and more.": "获取更高配额、Pro 模型等。",
  "View more actions": "更多操作",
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
  "Learn more": "了解更多",
  "Learn more.": "了解更多。",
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
  "This agent can execute code, take real actions, and use large number of tokens. You can stop the agent at any time.": "此智能体可以执行代码、执行真实操作并消耗大量词元。你可以随时停止它。",
  "Set up token cap": "设置词元上限",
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
  "Remove Grounding with Google Search": "移除基于 Google 搜索",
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
  "API pricing per 1M tokens.": "按每 100 万词元计费的 API 价格。",
  "API pricing per 1M tokens. Usage in AI Studio UI is free of charge when no API key is selected": "按每 100 万词元计费的 API 价格。未选择 API 密钥时，在 AI Studio 界面中使用免费。",
  "API pricing per 1M tokens. Audio tokens correspond to 25 tokens per second of audio. Equivalent to $0.0368 per minute. Usage in AI Studio UI is free of charge when no API key is selected": "按每 100 万词元计费的 API 价格。音频词元按每秒 25 个词元计算，约合每分钟 $0.0368。未选择 API 密钥时，在 AI Studio 界面中使用免费。",
  "Image output is priced at $120 per 1,000,000 tokens. Output images up to 1024x1024px consume 1120 tokens and are equivalent to $0.134 per image.": "图像输出按每 100 万词元 $120 计费。不超过 1024x1024px 的输出图片消耗 1120 词元，约合每张 $0.134。",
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
  "Temperature": "温度 (随机性)",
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
  "Maximum output tokens": "最大输出词元数",
  "Tokens": "词元 (Tokens)",
  "Media resolution": "媒体分辨率",
  "Default": "默认",
  "Add stop sequence": "添加停止序列",
  "Add stop...": "添加停止...",
  "Output length": "输出长度",

  // === 右侧 Tools (工具) 列表 ===
  "Structured outputs": "结构化输出",
  "Code execution": "代码执行",
  "Function calling": "函数调用",
  "Grounding with Google Search": "基于 Google 搜索",
  "Grounding with Google Maps": "基于 Google 地图",
  "URL context": "URL 上下文",
  "Thinking summaries": "思考总结",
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
  "Billing Support": "计费支持",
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
  "Updated": "更新时间",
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
  "your ideas with Gemini": "你的想法",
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
  "Hide frozen lake": "隐藏冰湖背景",
  "Microphone": "麦克风",
  "Screen": "屏幕",

  // === Run settings 与子面板（文本 / 图像 / 视频 / Live） ===
  "+ Create new instruction": "+ 创建新指令",
  "Delete system instruction": "删除系统指令",
  "Instructions are saved in local storage.": "指令保存在浏览器本地存储中。",
  "Set the thinking level": "设置思考级别",
  "Edit JSON schema": "编辑 JSON Schema",
  "Edit function declarations": "编辑函数声明",
  "Higher resolutions may provide better understanding but use more tokens.": "更高的分辨率可提升理解效果，但会消耗更多词元。",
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
  "Turn coverage": "轮次覆盖",
  "Voice": "语音",
  "Automatic Function Response": "自动函数响应",

  // === 模型选择面板补充 ===
  "Periodic table of Gemini": "Gemini 模型元素周期表",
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
  "Unpaid services": "免费服务",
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
  "Set up billing": "设置计费",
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
  "Add a filter": "添加筛选条件"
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

// ==================== 3. 正则规则 ====================
// 处理相对时间、分页、动态日期、模型版本与状态提示文案（锚定匹配，避免误伤对话内容）
const regexRules = [
  [/^(\d+)\s+seconds?\s+ago$/, (m) => `${m[1]} 秒前`],
  [/^(\d+)\s+minutes?\s+ago$/, (m) => `${m[1]} 分钟前`],
  [/^(\d+)\s+hours?\s+ago$/, (m) => `${m[1]} 小时前`],
  [/^(\d+)\s+days?\s+ago$/, (m) => `${m[1]} 天前`],
  [/^(\d+)\s+weeks?\s+ago$/, (m) => `${m[1]} 周前`],
  [/^(\d+)\s+months?\s+ago$/, (m) => `${m[1]} 个月前`],
  [/^(\d+)\s+years?\s+ago$/, (m) => `${m[1]} 年前`],
  [/^([\d,]+)\s*[–-]\s*([\d,]+)\s+of\s+([\d,]+)$/, (m) => `第 ${m[1]}–${m[2]} 项，共 ${m[3]} 项`],
  [/^Created\s+(\d{4}年.+|[A-Z][a-z]{2,8}\s+\d{1,2},\s+\d{4}|\d{4}-\d{2}-\d{2})$/, (m) => `创建于 ${m[1]}`],
  [/^Points to\s+((?=[a-z0-9._-]*[-0-9])[a-z0-9][a-z0-9._-]+)$/, (m) => `指向 ${m[1]}`],
  [/^Go to step\s+(\d+)$/, (m) => `前往步骤 ${m[1]}`],
  [/^Page\s+(\d+)$/, (m) => `第 ${m[1]} 页`],
  [/^([\d,]+)\s+logs?\s+selected$/, (m) => `已选择 ${m[1]} 条日志`],
  [/^Build with\s+(Gemini[\w.\-\s]{0,30})$/, (m) => `使用 ${m[1]} 构建`],
  [/^Try\s+(Gemini[\w.\-\s]{0,30})\s+today$/, (m) => `立即体验 ${m[1]}`],
  [/^Talk with\s+(Gemini[\w.\-\s]{0,30})$/, (m) => `与 ${m[1]} 对话`],
  [/^Route, score, and verify with\s+(.{2,40})$/, (m) => `使用 ${m[1]} 进行路由、评分与验证`],
  [/^See more actions for\s+(.{1,60})$/, (m) => `查看 ${m[1]} 的更多操作`],
  [/^through\s+([A-Z][a-z]+\s+\d{1,2},\s+\d{4})$/, (m) => `截至 ${m[1]}`],
  [/^Up to\s+([\d,]+)\.\s*Responses beyond\s+([\d,]+)\s+tokens continue automatically in multiple parts, so they take longer\.$/, (m) => `最高支持 ${m[1]}。超过 ${m[2]} 词元的回复会自动分多段继续输出，因此耗时更长。`],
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
  [/^([<>]=?\s*[\d,.]+[KMB]?)\s+tokens\b/, "$1 词元"],
  [/\bInput:\s*\$/g, "输入：$"],
  [/\bOutput:\s*\$/g, "输出：$"],
  [/\bper 1M tokens\b/g, "每 100 万词元"],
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

// 综合翻译入口：返回译文，无法翻译或结果无变化时返回 null
function translateText(text) {
  if (typeof text !== "string" || !text) return null;
  const normalized = normalizeKey(text);

  const exact = dictMap.get(normalized);
  if (exact !== undefined && exact !== text && exact !== normalized) {
    return exact;
  }

  // 前缀规则（短文本限定）
  if (normalized.length <= 80) {
    for (const [prefix, translation] of prefixRules) {
      if (normalized.startsWith(prefix)) {
        const rest = normalized.slice(prefix.length);
        const result = translation + (applyTokens(rest) || rest);
        return result !== text && result !== normalized ? result : null;
      }
    }
  }
  // 锚定正则规则（支持稍长的模型弃用/分段输出提示）
  if (normalized.length <= 180) {
    for (const [re, fn] of regexRules) {
      const m = normalized.match(re);
      if (m) {
        const result = fn(m);
        return result !== text && result !== normalized ? result : null;
      }
    }
  }

  // token 兜底
  const tok = applyTokens(text);
  return tok !== null && tok !== text ? tok : null;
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
// 代码编辑器与 AI Studio 对话/Markdown 内容容器
const SKIP_CONTAINER_SELECTOR =
  ".monaco-editor, .cm-editor, .CodeMirror, ms-cmark-node, ms-code-block, ms-text-chunk, ms-thought-chunk";
const SKIP_CONTAINER_CLASSES = ["monaco-editor", "cm-editor", "CodeMirror"];
const SKIP_CONTAINER_TAG_NAMES = new Set([
  "MS-CMARK-NODE", "MS-CODE-BLOCK", "MS-TEXT-CHUNK", "MS-THOUGHT-CHUNK"
]);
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
        if (el.matches(SKIP_CONTAINER_SELECTOR)) return true;
      } catch (_) {
        // 忽略非法/不支持的 selector 实现，继续使用属性回退判断
      }
    }
    const tag = (el.tagName || "").toUpperCase();
    if (SKIP_CONTAINER_TAG_NAMES.has(tag)) return true;
    const cls = el.getAttribute ? el.getAttribute("class") : "";
    if (typeof cls === "string" && cls) {
      const tokens = cls.split(/\s+/);
      for (const t of SKIP_CONTAINER_CLASSES) {
        if (tokens.includes(t)) return true;
      }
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

    const translated = translateText(body);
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
