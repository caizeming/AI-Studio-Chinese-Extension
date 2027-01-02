// 综合测试套件：词典命中率、完整性、防误伤、DOM 引擎行为、清单校验与隐私静态扫描
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const rootDir = path.join(__dirname, "..");
const engine = require("../content.js");
const {
  dictionary,
  dictMap,
  containsChinese,
  normalizeKey,
  translateText,
  createDomEngine
} = engine;

let failed = false;
function reportFailure(label, details) {
  failed = true;
  console.error(`\n[FAIL] ${label}`);
  if (Array.isArray(details)) {
    details.forEach((d) => console.error("  - " + d));
  } else if (details) {
    console.error("  " + details);
  }
}

function reportPass(label) {
  console.log(`[PASS] ${label}`);
}

// ==================== 1. 真实页面文本样本命中率测试 ====================
const samples = [
  // Playground 页面
  "Skip to main content", "Explore", "History", "New app", "My apps",
  "Upgrade to unlock more", "Access higher limits, Pro models, and more.",
  "Link an API key to unlock Antigravity Agent Preview",
  "Antigravity Agent Preview is available via an API key. Link an API key to get started.",
  "Drop files here",
  "This agent can execute code, take real actions, and use large number of tokens. You can stop the agent at any time.",
  "Set up token cap", "Insert images or files", "No API key selected", "Open tools menu",
  "Speech to text", "Share prompt", "New chat",
  // Run settings
  "Reset default settings", "Close run settings panel", "Select primary model",
  "A general-purpose autonomous agent running in a remote, Google-hosted Linux environment.",
  "Selected model", "Select Antigravity agent harness model",
  "Expand or collapse tools", "Expand or collapse environment settings",
  "Each execution spins up an isolated environment where your agent can run code and manage files.",
  "Get SDK code to chat with Gemini", "Developer docs",
  "This model requires a paid API key to use. Please select an API key.",
  // 环境设置
  "Environment", "Type", "New", "Existing", "Sources", "Add sources", "Network", "Add rules",
  "Sources to be mounted in the environment", "Network configuration for the environment",
  "The type of environment to use",
  // 通知设置（aria）
  "Enable applet notifications", "Disable autocomplete suggestions while typing",
  "Submit: Ctrl + Enter Newline: Enter", "Submit: Enter Newline: Shift + Enter",
  // Cookie
  "Google AI Studio uses cookies from Google to deliver and enhance the quality of its services and to analyze traffic.",
  "Learn more", "OK, got it",
  // 工具提示
  "Lets Gemini use code to solve complex tasks", "Use Google Search", "Browse the url context",
  "Filesystem tools are always enabled for this agent",
  // 价格
  "API pricing per 1M tokens. Usage in AI Studio UI is free of charge when no API key is selected",
  "API pricing per 1M tokens. Audio tokens correspond to 25 tokens per second of audio. Equivalent to $0.0368 per minute. Usage in AI Studio UI is free of charge when no API key is selected",
  "API pricing per 1M tokens.",
  "Image output is priced at $120 per 1,000,000 tokens. Output images up to 1024x1024px consume 1120 tokens and are equivalent to $0.134 per image.",
  "Video output price is equivalent to $0.10 per second of video (720p)",
  // 更多操作菜单
  "Already in a new chat", "Temporary chat", "Show conversation without markdown formatting",
  "You need to create and run a prompt in order to share it", "Compare mode",
  "Moves to Google Drive Trash (Permanently deleted after 30 days)",
  // Library 页面
  "My files", "Shared", "Name", "Updated", "Created by you", "Sort",
  // 404 页面
  "Page not found", "Check that the URL was entered correctly and try again", "Go to library",
  // Build 页面
  "An updated flow for using Gemini in your apps",
  "We've improved how AI Studio Build manages your Gemini API usage. Your API key is now attached automatically to your apps. You can view or manage your key in the Secrets panel.",
  "Usage and costs",
  "When sharing your apps with others, API calls count toward your usage limits. If you use paid models, costs may apply. We'll give you a heads-up during setup and before you share if your app could incur costs.",
  "Skip", "Next", "Suggest an app", "Add files",
  "Import a GitHub repository as an app", "Add files from Google Drive",
  "Insert files (text, images, audio, video) into your prompt.",
  "Take a picture and insert it into your prompt.",
  "Build an Android app", "Remix this app", "Create a native app with Kotlin and the Android SDK",
  "Natural-sounding speech with Gemini TTS", "AI music generation with Lyria",
  "Firestore & Auth with Firebase", "Fast image generation & editing with Nano Banana 2",
  "Real-time voice with the Gemini Live API", "Turn images into cinematic video with Veo 3",
  "Access real-time info with Search Grounding", "Studio-quality 4K images with Nano Banana Pro",
  "Access Drive files and folders", "Transform your spreadsheet data", "Manage emails with code",
  "Create & manage events", "Build custom Google Docs workflows", "Integrate your slide decks",
  "Create and manage tasks", "Read and summarize Chat spaces",
  "Collect responses simply & effectively", "Organize ideas and notes",
  "Streamline video meeting workflows", "Sync & manage your contacts",
  // Gallery
  "All apps", "Games and Visualizations", "Multimodal understanding", "Tools and MCP",
  "Code gen", "Developer quickstarts", "API key needed",
  "Gemini 3.8 Flash is here",
  "Gemini 3.8 Flash just launched, bringing noticeable improvements to both output quality and the overall builder experience in Google AI Studio.",
  "Start building",
  // My apps
  "Apps", "By you", "Recents", "By others", "Explore gallery", "Create new app", "Pin",
  // 模型面板
  "Model carousel", "Star model", "Copy to clipboard", "See model card",
  "Our most intelligent Flash model, engineered for long-horizon software engineering, autonomous agents, and complex enterprise workflows.",
  "Our fastest, most cost-effective 3.5 model for high-throughput execution.",
  "Our latest SOTA reasoning model with unprecedented depth and nuance, and powerful multimodal understanding and coding capabilities",
  "A real-time speech-to-speech translation model delivering low latency translation for 70+ languages.",
  "An alias to our latest Pro model which changes over time.",
  "State-of-the-art image generation and editing model.",
  // Settings 菜单
  "User settings", "Other products", "Account status",
  "View AI Studio and Gemini status page",
  // 真实弯撇号 (U+2019) 变体
  "What\u2019s new", "I\u2019m feeling lucky",
  // 动态文本（前缀/正则，含中英混排日期）
  "Release date: 9月 2, 2026", "Knowledge cut off: 1月 2025", "Go to step 1", "Go to step 2",
  "4 months ago", "2 hours ago", "1 – 1 of 1", "10 – 20 of 137",
  "All context lengths • Input: $0.30 / Output: $2.50",
  "<=200K tokens • Input: $2.00 / Output: $12.00",
  "Points to gemini-3.8-flash",
  "Created 2026年5月4日",
  "Created May 4, 2026",
  "Created 2026-05-04",
  "Items per page:",
  "Insert:",
  // 模型版本模板正则
  "Gemini 4.0 Pro is here",
  "Upload & understand images with Gemini 4.0 Pro",
  "Lightning-fast responses with Gemini 4.0 Flash-Lite",
  "Summarize & extract info from video with Gemini 4.0 Pro",
  "Audio transcription with Gemini 4.0 Transcribe",
  "Extended reasoning for complex queries with Gemini 4.0 Pro",
  // 换行归一的动态文本（引擎 normalizeKey 会把 \n 归一化为空格）
  "Submit: Ctrl + Enter\nNewline: Enter",
  "Submit: Enter\nNewline: Shift + Enter",
  "API pricing per 1M tokens.\nUsage in AI Studio UI is free of charge when no API key is selected",
  "Antigravity Agent Preview",
  "Google Search",
  // 图标按钮 / 工具提示
  "More options", "Show agent disclaimer", "Scroll left", "Select library view",
  "Open in Drive", "Click to clear search query",
  "Learn more about how Google uses cookies. Opens in a new tab.",
  "Search (Ctrl /)",
  // 实测 AI Studio 补充样本
  "Decisions", "Speed and efficiency in everyday workflows.",
  "Cutting-edge intelligence, with speed and efficiency for everyday coding and agentic workflows.",
  "Prompts to try", "Review my code before I ship it",
  "Find the errors in my hospital bill",
  "Should my next car be an EV or a hybrid",
  "Spot the red flags in my apartment lease",
  "Interactive Data Dashboard Template",
  "3D Product Landing Page Template",
  "Event & Conference Website Template",
  "Gemini Decisions API Playground",
  "Previous apps", "Next apps", "App pages",
  "Talk naturally in real time over voice, camera, or screen share. Interrupt anytime or try an interactive app.",
  "Hide frozen lake", "Microphone", "Screen",
  "+ Create new instruction", "Delete system instruction",
  "Instructions are saved in local storage.",
  "Set the thinking level", "Edit JSON schema", "Edit function declarations",
  "Higher resolutions may provide better understanding but use more tokens.",
  "Edit safety settings", "Run safety settings",
  "Hate", "Sexually Explicit", "Dangerous Content", "Off", "Reset defaults",
  "Output format", "Images & text", "Images only", "Aspect ratio", "Auto",
  "Resolution", "Background", "Opaque", "Transparent", "Image search",
  "Not supported for this model", "Video duration", "Frame rate",
  "Video task", "Unspecified", "Turn coverage", "Voice", "Automatic Function Response",
  "Periodic table of Gemini", "Agents", "developer guide",
  "Audio in / Text out", "Text in / Audio out", "Text, image and video",
  "Video with native audio output", "Song generation",
  "(*Output per image)", "(*Output per song)",
  "Default mode", "Select mode", "Add attachment", "Voice input",
  "Create editable layers", "Sort, score & decide", "Live translation",
  "Create playable worlds", "Google Maps", "Create a game",
  "Analyze docs & files", "Run deep research", "Smart search & match",
  "Three.js 3D scenes", "Build an XR Blocks app", "Add a SQL database",
  "Gallery apps", "Websites", "Dashboards", "Games & 3D",
  "Images & Design", "Video & Audio", "Learning",
  "Back to start", "Copy app", "Remix to make this app your own",
  "Here are some ideas to try", "View more", "Try it", "Next suggestion",
  "Preview", "Artifacts", "Code", "Export options", "Fullscreen",
  "Open app debug panel", "File explorer", "Search in files",
  "Collapse all folders", "Files",
  "You don't have any prompts yet.", "New chat prompt", "No prompts match your search",
  "View AI Studio and Gemini status", "Search settings", "Close settings",
  "General", "Privacy", "Appearance", "Input", "Submit prompt with",
  "Enter adds a new line", "Show predictive text suggestions as you type",
  "Used for voice input and dictation", "Defaults", "Default framework",
  "Used when starting a new app", "Notifications", "Build notifications",
  "Notify you in the browser when a build finishes", "Code editor",
  "Word wrap", "Line numbers", "Minimap",
  "Show a compact overview beside the scrollbar",
  "Font ligatures", "Combine multi-character operators like ->",
  "Account", "Signed in as", "Hide email",
  "Hide your email on the sidebar account button and in settings",
  "Service terms", "Unpaid services", "Legal",
  "Command Palette", "Search the Gemini API documentation", "Submit",
  "Focus input", "Focus the main input field",
  "Open command palette", "Open the command palette anywhere",
  "Search docs", "Toggle raw mode", "Show/hide raw markdown output",
  "Toggle run settings", "Show/hide the run settings panel",
  "View a list of keyboard shortcuts",
  "Set up billing",
  "Usage data may take up to 15 minutes to update. Usage information displayed is for the API and does not reflect AI Studio usage, which is offered free of charge (when no API key is selected). For latency/traffic data & method filtering please visit the Cloud Console",
  "Gemini 3 and newer", "No agents yet",
  "See the quickstart guide to create your first agent with custom instructions, skills, and a sandboxed environment.",
  "View quickstart", "Gemini API Logs", "Docs", "Dataset", "All datasets",
  "Items per page selection", "Create dataset", "Add to existing dataset",
  "Datasets", "API Type", "Interactions",
  "Start typing a prompt to see what our models can do",
  "Start typing a prompt", "Search for an app",
  "Make changes, add new features, ask for anything",
  "Search for a shortcut", "Add a filter",
  // 新增动态模板样本
  "Page 1", "0 logs selected",
  "Build with Gemini Hydrogen", "Try Gemini Helium today",
  "Talk with Gemini Live Duplex 1",
  "Route, score, and verify with Gemini Decision 2",
  "See more actions for index.tsx",
  "through December 31, 2026",
  "Session: $0.05",
  "> 200K tokens • Input: $4.00 / Output: $24.00",
  "Up to 1,048,576. Responses beyond 65,536 tokens continue automatically in multiple parts, so they take longer.",
  "This model is deprecated and will be shut down on May 1, 2027; please switch to Gemini 3.8 Flash",
  "This model uses Gemini 3.1 Pro and Gemini 3 Flash pricing. Developers may see both items on their bill.",
  // 第二轮深度排查新增：全量 51 模型描述、弹窗、多模态选项、语音库与动态变量
  "Pricing is based on the configured model.",
  "Our agent for long-running context gathering & synthesis tasks, optimized for speed and efficiency.",
  "Our SOTA agent for long-running context gathering & synthesis tasks, optimized for maximum search exhaustiveness and report comprehensiveness.",
  "Frontier-level intelligence with fast end-to-end task completion across complex software engineering, analytical, and science workflows.",
  "Best-in-class intelligence with speed and efficiency for high-volume workloads, parallel subagents, and complex everyday tasks.",
  "An efficient model with cutting-edge intelligence for fast, dependable execution across coding, agentic workflows, and multimodal knowledge work.",
  "Our most intelligent frontier model built for sustained long-horizon agentic tasks across coding, knowledge work, and science.",
  "Frontier model for calibrated yes/no, choice, and rubric decisions across text, images, audio, video, and PDFs.",
  "Fast, calibrated yes/no, choice, and rubric decisions across text, images, audio, video, and PDFs.",
  "Flagship TTS model for Voice Design and dual-speaker screenplay control. Prompt custom vocal personas, direct line-by-line delivery, and add vocal bursts.",
  "Our previous-generation Pro model for complex reasoning, multimodal understanding, and general coding tasks.",
  "Our previous generation Flash model, balancing speed and multimodal capabilities across general agentic and everyday tasks.",
  "Next-generation image generation and precision editing model with native alpha transparency, layer decomposition, object segmentation, and enhanced spatial control.",
  "High-quality image generation and editing model with enhanced factuality, visual fidelity, and multi-turn consistency at Flash scale.",
  "High-accuracy speech-to-text model for pre-recorded audio up to 8 hours, with word-level timestamps, speaker diarization, custom vocabulary, and smart transcription.",
  "Our state-of-the-art image generation and editing model.",
  "Our low-latency, real-time dialogue model optimized for fluid, uninterrupted conversations with optional thinking and seamless, background async function calling.",
  "Full-duplex audio-visual model for real-time voice, camera, and screen conversations with backchanneling, seamless barge-in, and live visual understanding.",
  "Real-time speech-to-speech translation for 70+ languages. Starts translating while the speaker is still talking, keeps the speaker's voice or uses a preset voice, and auto-detects the spoken language for two-way conversations.",
  "Our low-latency, real-time dialogue model optimized for fluid, uninterrupted conversations with seamless, background async function calling.",
  "Our high-precision audio model engineered for complex tasks, capable of in-depth reasoning while speaking with natural verbal cues.",
  "Our low-latency, audio-to-audio model optimized for real-time dialogue with acoustic nuance detection, numeric precision, and multimodal awareness.",
  "Low-latency, real-time streaming speech-to-text model with interim transcripts, tunable end-of-speech detection, 8 kHz telephony support, custom vocabulary, and smart transcription.",
  "Embodied reasoning model optimized for real-time text streaming. Delivers advanced video understanding, spatial reasoning, multi-step tool orchestration, and multi-robot collaboration at faster speeds.",
  "Our first real-time interactive world model. Generate, explore, and direct dynamic 3D-consistent video and native audio environments on the fly using text prompts, a starting reference image, and live keyboard and mouse controls.",
  "High-speed and cost-efficient, ideal for rapid dubbing, media localization, and high-throughput voice agents. Direct replacement for gemini-3.1-flash-tts-preview.",
  "Gemini 3.1 Flash TTS: Powerful, low-latency speech generation. Enjoy natural outputs, steerable prompts, and new expressive audio tags for precise narration control.",
  "Our most advanced music generation and editing model for 48 kHz stereo songs up to 5 minutes, supporting instrumental audio references and iterative song and stem editing.",
  "Our advanced, full-song generative model with enhanced audio fidelity and vocal clarity, optimized for precise prompt adherence and rich, cohesive musical arrangements.",
  "Our advanced, full-song generative model with deep compositional understanding, optimized for precise structural control and complex transitions across diverse musical styles.",
  "Our low-latency, music generation model optimized for high-fidelity audio clips and precise rhythmic control.",
  "Our 2.5 Pro text-to-speech audio model optimized for powerful, low-latency speech generation for more natural outputs and easier to steer prompts.",
  "Our 2.5 Flash text-to-speech audio model optimized for price-performant, low-latency, controllable speech generation.",
  "Generate and edit up to 15 seconds of video with native audio from text, images and video, with stronger character and subject consistency.",
  "A Mixture-of-Experts model that activates only 4B parameters per inference, delivering high-performance reasoning with a fraction of the memory cost — ideal for cost-efficient, high-throughput server deployments.",
  "Google DeepMind's flagship open-weight dense model, purpose-built for maximum quality in data center environments with a 256K context window and advanced long-context architecture.",
  "View All Libraries", "Open in Colab", "API Docs",
  "Show run settings", "Close chat", "Close?", "Closing the chat will lose the data. Do you want to continue?",
  "Copy as Markdown",
  "Enter an OpenAPI schema object to constrain the model output. See the API documentation for examples.",
  "Code Editor", "Visual Editor", "Add property",
  "Function declarations",
  "Enter a list of function declarations for the model to call upon. See the API documentation for examples.",
  "Add function declaration",
  "Close Run Safety Settings",
  "Adjust how likely you are to see responses that could be harmful. Content is blocked based on the probability that it is harmful. This only applies to text outputs.",
  "You are responsible for ensuring that safety settings for your intended use case comply with the Terms and Use Policy. Learn more.",
  "Extra High", "Minimal",
  "Video duration in seconds", "Video Resolution", "Video Frame Rate", "Video Task",
  "Text to Video", "Image to Video", "Reference to Video", "Edit Video", "Extend Video",
  "Unlock Gemini Omni 1.2 Flash",
  "Gemini Omni 1.2 Flash is only available with a Google AI plan, or pay per request with an API key. Upgrade for expanded model access, higher limits, advanced features, and more.",
  "Upgrade",
  "Ramen bar diorama, first to last frame", "Four-character conservatory scene", "Hive science explainer with live callouts",
  "Call Live", "Just start talking", "Share my screen", "A tab, window, or app", "Stream webcam", "Point it at anything",
  "Language", "All languages", "English (US)", "French", "German", "Italian", "Korean", "Spanish", "Japanese", "Hindi", "Portuguese", "Chinese",
  "Gender", "All genders", "Masculine", "Feminine", "Neutral",
  "Pitch", "All pitches",
  "Style", "All styles", "Approachable", "Articulate", "Authoritative", "Calm", "Casual", "Clear", "Confident", "Crisp", "Direct", "Empathetic", "Energetic", "Even", "Firm", "Friendly", "Gravelly", "Informative", "Intimate", "Resonant", "Smooth", "Soft", "Soothing", "Upbeat", "Warm", "Witty",
  "Use case", "All use cases", "Tutor", "Commercial Voiceover", "Instructional", "Podcast", "Storyteller", "Digital Assistant", "Call Center", "Concierge", "Tech Support", "Professional",
  "Our fastest, most capable model for the Decisions API. Full native multimodality, zero output tokens.",
  "Parking Bench Table Top Puzzle", "Find the Zoo Keeper",
  "Built with AI Studio",
  "Apps, websites, games, and demos built with AI Studio Build and Gemini. Try one live, see how it works, and remix it as your own.",
  "3D worlds", "Games & puzzles", "Photo editors", "Product & brand design", "Video & motion", "Music studios", "Voice & speech", "Maps & travel", "AI assistants", "Learning & study",
  "Build a habit tracker with streaks and daily reminders",
  "Items per page", "View in charts", "Usage data may take up to 15 minutes to update.",
  "None (unassigned)", "Individually contributed logs",
  "Date range", "Status", "Google Tools", "Custom Tools", "Rating", "System Instruction",
  "Choose visible columns",
  // 动态变量与复合价格行
  "32,768 tokens", "1,048,576 tokens", "0 / 1,048,576 tokens",
  "Updated 2 days ago", "Edited 5 minutes ago", "Modified 3 hours ago", "Saved just now", "Last used yesterday",
  "Delete \"My Prompt\"?", "Remove \"Sample\"?", "Page 1 of 5", "3 items selected", "Copy of My App",
  "Input: $0.75 / Output: $3.75 through December 31, 2026",
  "Text, image and video • Input: $0.25 / Output: $1.50",
  "Image (*Output per image) • Input: $0.25 / Output: $0.0336",
  "Image/video • Input: $1.00",
  "Text, image input · Text output • Input: $1.50 / Output: $9.00",
  "Video with native audio output • Output: $17.50",
  "Song generation (*Output per song) • Output: $0.10/req",
  "Text, Image, Video • Input: $1.50 / Output: $9.00",
  "Session: $0.09/min audio, $0.105/min audio + video. Thinking: $1.50 input / $7.50 output per 1M tokens.",
  // 第三轮底层 TEXT_NODE + mattooltip 排查新增样本
  "Usage data may take up to 15 minutes to update. Usage information displayed is for the API and does not reflect AI Studio usage, which is offered free of charge (when no API key is selected). For latency/traffic data & method filtering please visit the",
  "OpenAPI schema object", "API documentation", "Use Policy", "Unpaid Services", "stateful features",
  "Do not include personal, sensitive, or confidential information. Do not share a dataset with Google if your API client is available to end users in EEA, Switzerland, or the UK",
  "Chat layout", "Bubbles", "Classic", "Default language", "Selected first when opening code snippets",
  "Include chat history", "Add earlier turns to generated snippets",
  "Combine multi-character operators like =>", "Code folding", "Collapse and expand code blocks",
  "Sticky scroll", "Keep enclosing blocks pinned while scrolling", "Indentation guides",
  "Property", "Add parameters", "Remove parameters", "My Drive", "Upload File",
  "Doorstep Parcels QA", "Speed Sketch", "Start talking live", "Stream my webcam",
  "The Hot Seat", "Cold Read", "Co-working Partner",
  "Talk naturally in real time over voice, camera, or screen share. Interrupt anytime.",
  "VOICE", "Current voice", "Low pitch", "Medium pitch", "High pitch", "Quiet and intimate.",
  "Quiet and intimate. · Low pitch",
  "Turn text into natural-sounding speech", "Explore Text to speech", "Create new dialog",
  "The Everyday Assistant", "A helpful and professional personal assistant.",
  "The Guarded NPC", "Creates multi-character dialogue in a fantasy setting.",
  "The Energetic Co-Host", "Podcast style conversation.",
  "The Master Storyteller", "Crafts storytelling narration.",
  "The Ad Voiceover", "A smooth, premium commercial voice.",
  "The Training Guide", "A clear and authoritative corporate trainer.",
  "The Game Show Host", "A vibrant and theatrical host.",
  "The Patient Teacher", "A patient and encouraging language teacher.",
  "The Grizzled Detective", "The Mad Scientist",
  "Explore thousands of voices", "Create new voice", "Model settings",
  "Brand studio website", "Art director portfolio", "Ecommerce storefront",
  "Electric car showcase", "Boutique hotel website", "Editorial fashion store",
  "Graphic designer portfolio", "Photographer Portfolio", "Developer / Software Engineer Portfolio",
  "Pages", "Features", "Built with", "Setup", "Nothing to connect. Runs in the browser.",
  "Remix ideas", "Rebrand for my agency", "Add a pricing estimator", "Add an AI brand brief helper",
  "Build a website with vibe coding", "Brand & Creative Agency Template",
  "Plan", "Max", "Make changes right away", "No artifacts to show",
  "When Gemini makes an implementation plan, it will show up here. Try asking for a plan in your next prompt.",
  "Download as .zip file", "Standard project archive", "Show in editor", "Copy path", "Download",
  "Types:", "Log", "Sources:", "Dismiss all", "Render Start", "Render End",
  "Secrets", "Share the app", "Default to fullscreen", "Copy link", "Value", "AI Studio Free Tier", "Select key",
  "Show columns", "Created", "Human Eval", "All time", "Last hour", "Success", "Fail",
  "Search grounding", "Computer use", "MCP servers", "File search", "Google maps",
  "No tools found", "Good", "Bad", "Has SI", "No SI", "Clear all filters",
  "Gemini API log settings", "Storage",
  "API request storage enables observability (logs) and server-side state management.",
  "Retention",
  "The oldest logs are automatically deleted on a rolling basis according to the selected retention timeframe below, or sooner if the storage limit is reached.",
  "Delete project logs", "Name your dataset", "Share dataset with Google", "Create a dataset",
  "Adjust harmful response settings", "Truncate response including and after string",
  "Maximum number of tokens in response", "Output format that the model should generate",
  "Background transparency mode for generated images", "Resolution of the generated images",
  "Task for video generation", "Insert images、videos、audio或files", "Insert images、videos或files",
  "Select the audio source for the speech-to-text feature", "Type of the property", "Delete property",
  "Name of the function", "Description of the function", "Delete function declaration",
  "Copy link to app", "Peak requests per minute", "Peak input tokens per minute", "Peak requests per day",
  "View and manage settings", "Choose columns to show or hide.",
  "Create a meal planner that generates weekly grocery lists", "Secret name", "Briefly describe your dataset.",
  "Thoughts", "Thinking", "Thinking...", "Expand to view model thoughts", "Collapse thoughts",
  "Rerun", "Rerun this turn", "Branch from here", "Good response", "Bad response", "Add a turn",
  "Counting tokens...", "Copied to clipboard", "Link copied to clipboard", "Prompt saved",
  "Saved to Drive", "Moved to trash", "Resource has been exhausted (e.g. check quota).",
  "Quota exceeded", "Rate limit exceeded", "API key not valid. Please pass a valid API key.",
  "Blocked by safety settings", "Content blocked",
  // 新增动态正则样本
  "1–2 of 2", "View all 7", "View all 11", "Search 2,000+ voices",
  "55 days (Default)", "28 days", "7 days", "24 hours",
  "Remove filter System Instruction", "Remove filter Date range",
  "Frame rate of the generated video is currently limited to 24fps on Gemini Omni 1.2 Flash",
  "Thought for 4.2 seconds", "Speaker 1"
];

let hit = 0;
const miss = [];
for (const s of samples) {
  const r = translateText(s);
  if (r === null) {
    miss.push(s);
  } else if (r === s) {
    miss.push(`[无变化] ${s}`);
  } else if (!containsChinese(r) && !/\bToken\b/.test(r)) {
    miss.push(`[译文无中文] ${s} -> ${r}`);
  } else {
    hit++;
  }
}

console.log(`命中率: ${hit}/${samples.length} (${((hit / samples.length) * 100).toFixed(1)}%)`);
if (miss.length > 0) {
  reportFailure("样本命中率未达 100%", miss);
} else {
  reportPass(`全部 ${samples.length} 条样本命中且译文有效`);
}

// ==================== 2. 防误伤检查 ====================
const noTranslate = [
  "gemini-3.8-flash",
  "user@example.com",
  "Google AI Studio",
  "Gemini 3.8 Flash",
  "Nano Banana Pro",
  "Lyria 3.5",
  "Google Antigravity",
  "Top K",
  "Top P",
  "Points to consider:",
  "Points to remember",
  "SI",
  "RPM",
  "TPM",
  "RPD",
  "24fps",
  "1080p",
  "gemini-2.5-pro",
  "gemini-4-hydrogen",
  "Ctrl + Enter",
  "Python",
  "TypeScript",
  "REST",
  "JSON",
  "SDK",
  "Markdown",
  // JSON Schema 小写类型关键字、API 专有名词与状态码不得被翻译
  "string",
  "number",
  "integer",
  "boolean",
  "object",
  "enum",
  "GenerateContent API",
  "Interactions API",
  "400 BadRequest",
  "UTC-8"
];

const falsePositive = [];
for (const s of noTranslate) {
  const r = translateText(s);
  if (r !== null) falsePositive.push(`${s} -> ${r}`);
}
if (falsePositive.length > 0) {
  reportFailure("存在误翻译（不应翻而翻了）", falsePositive);
} else {
  reportPass(`防误伤检查通过（${noTranslate.length} 项均返回 null）`);
}

// ==================== 3. 词典完整性检查 ====================
const integrityIssues = [];
const keys = Object.keys(dictionary);
const seenNormalized = new Map();

const ALLOWED_LATIN_VALUES = new Set(["Token"]);
for (const k of keys) {
  const v = dictionary[k];
  if (k !== k.trim()) {
    integrityIssues.push(`key 含首尾空白: ${JSON.stringify(k)}`);
  }
  if (k.length > 360) {
    integrityIssues.push(`key 超过 360 字符 (${k.length}): ${k.slice(0, 40)}...`);
  }
  if (k === v || normalizeKey(k) === normalizeKey(v)) {
    integrityIssues.push(`恒等词条: ${JSON.stringify(k)}`);
  }
  if (!containsChinese(v) && !ALLOWED_LATIN_VALUES.has(v)) {
    integrityIssues.push(`译文不含中文: ${JSON.stringify(k)} -> ${JSON.stringify(v)}`);
  }
  if (v.includes("词元")) {
    integrityIssues.push(`仍包含旧译法“词元”: ${JSON.stringify(k)} -> ${JSON.stringify(v)}`);
  }
  const nk = normalizeKey(k);
  if (seenNormalized.has(nk)) {
    integrityIssues.push(`归一化后重复 key: ${JSON.stringify(seenNormalized.get(nk))} 与 ${JSON.stringify(k)}`);
  } else {
    seenNormalized.set(nk, k);
  }
}

// 核心术语一致性与复合价格行全量汉化断言
try {
  assert.strictEqual(translateText("Tokens"), "Token");
  assert.strictEqual(translateText("Maximum output tokens"), "最大输出 Token 数");
  assert.strictEqual(translateText("Temperature"), "温度 (Temperature)");
  assert.strictEqual(translateText("Grounding with Google Search"), "Google 搜索联网");
  assert.strictEqual(translateText("Thinking summaries"), "思考过程摘要");
  assert.strictEqual(translateText("Dashboard"), "信息中心");
  assert.strictEqual(translateText("Billing"), "结算");
  assert.strictEqual(translateText("Learn more"), "了解详情");
  assert.strictEqual(translateText("Updated"), "已更新");
  assert.strictEqual(translateText("Collapse navigation menu"), "收起导航菜单");
  assert.strictEqual(translateText("32,768 tokens"), "32,768 Token");
  assert.strictEqual(translateText("1,048,576 tokens"), "1,048,576 Token");
  assert.strictEqual(translateText("0 / 1,048,576 tokens"), "0 / 1,048,576 Token");
  assert.strictEqual(translateText("Updated 2 days ago"), "更新于 2 天前");
  assert.strictEqual(translateText("Edited 5 minutes ago"), "编辑于 5 分钟前");
  assert.strictEqual(translateText("Delete \"My Prompt\"?"), "确定要删除“My Prompt”吗？");
  assert.strictEqual(
    translateText("Text, image and video • Input: $0.25 / Output: $1.50"),
    "文本、图片与视频 • 输入：$0.25 / 输出：$1.50"
  );
  assert.strictEqual(
    translateText("Song generation (*Output per song) • Output: $0.10/req"),
    "歌曲生成（*按每首歌曲输出计费） • 输出：$0.10/次请求"
  );
  assert.strictEqual(
    translateText("Input: $0.75 / Output: $3.75 through December 31, 2026"),
    "输入：$0.75 / 输出：$3.75（截至 December 31, 2026）"
  );
  assert.strictEqual(
    translateText("Session: $0.09/min audio, $0.105/min audio + video. Thinking: $1.50 input / $7.50 output per 1M tokens."),
    "会话：音频 $0.09/分钟，音视频 $0.105/分钟。思考：每 100 万 Token 输入 $1.50 / 输出 $7.50。"
  );
  reportPass("官方术语规范与复合计费/动态变量精确断言通过");
} catch (err) {
  reportFailure("术语规范或复合计费/动态变量断言失败", err.message);
}

if (dictMap.size !== keys.length) {
  integrityIssues.push(`dictMap 大小 (${dictMap.size}) 与 dictionary key 数 (${keys.length}) 不一致`);
}

if (integrityIssues.length > 0) {
  reportFailure("词典完整性校验失败", integrityIssues);
} else {
  reportPass(`词典完整性校验通过（共 ${keys.length} 条）`);
}

// ==================== 4. 动态文本效果展示 ====================
console.log("\n动态文本效果:");
[
  "Release date: 9月 2, 2026",
  "Knowledge cut off: 1月 2025",
  "4 months ago",
  "1 – 1 of 1",
  "All context lengths • Input: $0.30 / Output: $2.50",
  "Points to gemini-3.8-flash",
  "Go to step 2",
  "Created 2026年5月4日",
  "Created May 4, 2026",
  "Gemini 4.0 Pro is here"
].forEach((s) => {
  console.log(`  "${s}" -> "${translateText(s)}"`);
});

// ==================== 5. 轻量 Mock DOM 引擎行为测试 ====================
function createMockDom() {
  const ELEMENT_NODE = 1;
  const TEXT_NODE = 3;
  const FILTER_ACCEPT = 1;
  const FILTER_REJECT = 2;
  const FILTER_SKIP = 3;
  const SHOW_ELEMENT = 1;
  const SHOW_TEXT = 4;

  let textWriteCount = 0;
  let attrWriteCount = 0;

  class MockNode {
    constructor(nodeType) {
      this.nodeType = nodeType;
      this.parentNode = null;
      this.childNodes = [];
    }
    get parentElement() {
      return this.parentNode && this.parentNode.nodeType === ELEMENT_NODE
        ? this.parentNode
        : null;
    }
    get isConnected() {
      let cur = this;
      while (cur) {
        if (cur === doc.body) return true;
        cur = cur.parentNode;
      }
      return false;
    }
    appendChild(child) {
      child.parentNode = this;
      this.childNodes.push(child);
      return child;
    }
  }

  class MockText extends MockNode {
    constructor(val) {
      super(TEXT_NODE);
      this._value = val;
    }
    get nodeValue() {
      return this._value;
    }
    set nodeValue(v) {
      textWriteCount++;
      this._value = v;
    }
  }

  class MockElement extends MockNode {
    constructor(tagName, attrs = {}, opts = {}) {
      super(ELEMENT_NODE);
      this.tagName = tagName.toUpperCase();
      this.attrs = { ...attrs };
      this.isContentEditable = Boolean(opts.isContentEditable);
    }
    hasAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attrs, name);
    }
    getAttribute(name) {
      return this.hasAttribute(name) ? this.attrs[name] : null;
    }
    setAttribute(name, val) {
      attrWriteCount++;
      this.attrs[name] = String(val);
    }
    matches(selector) {
      return selector.split(",").some((part) => {
        const s = part.trim();
        if (!s) return false;
        // tag.class (如 td.name-cell / span.model-subtitle)
        const tagClass = s.match(/^([a-zA-Z0-9-]+)\.([a-zA-Z0-9_-]+)$/);
        if (tagClass) {
          if (this.tagName !== tagClass[1].toUpperCase()) return false;
          const cls = this.getAttribute("class") || "";
          return cls.split(/\s+/).includes(tagClass[2]);
        }
        // [attr] / tag[attr="val"] / tag[attr^="prefix"]
        const attrMatch = s.match(/^([a-zA-Z0-9-]+)?\[([a-zA-Z0-9_-]+)(?:(\^?=)"([^"]*)")?\]$/);
        if (attrMatch) {
          const [, reqTag, attrName, op, expected] = attrMatch;
          if (reqTag && this.tagName !== reqTag.toUpperCase()) return false;
          if (!this.hasAttribute(attrName)) return false;
          if (!op) return true;
          const actual = this.getAttribute(attrName) || "";
          return op === "^=" ? actual.startsWith(expected) : actual === expected;
        }
        if (s.startsWith(".")) {
          const cls = this.getAttribute("class") || "";
          return cls.split(/\s+/).includes(s.slice(1));
        }
        return this.tagName === s.toUpperCase();
      });
    }
    querySelectorAll(selector) {
      const results = [];
      const walk = (node) => {
        for (const child of node.childNodes) {
          if (child.nodeType === ELEMENT_NODE) {
            if (child.matches(selector)) results.push(child);
            walk(child);
          }
        }
      };
      walk(this);
      return results;
    }
  }

  const doc = {
    body: null,
    createElement: (tag, attrs, opts) => new MockElement(tag, attrs, opts),
    createTextNode: (val) => new MockText(val),
    createTreeWalker(root, whatToShow, filter) {
      const list = [];
      const visit = (node) => {
        for (const child of node.childNodes) {
          const isEl = child.nodeType === ELEMENT_NODE;
          const isTxt = child.nodeType === TEXT_NODE;
          if (!((isEl && (whatToShow & SHOW_ELEMENT)) || (isTxt && (whatToShow & SHOW_TEXT)))) {
            if (isEl) visit(child);
            continue;
          }
          const decision = filter && filter.acceptNode ? filter.acceptNode(child) : FILTER_ACCEPT;
          if (decision === FILTER_REJECT) continue;
          if (decision === FILTER_ACCEPT) list.push(child);
          if (isEl) visit(child);
        }
      };
      visit(root);
      let idx = -1;
      return {
        nextNode() {
          idx++;
          return idx < list.length ? list[idx] : null;
        }
      };
    }
  };
  doc.body = new MockElement("body");

  class MockMutationObserver {
    constructor(cb) {
      this.cb = cb;
      this.connected = false;
      this.records = [];
    }
    observe() {
      this.connected = true;
    }
    disconnect() {
      this.connected = false;
    }
    takeRecords() {
      const out = this.records;
      this.records = [];
      return out;
    }
  }

  return {
    doc,
    env: {
      document: doc,
      MutationObserver: MockMutationObserver,
      Node: { ELEMENT_NODE, TEXT_NODE },
      NodeFilter: { FILTER_ACCEPT, FILTER_REJECT, FILTER_SKIP, SHOW_ELEMENT, SHOW_TEXT },
      requestAnimationFrame: (cb) => {
        cb();
        return 1;
      },
      cancelAnimationFrame: () => {},
      setTimeout: () => 1,
      clearTimeout: () => {}
    },
    getCounts: () => ({ textWriteCount, attrWriteCount }),
    resetCounts: () => {
      textWriteCount = 0;
      attrWriteCount = 0;
    }
  };
}

try {
  const mock = createMockDom();
  const body = mock.doc.body;

  // 正常 UI 节点（含中英混排日期、尾随空格）
  const releaseEl = mock.doc.createElement("span");
  const releaseText = releaseEl.appendChild(mock.doc.createTextNode("Release date: 9月 2, 2026"));
  body.appendChild(releaseEl);

  const cutoffEl = mock.doc.createElement("span");
  const cutoffText = cutoffEl.appendChild(mock.doc.createTextNode("Knowledge cut off: 1月 2025"));
  body.appendChild(cutoffEl);

  const createdEl = mock.doc.createElement("span");
  const createdText = createdEl.appendChild(mock.doc.createTextNode("Created 2026年5月4日"));
  body.appendChild(createdEl);

  const insertEl = mock.doc.createElement("span");
  const insertText = insertEl.appendChild(mock.doc.createTextNode("Insert: "));
  body.appendChild(insertEl);

  // 恒等/不应翻节点（确认 0 次写入）
  const topKEl = mock.doc.createElement("span");
  const topKText = topKEl.appendChild(mock.doc.createTextNode("Top K"));
  body.appendChild(topKEl);

  const topPEl = mock.doc.createElement("span");
  const topPText = topPEl.appendChild(mock.doc.createTextNode("Top P"));
  body.appendChild(topPEl);

  const agEl = mock.doc.createElement("span");
  const agText = agEl.appendChild(mock.doc.createTextNode("Google Antigravity"));
  body.appendChild(agEl);

  // 应该被跳过的代码块、脚本、样式、图标字体、对话容器、代码编辑器、可编辑节点
  const skipped = [
    ["code", {}, {}, "Error"],
    ["pre", {}, {}, "File"],
    ["script", {}, {}, "New"],
    ["style", {}, {}, "Model"],
    ["mat-icon", {}, {}, "Home"],
    ["span", { class: "google-symbols" }, {}, "Search"],
    ["span", { class: "material-symbols-outlined" }, {}, "Settings"],
    ["ms-cmark-node", {}, {}, "Settings"],
    ["div", { class: "monaco-editor" }, {}, "Type"],
    ["mat-tree", {}, {}, "Files"],
    ["div", {}, { isContentEditable: true }, "Run"],
    // 第二轮新增：用户数据单元格、模型 ID、代码编辑器、日志链接与附件芯片
    ["td", { class: "name-cell" }, {}, "Home"],
    ["td", { class: "cdk-column-Key" }, {}, "Settings"],
    ["td", { class: "cdk-column-Project" }, {}, "Search"],
    ["td", { class: "cdk-column-Input" }, {}, "Input"],
    ["td", { class: "cdk-column-Output" }, {}, "Output"],
    ["td", { class: "cdk-column-Datasets" }, {}, "Datasets"],
    ["td", { class: "cdk-column-System-Instruction" }, {}, "System Instruction"],
    ["button", { "aria-label": "Google 账号：测试" }, {}, "Account"],
    ["span", { class: "model-subtitle" }, {}, "Model"],
    ["span", { "data-test-id": "model-name" }, {}, "Audio"],
    ["ms-text-editor", {}, {}, "Type"],
    ["a", { href: "/logs/abc123" }, {}, "Run"],
    ["ms-file-chip", {}, {}, "Video"]
  ].map(([tag, attrs, opts, text]) => {
    const el = mock.doc.createElement(tag, attrs, opts);
    const inner = mock.doc.createElement("span");
    const txt = inner.appendChild(mock.doc.createTextNode(text));
    el.appendChild(inner);
    body.appendChild(el);
    return { tag, text, txt };
  });

  // placeholder 翻译（普通 input 应翻译，编辑器内 input 应跳过）
  const promptInput = mock.doc.createElement("input", { placeholder: "Enter a prompt" });
  body.appendChild(promptInput);

  const textarea = mock.doc.createElement("textarea", { placeholder: "Add stop..." });
  body.appendChild(textarea);

  // 测试 $ 字符按字面量保留
  const dollarInput = mock.doc.createElement("input", {
    placeholder: "All context lengths • Input: $0.30 / Output: $2.50"
  });
  body.appendChild(dollarInput);

  const editorWrap = mock.doc.createElement("div", { class: "monaco-editor" });
  const editorInput = editorWrap.appendChild(
    mock.doc.createElement("input", { placeholder: "Enter a prompt" })
  );
  body.appendChild(editorWrap);

  // contenteditable 输入框自身的 placeholder 应翻译，但内部文本不翻译
  const ceBox = mock.doc.createElement(
    "div",
    { placeholder: "Make changes, add new features, ask for anything" },
    { isContentEditable: true }
  );
  const ceText = ceBox.appendChild(mock.doc.createTextNode("Run"));
  body.appendChild(ceBox);

  // "New" 上下文消歧：徽章内为 "新"，普通区域为 "新建"
  const badgeWrap = mock.doc.createElement("ms-badge");
  const badgeNew = badgeWrap.appendChild(mock.doc.createElement("span")).appendChild(mock.doc.createTextNode("New"));
  body.appendChild(badgeWrap);

  const envWrap = mock.doc.createElement("div");
  const envNew = envWrap.appendChild(mock.doc.createElement("span")).appendChild(mock.doc.createTextNode("New"));
  body.appendChild(envWrap);

  // th 表头即便带有 cdk-column-* 类名也必须正常汉化（仅跳过 td 数据单元格）
  const thInput = mock.doc.createElement("th", { class: "mat-mdc-header-cell cdk-column-Input" });
  const thInputText = thInput.appendChild(mock.doc.createTextNode("Input"));
  body.appendChild(thInput);

  // 复合内联拆分段落测试 1：Structured outputs 帮助说明（2 个 <a> 拆成 5 段，验证不破坏 <a> 引用且可恢复）
  const schemaHelp = mock.doc.createElement("p");
  const sh1 = schemaHelp.appendChild(mock.doc.createTextNode("Enter an "));
  const shLink1 = schemaHelp.appendChild(mock.doc.createElement("a", { href: "https://ai.google.dev/schema" }));
  const sh2 = shLink1.appendChild(mock.doc.createTextNode("OpenAPI schema object"));
  const sh3 = schemaHelp.appendChild(mock.doc.createTextNode(" to constrain the model output. See the "));
  const shLink2 = schemaHelp.appendChild(mock.doc.createElement("a", { href: "https://ai.google.dev/docs" }));
  const sh4 = shLink2.appendChild(mock.doc.createTextNode("API documentation"));
  const sh5 = schemaHelp.appendChild(mock.doc.createTextNode(" for examples."));
  body.appendChild(schemaHelp);

  // 复合内联拆分段落测试 2：/logs 日志设置说明（内联 <code> 必须原封不动保留）
  const logSettingP = mock.doc.createElement("p");
  const ls1 = logSettingP.appendChild(
    mock.doc.createTextNode(
      "With this disabled, GenerateContent API (standard Gemini API) requests are not stored. To override this, set "
    )
  );
  const lsCode = logSettingP.appendChild(mock.doc.createElement("code"));
  const lsCodeText = lsCode.appendChild(mock.doc.createTextNode("store: true"));
  const ls2 = logSettingP.appendChild(mock.doc.createTextNode(" in the API to opt-in per request."));
  body.appendChild(logSettingP);

  // 复合内联拆分段落测试 3：/apps 首页 5 个逐词动画 <span>
  const heroH1 = mock.doc.createElement("h1");
  const heroSpans = ["Build", "your", "ideas", "with", "Gemini"].map((w) => {
    const sp = heroH1.appendChild(mock.doc.createElement("span"));
    return sp.appendChild(mock.doc.createTextNode(w));
  });
  body.appendChild(heroH1);

  const domEngine = createDomEngine(mock.env);
  domEngine.enable();

  assert.strictEqual(releaseText.nodeValue, "发布日期：9月 2, 2026");
  assert.strictEqual(cutoffText.nodeValue, "知识截止日期：1月 2025");
  assert.strictEqual(createdText.nodeValue, "创建于 2026年5月4日");
  assert.strictEqual(insertText.nodeValue, "插入： ");

  assert.strictEqual(topKText.nodeValue, "Top K");
  assert.strictEqual(topPText.nodeValue, "Top P");
  assert.strictEqual(agText.nodeValue, "Google Antigravity");

  // 验证对恒等节点重复调用产生 0 次写入
  mock.resetCounts();
  domEngine.translateTextNode(topKText);
  domEngine.translateTextNode(topPText);
  domEngine.translateTextNode(agText);
  domEngine.translateDOM(body);
  assert.deepStrictEqual(mock.getCounts(), { textWriteCount: 0, attrWriteCount: 0 });

  // 验证所有受保护容器均未被翻译
  for (const s of skipped) {
    assert.strictEqual(
      s.txt.nodeValue,
      s.text,
      `受保护元素 <${s.tag}> 的文本不应被翻译，实际为: ${s.txt.nodeValue}`
    );
  }

  // 验证 placeholder 行为
  assert.strictEqual(promptInput.getAttribute("placeholder"), "输入提示词");
  assert.strictEqual(textarea.getAttribute("placeholder"), "添加停止...");
  assert.strictEqual(
    dollarInput.getAttribute("placeholder"),
    "所有上下文长度 • 输入：$0.30 / 输出：$2.50"
  );
  assert.strictEqual(editorInput.getAttribute("placeholder"), "Enter a prompt");
  assert.strictEqual(
    ceBox.getAttribute("placeholder"),
    "进行修改、添加新功能或提出任何问题"
  );
  assert.strictEqual(ceText.nodeValue, "Run");
  assert.strictEqual(badgeNew.nodeValue, "新");
  assert.strictEqual(envNew.nodeValue, "新建");
  assert.strictEqual(thInputText.nodeValue, "输入");

  // 验证复合内联拆分段落原地汉化且保留原 DOM 元素引用与 <code> 内容
  assert.strictEqual(sh1.nodeValue, "输入 ");
  assert.strictEqual(sh2.nodeValue, "OpenAPI Schema 对象");
  assert.strictEqual(sh3.nodeValue, " 以约束模型输出格式。示例请参阅 ");
  assert.strictEqual(sh4.nodeValue, "API 文档");
  assert.strictEqual(sh5.nodeValue, "。");
  assert.strictEqual(schemaHelp.childNodes[1], shLink1);
  assert.strictEqual(schemaHelp.childNodes[3], shLink2);

  assert.strictEqual(
    ls1.nodeValue,
    "关闭此项后，系统不会存储 GenerateContent API（标准 Gemini API）请求。如需覆盖此设置，请在 API 请求中设置 "
  );
  assert.strictEqual(lsCodeText.nodeValue, "store: true");
  assert.strictEqual(ls2.nodeValue, " 以按单次请求启用存储。");

  assert.deepStrictEqual(
    heroSpans.map((n) => n.nodeValue),
    ["使用", " Gemini ", "构建", "你的", "想法"]
  );

  // 验证 disable() 恢复原文（含复合拆分段落的所有子文本节点），enable() 重新翻译
  domEngine.disable();
  assert.strictEqual(releaseText.nodeValue, "Release date: 9月 2, 2026");
  assert.strictEqual(insertText.nodeValue, "Insert: ");
  assert.strictEqual(promptInput.getAttribute("placeholder"), "Enter a prompt");
  assert.strictEqual(textarea.getAttribute("placeholder"), "Add stop...");
  assert.strictEqual(sh1.nodeValue, "Enter an ");
  assert.strictEqual(sh2.nodeValue, "OpenAPI schema object");
  assert.strictEqual(sh5.nodeValue, " for examples.");
  assert.deepStrictEqual(
    heroSpans.map((n) => n.nodeValue),
    ["Build", "your", "ideas", "with", "Gemini"]
  );

  domEngine.enable();
  assert.strictEqual(releaseText.nodeValue, "发布日期：9月 2, 2026");
  assert.strictEqual(insertText.nodeValue, "插入： ");
  assert.strictEqual(promptInput.getAttribute("placeholder"), "输入提示词");

  domEngine.stop();
  reportPass("DOM 引擎行为测试通过（日期、死循环防护、容器保护、placeholder、开关恢复）");
} catch (err) {
  reportFailure("DOM 引擎行为测试失败", err.stack || err.message);
}

// ==================== 6. Manifest 校验 ====================
try {
  const manifestPath = path.join(rootDir, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.strictEqual(manifest.manifest_version, 3, "manifest_version 必须为 3");

  const referencedFiles = new Set();
  (manifest.content_scripts || []).forEach((cs) => {
    (cs.js || []).forEach((f) => referencedFiles.add(f));
    (cs.css || []).forEach((f) => referencedFiles.add(f));
  });
  Object.values(manifest.icons || {}).forEach((f) => referencedFiles.add(f));
  if (manifest.action) {
    if (manifest.action.default_popup) referencedFiles.add(manifest.action.default_popup);
    Object.values(manifest.action.default_icon || {}).forEach((f) => referencedFiles.add(f));
  }

  for (const rel of referencedFiles) {
    const abs = path.join(rootDir, rel);
    assert.ok(fs.existsSync(abs), `manifest 引用的文件不存在: ${rel}`);
  }

  const popupHtml = fs.readFileSync(path.join(rootDir, "popup.html"), "utf8");
  assert.ok(!/<script(?![^>]*\bsrc=)/i.test(popupHtml), "popup.html 不得包含内联 <script>（MV3 CSP）");

  reportPass(`manifest.json 校验通过（v${manifest.version}，共校验 ${referencedFiles.size} 个引用文件）`);
} catch (err) {
  reportFailure("manifest.json 校验失败", err.stack || err.message);
}

// ==================== 7. 隐私与敏感信息静态扫描 ====================
function listTextFiles(dir) {
  const skipDirs = new Set([".git", "node_modules"]);
  const binaryExts = new Set([".png", ".jpg", ".jpeg", ".gif", ".ico", ".zip", ".crx", ".pem"]);
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listTextFiles(full));
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if (!binaryExts.has(ext)) out.push(full);
    }
  }
  return out;
}

const privacyIssues = [];
const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const allowedEmailSuffixes = ["@example.com", "@users.noreply.github.com"];
const localPathRe = /(?:[A-Za-z]:\\Users\\|\/Users\/|\/home\/)/;
const apiKeyRe = /(?:AIza[0-9A-Za-z\-_]{35}|ghp_[0-9A-Za-z]{36}|sk-[0-9A-Za-z]{20,})/;

for (const file of listTextFiles(rootDir)) {
  const rel = path.relative(rootDir, file);
  const content = fs.readFileSync(file, "utf8");
  const emails = content.match(emailRe) || [];
  for (const em of emails) {
    if (!allowedEmailSuffixes.some((suf) => em.toLowerCase().endsWith(suf))) {
      privacyIssues.push(`${rel}: 发现疑似真实邮箱 ${em}`);
    }
  }
  if (localPathRe.test(content)) {
    privacyIssues.push(`${rel}: 发现疑似本地用户目录路径`);
  }
  if (apiKeyRe.test(content)) {
    privacyIssues.push(`${rel}: 发现疑似密钥或令牌`);
  }
}

if (privacyIssues.length > 0) {
  reportFailure("隐私静态扫描发现问题", privacyIssues);
} else {
  reportPass("隐私静态扫描通过（未发现真实邮箱、本地路径或密钥）");
}

if (failed) {
  console.error("\n测试存在失败项。");
  process.exit(1);
}
console.log("\n全部测试通过！");
