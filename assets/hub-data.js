/* Digital Infohub — unified content registry for the personalized hub.
   One record per real page: id, title, category, tags, description, action
   label, url, badge and verified highlights. Hand-checked against the pages
   themselves; do not claim features here that a page does not implement. */
window.DIH_HUB_DATA = {
 "version": 1,
 "updated": "2026-12-15",
 "boxes": [
  {
   "id": "utility",
   "label": "Everyday Utilities & Calculators",
   "icon": "🧾",
   "blurb": "Invoices, converters, notes, tasks, timers — the paperwork of a normal week.",
   "match": [
    "utility"
   ]
  },
  {
   "id": "creative",
   "label": "Creative Studio",
   "icon": "🎨",
   "blurb": "LayerShop photo editing, MIDI, spectrogram music, animation, icons.",
   "match": [
    "creative"
   ]
  },
  {
   "id": "guide",
   "label": "Plain-Language Guides",
   "icon": "🧠",
   "blurb": "Jargon-free explainers on AI, security, chips and everyday tech.",
   "match": [
    "guide"
   ]
  },
  {
   "id": "news",
   "label": "Tech News & Live Markets",
   "icon": "📰",
   "blurb": "Daily briefings, AI and hardware updates, market snapshots.",
   "match": [
    "news",
    "markets"
   ]
  },
  {
   "id": "japan",
   "label": "Japan Desk (たび組)",
   "icon": "🧳",
   "blurb": "Yen trip budgeter, travel benchmarks, packing checklists, Japanese helpers.",
   "match": [
    "japan"
   ]
  },
  {
   "id": "games",
   "label": "Games & WebXR Worlds",
   "icon": "🎮",
   "blurb": "Pixel Palace arcade plus immersive 3D, VR and AR spaces.",
   "match": [
    "games",
    "xr"
   ]
  },
  {
   "id": "dev",
   "label": "Power-User & Dev Tools",
   "icon": "⌨️",
   "blurb": "Terminal Mode, SEO previews, JSON and HTML utilities.",
   "match": [
    "dev"
   ]
  },
  {
   "id": "community",
   "match": [
    "community"
   ],
   "label": "Community & chat",
   "blurb": "Showcase, questions, live lounge",
   "icon": "💬"
  }
 ],
 "interests": [
  {
   "id": "ai-tools",
   "label": "AI & Smart Tools",
   "icon": "✨"
  },
  {
   "id": "design",
   "label": "Design & Photo Editing",
   "icon": "🖌️"
  },
  {
   "id": "music",
   "label": "Music & Audio Making",
   "icon": "🎧"
  },
  {
   "id": "money",
   "label": "Freelancing & Money",
   "icon": "💸"
  },
  {
   "id": "japan",
   "label": "Japan Travel & Culture",
   "icon": "🗾"
  },
  {
   "id": "gaming",
   "label": "Gaming & 3D Worlds",
   "icon": "🕹️"
  },
  {
   "id": "coding",
   "label": "Web Building & Coding",
   "icon": "⌨️"
  },
  {
   "id": "privacy",
   "label": "Privacy & Security",
   "icon": "🔐"
  },
  {
   "id": "life-hacks",
   "label": "Everyday Life Hacks",
   "icon": "🧰"
  },
  {
   "id": "gadgets",
   "label": "Gadgets & Tech News",
   "icon": "📱"
  }
 ],
 "categories": {
  "utility": {
   "label": "Everyday utility",
   "icon": "🧰"
  },
  "creative": {
   "label": "Creative Studio",
   "icon": "🎨"
  },
  "dev": {
   "label": "Dev tool",
   "icon": "⌨️"
  },
  "japan": {
   "label": "Japan Desk",
   "icon": "🗾"
  },
  "guide": {
   "label": "Guide",
   "icon": "🧠"
  },
  "games": {
   "label": "Game",
   "icon": "🎮"
  },
  "xr": {
   "label": "WebXR",
   "icon": "🥽"
  },
  "news": {
   "label": "Briefing",
   "icon": "📰"
  },
  "markets": {
   "label": "Markets",
   "icon": "📈"
  }
 },
 "accents": [
  {
   "hex": "#22d3ee",
   "label": "Electric Cyan"
  },
  {
   "hex": "#10b981",
   "label": "Emerald"
  },
  {
   "hex": "#8b5cf6",
   "label": "Violet"
  },
  {
   "hex": "#fb7185",
   "label": "Warm Coral"
  },
  {
   "hex": "#f43f5e",
   "label": "Rose"
  },
  {
   "hex": "#f59e0b",
   "label": "Amber"
  },
  {
   "hex": "#a3e635",
   "label": "Lime"
  }
 ],
 "items": [
  {
   "id": "invoice",
   "title": "Invoice Generator",
   "category": "utility",
   "tags": [
    "money",
    "life-hacks"
   ],
   "description": "Freelance invoices with line items, VAT/GST or sales tax, discounts and payment terms.",
   "actionLabel": "Open Tool",
   "url": "/software/invoice",
   "badge": "🧾",
   "highlights": [
    "VAT/GST or sales tax lines with discounts",
    "Print or save as PDF from the browser dialog",
    "No signup, nothing uploaded"
   ]
  },
  {
   "id": "resume",
   "title": "Résumé Builder",
   "category": "utility",
   "tags": [
    "money",
    "life-hacks"
   ],
   "description": "ATS-friendly CV with live preview, print-to-PDF and plain-text export.",
   "actionLabel": "Open Tool",
   "url": "/software/resume",
   "badge": "📄",
   "highlights": [
    "One column, no tables — easier for parsers",
    "Print to PDF in the browser",
    "Copy as plain text"
   ]
  },
  {
   "id": "calculator",
   "title": "Calculator",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "A fast browser calculator with a keypad you can drive from the keyboard.",
   "actionLabel": "Open Tool",
   "url": "/software/calculator",
   "badge": "🧮",
   "highlights": [
    "Runs locally in your browser",
    "Free, no signup or install"
   ]
  },
  {
   "id": "converter",
   "title": "Unit Converter",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "Convert length, weight, temperature and more without leaving the tab.",
   "actionLabel": "Open Tool",
   "url": "/software/converter",
   "badge": "📐",
   "highlights": [
    "Runs locally in your browser",
    "Free, no signup or install"
   ]
  },
  {
   "id": "loan",
   "title": "Loan & Mortgage Calculator",
   "category": "utility",
   "tags": [
    "money"
   ],
   "description": "Monthly payment, total interest and a full amortisation schedule with CSV export.",
   "actionLabel": "Open Tool",
   "url": "/software/loan",
   "badge": "🏦",
   "highlights": [
    "Amortisation schedule you can export as CSV",
    "Extra-payment comparison",
    "Free and private"
   ]
  },
  {
   "id": "timezone",
   "title": "Meeting Planner Across Time Zones",
   "category": "utility",
   "tags": [
    "life-hacks",
    "money"
   ],
   "description": "Compare working hours across cities on one grid and copy a meeting time that works.",
   "actionLabel": "Open Tool",
   "url": "/software/timezone",
   "badge": "🌍",
   "highlights": [
    "Working-hours grid across cities",
    "Daylight saving handled automatically",
    "Copy the meeting time"
   ]
  },
  {
   "id": "calendar",
   "title": "Calendar App",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "A clean month planner with events stored locally in your browser.",
   "actionLabel": "Open Tool",
   "url": "/software/calendar",
   "badge": "📅",
   "highlights": [
    "Events saved on your device",
    "Month-by-month browsing",
    "No account required"
   ]
  },
  {
   "id": "todo",
   "title": "To-Do List App",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "A fast task list with filters that saves in your browser, no sync or account.",
   "actionLabel": "Open Tool",
   "url": "/software/todo",
   "badge": "✅",
   "highlights": [
    "Add, complete, filter and clear tasks",
    "Saves locally on your device",
    "No account or sync"
   ]
  },
  {
   "id": "task-timer",
   "title": "Task Timer",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "Time-box each task, run a countdown and get a sound when the box ends.",
   "actionLabel": "Open Tool",
   "url": "/software/task-timer",
   "badge": "⏱️",
   "highlights": [
    "Per-task time boxes with a countdown",
    "Sound when the timer ends",
    "Saves on your device"
   ]
  },
  {
   "id": "travel-planner",
   "title": "Travel Planner",
   "category": "utility",
   "tags": [
    "life-hacks",
    "japan"
   ],
   "description": "Plan each day, keep the budget honest and pack without forgetting anything.",
   "actionLabel": "Open Tool",
   "url": "/software/travel-planner",
   "badge": "🗺️",
   "highlights": [
    "Day-by-day itinerary and budget",
    "Packing checklist",
    "Everything stays in this browser"
   ]
  },
  {
   "id": "image-compressor",
   "title": "Image Compressor",
   "category": "utility",
   "tags": [
    "design",
    "life-hacks"
   ],
   "description": "Shrink JPG, PNG and WebP locally with quality, format and width controls.",
   "actionLabel": "Open Tool",
   "url": "/software/image-compressor",
   "badge": "🗜️",
   "highlights": [
    "Compare file sizes before downloading",
    "Batch friendly",
    "Images never leave your device"
   ]
  },
  {
   "id": "tuner",
   "title": "Instrument Tuner",
   "category": "creative",
   "tags": ["design"],
   "description": "Tune a guitar, violin or voice with the microphone: note, cents and an adjustable reference pitch.",
   "actionLabel": "Open Tool",
   "url": "/software/tuner",
   "badge": "🎸",
   "highlights": ["Note and cents in real time", "A4 430–450 Hz", "Microphone audio stays in the tab"]
  },
  {
   "id": "palette-studio",
   "title": "Palette Studio",
   "category": "creative",
   "tags": ["design"],
   "description": "Pull a five-colour palette from any photo and turn two colours into copy-ready CSS.",
   "actionLabel": "Open Tool",
   "url": "/software/palette-studio",
   "badge": "🎨",
   "highlights": ["Palette from a local image", "Copy HEX or CSS", "Nothing is uploaded"]
  },
  {
   "id": "writing-prompts",
   "title": "Writing Prompts",
   "category": "creative",
   "tags": ["design"],
   "description": "Generate story, brand, essay, journal and moodboard prompts, then keep the good ones.",
   "actionLabel": "Open Tool",
   "url": "/software/writing-prompts",
   "badge": "✍️",
   "highlights": ["Five shelves and five tones", "Shortlist saved on this device", "Copy any prompt"]
  },
  {
   "id": "image-converter",
   "title": "Image Converter",
   "category": "utility",
   "tags": ["design", "life-hacks"],
   "description": "Convert JPG, PNG, WebP and AVIF locally, with quality and width controls and no upload.",
   "actionLabel": "Open Tool",
   "url": "/software/image-converter",
   "badge": "🔄",
   "highlights": ["PNG, JPEG and WebP output", "Batch conversion", "EXIF removed by re-encoding"]
  },
  {
   "id": "webp-to-png",
   "title": "WebP to PNG Converter",
   "category": "utility",
   "tags": [
    "design"
   ],
   "description": "Batch-convert WebP images to PNG with previews, no upload step.",
   "actionLabel": "Open Tool",
   "url": "/software/webp-to-png",
   "badge": "🔄",
   "highlights": [
    "Batch conversion with previews",
    "Nothing is uploaded",
    "Free, no signup"
   ]
  },
  {
   "id": "pdf-toolbox",
   "title": "PDF Toolbox",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "Merge, split and genuinely compress PDFs in the browser, with no upload.",
   "actionLabel": "Open Tool",
   "url": "/software/pdf-toolbox",
   "badge": "📚",
   "highlights": [
    "Merge several PDFs into one",
    "Split by page or range",
    "Re-encodes to shrink large files"
   ]
  },
  {
   "id": "qr-code-generator",
   "title": "QR Code Generator",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "Make a QR code for any link or text, with size and error-correction control.",
   "actionLabel": "Open Tool",
   "url": "/software/qr-code-generator",
   "badge": "🔳",
   "highlights": [
    "Choose size and error correction",
    "Download a sharp PNG",
    "No signup"
   ]
  },
  {
   "id": "password",
   "title": "Password Generator",
   "category": "utility",
   "tags": [
    "privacy",
    "life-hacks"
   ],
   "description": "Secure random passwords generated locally, never sent anywhere.",
   "actionLabel": "Open Tool",
   "url": "/software/password",
   "badge": "🔐",
   "highlights": [
    "Generated locally in the browser",
    "Length and character options",
    "Nothing is transmitted"
   ]
  },
  {
   "id": "screen-recorder",
   "title": "Screen Recorder",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "Record your screen, a window, a tab or your camera and download a WebM.",
   "actionLabel": "Open Tool",
   "url": "/software/screen-recorder",
   "badge": "🎥",
   "highlights": [
    "Screen, window, tab or camera",
    "Optional microphone and live timer",
    "WebM download, nothing uploaded"
   ]
  },
  {
   "id": "text-to-speech",
   "title": "Text to Speech",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "Read any text aloud with your device voices, speed and pitch controls.",
   "actionLabel": "Open Tool",
   "url": "/software/text-to-speech",
   "badge": "🔊",
   "highlights": [
    "Uses your device speech voices",
    "The spoken sentence is highlighted",
    "Runs in the tab"
   ]
  },
  {
   "id": "typing-test",
   "title": "Typing Speed Test",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "Measure words per minute and accuracy over 15, 30 or 60 seconds.",
   "actionLabel": "Open Tool",
   "url": "/software/typing-test",
   "badge": "⌨️",
   "highlights": [
    "Live WPM and accuracy",
    "15, 30 and 60 second runs",
    "Works on any keyboard"
   ]
  },
  {
   "id": "word-counter",
   "title": "Word Counter",
   "category": "utility",
   "tags": [
    "guides",
    "life-hacks"
   ],
   "description": "Word and character counts, reading time, keyword density and readability.",
   "actionLabel": "Open Tool",
   "url": "/software/word-counter",
   "badge": "📝",
   "highlights": [
    "Reading and speaking time estimates",
    "Keyword density and sentence length",
    "Flesch readability score"
   ]
  },
  {
   "id": "save-money-assistant",
   "title": "Save Money Assistant",
   "category": "utility",
   "tags": [
    "money",
    "life-hacks"
   ],
   "description": "Enter income and outgoings, see the gap and get realistic savings targets.",
   "actionLabel": "Open Tool",
   "url": "/software/save-money-assistant",
   "badge": "💰",
   "highlights": [
    "Income versus outgoings breakdown",
    "Suggestions based on your own numbers",
    "Free and private"
   ]
  },
  {
   "id": "marketing-assistant",
   "title": "Marketing Assistant",
   "category": "utility",
   "tags": [
    "money",
    "ai-tools"
   ],
   "description": "Describe your product and get headline, caption, email and CTA options.",
   "actionLabel": "Open Tool",
   "url": "/software/marketing-assistant",
   "badge": "📣",
   "highlights": [
    "Headlines, captions and email subjects",
    "Launch checklist you can copy",
    "Runs in the browser"
   ]
  },
  {
   "id": "kayakmeocean",
   "title": "KayakMe Ocean",
   "category": "utility",
   "tags": [
    "ai-tools",
    "life-hacks"
   ],
   "description": "A chat-style AI helper page that runs in the browser via Pollinations AI.",
   "actionLabel": "Open Tool",
   "url": "/software/kayakmeocean",
   "badge": "🛶",
   "highlights": [
    "Chat interface with prompt hints",
    "Needs a network connection for replies",
    "No signup"
   ]
  },
  {
   "id": "savesmart",
   "title": "SaveSmartGPT",
   "category": "utility",
   "tags": [
    "money",
    "ai-tools"
   ],
   "description": "Chat-style money helper built on the shared Pollinations AI chat shell.",
   "actionLabel": "Open Tool",
   "url": "/software/savesmart",
   "badge": "💸",
   "highlights": [
    "Chat interface with prompt hints",
    "Needs a network connection for replies",
    "No signup"
   ]
  },
  {
   "id": "taskygpt",
   "title": "TaskyGPT",
   "category": "utility",
   "tags": [
    "life-hacks",
    "ai-tools"
   ],
   "description": "Chat-style task helper built on the shared Pollinations AI chat shell.",
   "actionLabel": "Open Tool",
   "url": "/software/taskygpt",
   "badge": "🗒️",
   "highlights": [
    "Chat interface with prompt hints",
    "Needs a network connection for replies",
    "No signup"
   ]
  },
  {
   "id": "infohubgpt",
   "title": "InfohubGPT",
   "category": "utility",
   "tags": [
    "ai-tools",
    "guides"
   ],
   "description": "The site's AI chat guide, built on the shared Pollinations AI chat shell.",
   "actionLabel": "Open Tool",
   "url": "/software/infohubgpt",
   "badge": "🤖",
   "highlights": [
    "Chat interface with prompt hints",
    "Needs a network connection for replies",
    "No signup"
   ]
  },
  {
   "id": "cookinstep",
   "title": "CookinStepGPT",
   "category": "utility",
   "tags": [
    "life-hacks",
    "ai-tools"
   ],
   "description": "Chat-style cooking helper built on the shared Pollinations AI chat shell.",
   "actionLabel": "Open Tool",
   "url": "/software/cookinstep",
   "badge": "🍳",
   "highlights": [
    "Chat interface with prompt hints",
    "Needs a network connection for replies",
    "No signup"
   ]
  },
  {
   "id": "digi",
   "title": "Digi, the Site Guide",
   "category": "utility",
   "tags": [
    "ai-tools",
    "guides"
   ],
   "description": "Ask Digi where to start and it points you to the right tool or guide.",
   "actionLabel": "Open Tool",
   "url": "/digi",
   "badge": "✨",
   "highlights": [
    "Answers in your own words",
    "Points to the matching guide or tool",
    "Free, no account"
   ]
  },
  {
   "id": "expense-tracker",
   "title": "Expense Tracker",
   "category": "utility",
   "tags": [
    "money",
    "life-hacks"
   ],
   "description": "Track spending and stay on budget with a private browser tool.",
   "actionLabel": "Open Tool",
   "url": "/expense-tracker",
   "badge": "💳",
   "highlights": [
    "No signup or install",
    "Data stays in your browser",
    "Free"
   ]
  },
  {
   "id": "pomodoro",
   "title": "Pomodoro Timer",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "Focused work-and-break cycles with a timer that runs in the tab.",
   "actionLabel": "Open Tool",
   "url": "/pomodoro",
   "badge": "🍅",
   "highlights": [
    "Work and break intervals",
    "Runs in the browser",
    "No account"
   ]
  },
  {
   "id": "quick-notes",
   "title": "Quick Notes",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "Auto-saving notes that live in your browser with no account needed.",
   "actionLabel": "Open Tool",
   "url": "/tool-quick-notes",
   "badge": "🗒️",
   "highlights": [
    "Saves as you type",
    "Stored locally, no account",
    "Free, no install"
   ]
  },
  {
   "id": "task-manager",
   "title": "Task Manager",
   "category": "utility",
   "tags": [
    "life-hacks"
   ],
   "description": "A fast, offline-friendly task manager for a straightforward to-do list.",
   "actionLabel": "Open Tool",
   "url": "/tool-task-manager",
   "badge": "📋",
   "highlights": [
    "Add, tick off and remove tasks",
    "Saves locally in your browser",
    "No signup"
   ]
  },
  {
   "id": "layershop",
   "title": "LayerShop Photo Editor",
   "category": "creative",
   "tags": [
    "design"
   ],
   "description": "Layer-based photo editor with brushes, shapes, text, blend modes and filters.",
   "actionLabel": "Launch Studio",
   "url": "/software/layershop",
   "badge": "🎨",
   "highlights": [
    "Layers with opacity and blend modes",
    "Brushes, shapes, text and adjustments",
    "Undo history and PNG export"
   ]
  },
  {
   "id": "pixel-studio",
   "title": "Pixel Studio",
   "category": "creative",
   "tags": [
    "design",
    "gaming"
   ],
   "description": "Pixel art and sprite editor with a snapping grid, mirror mode and palette.",
   "actionLabel": "Launch Studio",
   "url": "/software/pixel-studio",
   "badge": "👾",
   "highlights": [
    "Grid snapping and mirror mode",
    "Bucket fill and palette",
    "PNG export at 1x or 8x"
   ]
  },
  {
   "id": "animate-studio",
   "title": "Animate Studio",
   "category": "creative",
   "tags": [
    "design"
   ],
   "description": "Frame-by-frame animation with layers, onion skin and playback tools.",
   "actionLabel": "Launch Studio",
   "url": "/software/animate-studio",
   "badge": "🎞️",
   "highlights": [
    "Layers, frames and onion skin",
    "Playback while you draw",
    "Export animated WebM or a sprite sheet PNG"
   ]
  },
  {
   "id": "spectrogram-studio",
   "title": "Spectrogram Music Maker",
   "category": "creative",
   "tags": [
    "music"
   ],
   "description": "Paint on a spectrogram and hear it become sound, then export a WAV.",
   "actionLabel": "Launch Studio",
   "url": "/software/spectrogram-studio",
   "badge": "🎛️",
   "highlights": [
    "Draw tones, snap to a scale, loop the pattern",
    "Upload a track to trace its spectrum",
    "Export a WAV"
   ]
  },
  {
   "id": "midi-sequencer",
   "title": "MIDI Sequencer",
   "category": "creative",
   "tags": [
    "music"
   ],
   "description": "Piano roll with synth playback, .mid import and a real .mid download.",
   "actionLabel": "Launch Studio",
   "url": "/software/midi-sequencer",
   "badge": "🎹",
   "highlights": [
    "Write notes on a piano roll",
    "Import a .mid from any DAW",
    "Download a standard .mid (format 0)"
   ]
  },
  {
   "id": "drum-machine",
   "title": "Drum Machine",
   "category": "creative",
   "tags": [
    "music"
   ],
   "description": "Eight-track, 16-step beat maker with synth voices or your own samples.",
   "actionLabel": "Launch Studio",
   "url": "/software/drum-machine",
   "badge": "🥁",
   "highlights": [
    "8 tracks by 16 steps",
    "Built-in voices or load WAV samples",
    "Loop, swing and export WAV"
   ]
  },
  {
   "id": "synth-lab",
   "title": "Synth Lab",
   "category": "creative",
   "tags": [
    "music"
   ],
   "description": "Two-oscillator synth with filter, ADSR, LFO and playable keyboard.",
   "actionLabel": "Launch Studio",
   "url": "/software/synth-lab",
   "badge": "🎹",
   "highlights": [
    "Two oscillators, filter, ADSR and LFO",
    "Play with computer keys",
    "Record a phrase and export WAV"
   ]
  },
  {
   "id": "chord-finder",
   "title": "Chord Finder",
   "category": "creative",
   "tags": [
    "music"
   ],
   "description": "Pick a root and chord type to see notes, intervals and the keyboard shape.",
   "actionLabel": "Launch Studio",
   "url": "/software/chord-finder",
   "badge": "🎼",
   "highlights": [
    "Notes, intervals and keyboard shape",
    "Click keys for a reverse lookup",
    "Hear the chord played"
   ]
  },
  {
   "id": "gradient-studio",
   "title": "Gradient Studio",
   "category": "creative",
   "tags": [
    "design",
    "coding"
   ],
   "description": "Three-stop CSS gradients with palette generation and PNG export.",
   "actionLabel": "Launch Studio",
   "url": "/software/gradient-studio",
   "badge": "🌈",
   "highlights": [
    "Linear or radial, any angle",
    "Copy the CSS or download a 1200x630 PNG",
    "Complementary, analogous and triadic palettes"
   ]
  },
  {
   "id": "icon-forge",
   "title": "Icon Forge",
   "category": "creative",
   "tags": [
    "design",
    "coding"
   ],
   "description": "Turn an image, emoji or letter into a full favicon and app icon set.",
   "actionLabel": "Launch Studio",
   "url": "/software/icon-forge",
   "badge": "🔷",
   "highlights": [
    "16, 32, 180, 192 and 512 pixel sizes",
    "Favicon, Apple touch icon and manifest ready",
    "Download the whole set at once"
   ]
  },
  {
   "id": "graphic-design",
   "title": "Graphic Design Tool",
   "category": "creative",
   "tags": [
    "design"
   ],
   "description": "Build a poster, social graphic or diagram with text, shapes and layers.",
   "actionLabel": "Launch Studio",
   "url": "/software/graphic-design",
   "badge": "🖌️",
   "highlights": [
    "Text and shapes you drag into place",
    "Reorder layers",
    "Export a clean PNG"
   ]
  },
  {
   "id": "business-card",
   "title": "Business Card Maker",
   "category": "creative",
   "tags": [
    "design",
    "money"
   ],
   "description": "Live business card preview with accent colour and high-resolution PNG.",
   "actionLabel": "Launch Studio",
   "url": "/software/business-card",
   "badge": "💳",
   "highlights": [
    "Card updates live as you type",
    "High-resolution PNG download",
    "Share straight from your phone"
   ]
  },
  {
   "id": "font-maker",
   "title": "Font Maker",
   "category": "creative",
   "tags": [
    "design"
   ],
   "description": "Type specimen and poster headline maker with transparent PNG export.",
   "actionLabel": "Launch Studio",
   "url": "/software/font-maker",
   "badge": "🔤",
   "highlights": [
    "Type your phrase and tune the type",
    "Crisp PNG download",
    "Transparent background option"
   ]
  },
  {
   "id": "scrapbook",
   "title": "Digital Scrapbook",
   "category": "creative",
   "tags": [
    "design",
    "life-hacks"
   ],
   "description": "Arrange photos and captions on a paper-style page and export it.",
   "actionLabel": "Launch Studio",
   "url": "/software/scrapbook",
   "badge": "📔",
   "highlights": [
    "Drop in photos and write captions",
    "Paper-style page layout",
    "High-resolution PNG export"
   ]
  },
  {
   "id": "color-picker",
   "title": "Hex Colour Picker",
   "category": "creative",
   "tags": [
    "design",
    "coding"
   ],
   "description": "Pick a colour and copy HEX, RGB, HSL or CMYK, with harmonies and contrast.",
   "actionLabel": "Launch Studio",
   "url": "/software/color-picker",
   "badge": "🎨",
   "highlights": [
    "HEX, RGB, HSL and CMYK in one click",
    "Shades, tints and harmonies",
    "WCAG contrast checks"
   ]
  },
  {
   "id": "ascii-art",
   "title": "Image to ASCII Art",
   "category": "creative",
   "tags": [
    "design"
   ],
   "description": "Turn a photo into text art in colour or monochrome and download a PNG.",
   "actionLabel": "Launch Studio",
   "url": "/software/ascii-art",
   "badge": "🔡",
   "highlights": [
    "Width, character set and contrast controls",
    "Full colour or clean monochrome",
    "Transparent PNG download, image read locally"
   ]
  },
  {
   "id": "buildengine",
   "title": "Build Engine",
   "category": "dev",
   "tags": [
    "coding",
    "ai-tools"
   ],
   "description": "Chat-style build helper on the shared Pollinations AI chat shell.",
   "actionLabel": "Open Tool",
   "url": "/software/buildengine",
   "badge": "🏗️",
   "highlights": [
    "Chat interface with prompt hints",
    "Needs a network connection for replies",
    "No signup"
   ]
  },
  {
   "id": "json",
   "title": "JSON Formatter",
   "category": "dev",
   "tags": [
    "coding"
   ],
   "description": "Format and validate JSON in the browser with instant output.",
   "actionLabel": "Open Tool",
   "url": "/software/json",
   "badge": "🧩",
   "highlights": [
    "Formats and validates JSON locally",
    "Nothing is uploaded",
    "Free, no signup"
   ]
  },
  {
   "id": "markdown",
   "title": "Markdown Preview",
   "category": "dev",
   "tags": [
    "coding"
   ],
   "description": "Write Markdown and see the rendered result, then copy the HTML.",
   "actionLabel": "Open Tool",
   "url": "/software/markdown",
   "badge": "📄",
   "highlights": [
    "Live rendered preview",
    "Copy the generated HTML",
    "Runs locally"
   ]
  },
  {
   "id": "html-coder",
   "title": "HTML Coder",
   "category": "dev",
   "tags": [
    "coding"
   ],
   "description": "Write or paste a page, preview it in a sandbox and download the .html file.",
   "actionLabel": "Open Tool",
   "url": "/software/html-coder",
   "badge": "🧑‍💻",
   "highlights": [
    "Sandboxed live preview",
    "Download a ready-to-open .html file",
    "No account or build step"
   ]
  },
  {
   "id": "seo-preview",
   "title": "SEO & Social Preview",
   "category": "dev",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "See a page as Google and social cards will, with length and pixel checks.",
   "actionLabel": "Open Tool",
   "url": "/software/seo-preview",
   "badge": "🔎",
   "highlights": [
    "Live SERP preview with pixel and length checks",
    "Open Graph card preview",
    "Copy-ready meta tags and JSON-LD"
   ]
  },
  {
   "id": "regex-tester",
   "title": "Regex Tester & Explainer",
   "category": "dev",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "Test a regular expression with live highlighting, capture groups and a plain-English explanation of every token.",
   "actionLabel": "Open Tool",
   "url": "/software/regex-tester",
   "badge": "🧪",
   "highlights": [
    "Live match highlighting and capture groups",
    "Token-by-token plain-English explanation",
    "Replace preview with a ready-made pattern library"
   ]
  },
  {
   "id": "contrast-checker",
   "title": "Color Palette & Contrast Checker",
   "category": "creative",
   "tags": [
    "design",
    "coding"
   ],
   "description": "Build a five-colour palette with harmonies, then check WCAG 2.1 contrast ratios and copy CSS variables.",
   "actionLabel": "Open Tool",
   "url": "/software/contrast-checker",
   "badge": "◐",
   "highlights": [
    "Five-colour palette with colour harmonies",
    "WCAG AA and AAA checks for text and UI",
    "Copy HEX, CSS variables and accessible fixes"
   ]
  },
  {
   "id": "compound-interest",
   "title": "Compound Interest Calculator",
   "category": "utility",
   "tags": [
    "money",
    "life-hacks"
   ],
   "description": "Project savings growth with monthly contributions, a chart, yearly table and CSV export.",
   "actionLabel": "Open Tool",
   "url": "/software/compound-interest",
   "badge": "📈",
   "highlights": [
    "Growth chart plus year-by-year breakdown",
    "Effective annual rate and contribution increase",
    "Copy a summary or download CSV"
   ]
  },
  {
   "id": "barcode-generator",
   "title": "Barcode Generator",
   "category": "utility",
   "tags": [
    "life-hacks",
    "design"
   ],
   "description": "Make Code 128 and EAN-13 barcodes with live preview and SVG or PNG download.",
   "actionLabel": "Open Tool",
   "url": "/software/barcode-generator",
   "badge": "🏷️",
   "highlights": [
    "Code 128 with automatic mod 103 checksum",
    "EAN-13 check digit added or validated",
    "Download SVG for print or PNG for screens"
   ]
  },
  {
   "id": "terminal",
   "title": "Terminal Mode",
   "category": "dev",
   "tags": [
    "coding"
   ],
   "description": "A working shell over the whole site: ls, cd, cat, top and ask.",
   "actionLabel": "Open Tool",
   "url": "/terminal",
   "badge": "⌨️",
   "highlights": [
    "Browse the site with ls, cd and cat",
    "ask sends a question to the guide",
    "Keyboard only, no install"
   ]
  },
  {
   "id": "rirekisho",
   "title": "履歴書メーカー",
   "category": "japan",
   "tags": [
    "japan",
    "life-hacks"
   ],
   "description": "Fill in a JIS-format Japanese resume and print it or save as PDF.",
   "actionLabel": "Open Desk",
   "url": "/software/rirekisho",
   "badge": "🖋️",
   "highlights": [
    "JIS layout with education and work history",
    "Print or save as PDF, copy as text",
    "Draft wording for the motivation section"
   ]
  },
  {
   "id": "seikyusho",
   "title": "請求書メーカー",
   "category": "japan",
   "tags": [
    "japan",
    "money"
   ],
   "description": "Qualified Japanese invoices with registration number, 10%/8% tax and withholding.",
   "actionLabel": "Open Desk",
   "url": "/software/seikyusho",
   "badge": "🧾",
   "highlights": [
    "Qualified invoice registration number",
    "10% and 8% consumption tax",
    "Withholding tax, print and PDF"
   ]
  },
  {
   "id": "tedori",
   "title": "手取り計算",
   "category": "japan",
   "tags": [
    "japan",
    "money"
   ],
   "description": "Estimate take-home pay from salary, age and dependants, with a deduction breakdown.",
   "actionLabel": "Open Desk",
   "url": "/software/tedori",
   "badge": "💴",
   "highlights": [
    "Social insurance, income and resident tax",
    "Monthly take-home and take-home rate",
    "Deduction breakdown shown"
   ]
  },
  {
   "id": "furusato",
   "title": "ふるさと納税 限度額シミュレーター",
   "category": "japan",
   "tags": [
    "japan",
    "money"
   ],
   "description": "Find the donation ceiling that keeps your out-of-pocket cost at 2,000 yen.",
   "actionLabel": "Open Desk",
   "url": "/software/furusato",
   "badge": "🎁",
   "highlights": [
    "Upper limit from salary and household",
    "Income and resident tax deduction breakdown",
    "One-stop exception conditions"
   ]
  },
  {
   "id": "kakutei",
   "title": "確定申告チェックリスト",
   "category": "japan",
   "tags": [
    "japan",
    "money"
   ],
   "description": "Answer a few questions to see whether you must file and which documents you need.",
   "actionLabel": "Open Desk",
   "url": "/software/kakutei",
   "badge": "🗂️",
   "highlights": [
    "30-second filing check",
    "Documents and expense guidance",
    "Deadline timeline"
   ]
  },
  {
   "id": "tabikumi",
   "title": "たび組 Travel Planner",
   "category": "japan",
   "tags": [
    "japan",
    "life-hacks"
   ],
   "description": "Yen-based overseas trip planner: budget, exchange rate, airfare, hotels and packing.",
   "actionLabel": "Open Desk",
   "url": "/software/tabikumi",
   "badge": "🧳",
   "highlights": [
    "Budget calculated in yen",
    "Exchange-rate and airfare benchmarks",
    "Packing checklist and rule-based helper Michi"
   ]
  },
  {
   "id": "marketlens",
   "title": "MarketLens",
   "category": "markets",
   "tags": [
    "markets",
    "ai-tools"
   ],
   "description": "Chat-style market helper page built on the shared Pollinations AI chat shell.",
   "actionLabel": "Track Markets",
   "url": "/software/marketlens",
   "badge": "📈",
   "highlights": [
    "Chat interface with prompt hints",
    "Needs a network connection for replies",
    "No signup"
   ]
  },
  {
   "id": "coincompass",
   "title": "CoinCompass Markets",
   "category": "markets",
   "tags": [
    "markets",
    "money"
   ],
   "description": "Live share and crypto prices with a plain-language daily summary.",
   "actionLabel": "Track Markets",
   "url": "/coincompass",
   "badge": "📈",
   "highlights": [
    "Live prices with a quiet summary",
    "Plain-language read on the move",
    "Free, no account"
   ]
  },
  {
   "id": "artificialintelligence",
   "title": "Artificial Intelligence Explained",
   "category": "guide",
   "tags": [
    "ai-tools",
    "guides"
   ],
   "description": "What AI really means, how modern systems learn, and where the limits are.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/artificialintelligence",
   "badge": "🧠",
   "highlights": [
    "Plain-language explainer",
    "Covers narrow AI, training and inference",
    "No background needed"
   ]
  },
  {
   "id": "machinelearning",
   "title": "Machine Learning Explained",
   "category": "guide",
   "tags": [
    "ai-tools",
    "guides"
   ],
   "description": "Supervised, unsupervised and reinforcement learning, and how models train.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/machinelearning",
   "badge": "📊",
   "highlights": [
    "The three main learning types",
    "How training and evaluation work",
    "Jargon defined as you go"
   ]
  },
  {
   "id": "bigdata",
   "title": "Big Data Explained",
   "category": "guide",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "The five Vs and how a modern data pipeline actually fits together.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/bigdata",
   "badge": "💾",
   "highlights": [
    "The five Vs without the buzzwords",
    "What a real pipeline contains",
    "Tool categories teams use"
   ]
  },
  {
   "id": "blockchain",
   "title": "Blockchain Explained",
   "category": "guide",
   "tags": [
    "money",
    "guides"
   ],
   "description": "Blocks, hashes, consensus and smart contracts, plus the limits behind the hype.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/blockchain",
   "badge": "⛓️",
   "highlights": [
    "How blocks and consensus work",
    "Where smart contracts help",
    "Honest limits"
   ]
  },
  {
   "id": "web3",
   "title": "Web3 Explained",
   "category": "guide",
   "tags": [
    "money",
    "coding",
    "guides"
   ],
   "description": "Wallets, dApps and tokens: which parts work today and which do not.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/web3",
   "badge": "🕸️",
   "highlights": [
    "Wallets and smart contracts explained",
    "What is live versus experimental",
    "Practical risks"
   ]
  },
  {
   "id": "cloudcomputing",
   "title": "Cloud Computing Explained",
   "category": "guide",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "IaaS, PaaS and SaaS, and how pay-as-you-go pricing really works.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/cloudcomputing",
   "badge": "☁️",
   "highlights": [
    "Service and deployment models",
    "How cloud billing accumulates",
    "What to watch in contracts"
   ]
  },
  {
   "id": "cybersecurity",
   "title": "Cybersecurity Basics",
   "category": "guide",
   "tags": [
    "privacy",
    "guides"
   ],
   "description": "The threats that matter most and the habits that actually reduce risk.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/cybersecurity",
   "badge": "🛡️",
   "highlights": [
    "Which threats are worth worrying about",
    "Controls that measurably help",
    "Everyday habits that stick"
   ]
  },
  {
   "id": "zerotrustsecurity",
   "title": "Zero Trust Security",
   "category": "guide",
   "tags": [
    "privacy",
    "guides"
   ],
   "description": "Replace the network perimeter with continuous verification of identity and devices.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/zerotrustsecurity",
   "badge": "🔒",
   "highlights": [
    "Why the perimeter model fails",
    "Continuous verification in practice",
    "Where zero trust is hard"
   ]
  },
  {
   "id": "internetofthings",
   "title": "Internet of Things Explained",
   "category": "guide",
   "tags": [
    "gadgets",
    "guides"
   ],
   "description": "How connected devices work, where IoT delivers value and where the risk sits.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/internetofthings",
   "badge": "📡",
   "highlights": [
    "Sensors, gateways and protocols",
    "Where IoT pays off",
    "The security trade-off"
   ]
  },
  {
   "id": "5gnetworks",
   "title": "5G Networks Explained",
   "category": "guide",
   "tags": [
    "gadgets",
    "guides"
   ],
   "description": "What 5G changes, plus the coverage, cost and spectrum realities.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/5gnetworks",
   "badge": "📶",
   "highlights": [
    "Speed, latency and device density",
    "Why coverage varies so much",
    "What it costs to build"
   ]
  },
  {
   "id": "edgecomputing",
   "title": "Edge Computing Explained",
   "category": "guide",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "Why processing moves closer to users, and which workloads actually benefit.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/edgecomputing",
   "badge": "📍",
   "highlights": [
    "How edge differs from cloud",
    "Latency-sensitive workloads",
    "Where the complexity goes"
   ]
  },
  {
   "id": "serverlesscomputing",
   "title": "Serverless Computing Explained",
   "category": "guide",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "When per-request functions beat always-on servers, and the trade-offs.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/serverlesscomputing",
   "badge": "⚡",
   "highlights": [
    "Cold starts and concurrency",
    "Pricing that surprises people",
    "Lock-in and observability"
   ]
  },
  {
   "id": "devops",
   "title": "DevOps Explained",
   "category": "guide",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "CI/CD, automation, infrastructure as code and the culture behind it.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/devops",
   "badge": "⚙️",
   "highlights": [
    "What a CI/CD pipeline does",
    "Infrastructure as code",
    "Why culture decides success"
   ]
  },
  {
   "id": "apis",
   "title": "APIs Explained",
   "category": "guide",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "REST, GraphQL and gRPC, plus authentication and versioning choices.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/apis",
   "badge": "🔌",
   "highlights": [
    "How the main API styles differ",
    "Auth and versioning",
    "Design choices that prevent breakage"
   ]
  },
  {
   "id": "opensource",
   "title": "Open Source Explained",
   "category": "guide",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "Permissive versus copyleft licences and how projects stay funded.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/opensource",
   "badge": "🌐",
   "highlights": [
    "Licence families in plain terms",
    "How maintainers are funded",
    "Business risk to check"
   ]
  },
  {
   "id": "semiconductors",
   "title": "Semiconductors Explained",
   "category": "guide",
   "tags": [
    "gadgets",
    "guides"
   ],
   "description": "How chips are made, what process nodes mean and why supply is so concentrated.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/semiconductors",
   "badge": "💽",
   "highlights": [
    "Fabrication from wafer to package",
    "What a process node really signals",
    "Why the supply chain is fragile"
   ]
  },
  {
   "id": "robotics",
   "title": "Robotics Explained",
   "category": "guide",
   "tags": [
    "gadgets",
    "guides"
   ],
   "description": "How robots sense, decide and move, and where they are already at work.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/robotics",
   "badge": "🤖",
   "highlights": [
    "Sensing, control and actuation",
    "Which robots are in real use",
    "Where AI changes the picture"
   ]
  },
  {
   "id": "quantumcomputing",
   "title": "Quantum Computing Explained",
   "category": "guide",
   "tags": [
    "guides"
   ],
   "description": "Qubits, superposition and entanglement, and why post-quantum encryption matters.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/quantumcomputing",
   "badge": "⚛️",
   "highlights": [
    "What a qubit actually is",
    "Problems quantum may solve",
    "Why encryption plans are changing"
   ]
  },
  {
   "id": "neuromorphiccomputing",
   "title": "Neuromorphic Computing",
   "category": "guide",
   "tags": [
    "guides"
   ],
   "description": "Chips that compute with spikes and event-driven logic to cut power use.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/neuromorphiccomputing",
   "badge": "🧩",
   "highlights": [
    "Spiking neurons and event-driven work",
    "Where low power matters",
    "Current limits"
   ]
  },
  {
   "id": "virtualreality",
   "title": "VR and AR Explained",
   "category": "guide",
   "tags": [
    "gaming",
    "guides"
   ],
   "description": "Virtual, augmented and mixed reality: how headsets track and where it stands.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/virtualreality",
   "badge": "🥽",
   "highlights": [
    "VR, AR and MR compared",
    "How tracking and passthrough work",
    "What is still uncomfortable"
   ]
  },
  {
   "id": "digitaltwins",
   "title": "Digital Twins Explained",
   "category": "guide",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "What a digital twin is and how live data keeps it in sync.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/digitaltwins",
   "badge": "🪞",
   "highlights": [
    "Twins in manufacturing, cities and health",
    "How sensor data feeds the model",
    "Where twins go stale"
   ]
  },
  {
   "id": "3dprinting",
   "title": "3D Printing Explained",
   "category": "guide",
   "tags": [
    "gadgets",
    "guides"
   ],
   "description": "FDM, resin and metal printing, and when additive manufacturing makes sense.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/3dprinting",
   "badge": "🖨️",
   "highlights": [
    "How the main processes differ",
    "Materials and tolerances",
    "When printing beats buying"
   ]
  },
  {
   "id": "biotechnology",
   "title": "Biotechnology Explained",
   "category": "guide",
   "tags": [
    "guides"
   ],
   "description": "How biotech makes medicines, food and materials, and what CRISPR changed.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/biotechnology",
   "badge": "🧬",
   "highlights": [
    "What CRISPR actually edits",
    "Biomanufacturing basics",
    "The ethical questions"
   ]
  },
  {
   "id": "greentechnology",
   "title": "Green Technology",
   "category": "guide",
   "tags": [
    "guides"
   ],
   "description": "Renewables, storage and where efficiency gains really come from.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/greentechnology",
   "badge": "🌱",
   "highlights": [
    "How renewables and storage pair",
    "Efficiency versus generation",
    "What the numbers mean"
   ]
  },
  {
   "id": "augmentedreality",
   "title": "Augmented Reality Explained",
   "category": "guide",
   "tags": [
    "gaming",
    "guides"
   ],
   "description": "How AR tracking works, where it is useful and how it differs from VR.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/augmentedreality",
   "badge": "🕶️",
   "highlights": [
    "Tracking and anchors explained",
    "Practical AR use cases",
    "Phone versus headset"
   ]
  },
  {
   "id": "drones",
   "title": "Drones Explained",
   "category": "guide",
   "tags": [
    "gadgets",
    "guides"
   ],
   "description": "How UAVs fly and where inspection, mapping and delivery use them.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/drones",
   "badge": "🛸",
   "highlights": [
    "Flight, stabilisation and payloads",
    "Consumer versus industrial UAVs",
    "Rules worth knowing"
   ]
  },
  {
   "id": "nanotechnology",
   "title": "Nanotechnology",
   "category": "guide",
   "tags": [
    "guides"
   ],
   "description": "Why materials behave differently at the nanoscale, and where it is used.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/nanotechnology",
   "badge": "⚛️",
   "highlights": [
    "Scale effects in materials",
    "Medicine and chip applications",
    "Manufacturing limits"
   ]
  },
  {
   "id": "spacetechnology",
   "title": "Space Technology Explained",
   "category": "guide",
   "tags": [
    "guides"
   ],
   "description": "Reusable rockets, cheap launch and what falling costs change.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/spacetechnology",
   "badge": "🚀",
   "highlights": [
    "How reuse lowers cost",
    "Satellite constellations and bandwidth",
    "What launch access enables"
   ]
  },
  {
   "id": "wearabletechnology",
   "title": "Wearables Explained",
   "category": "guide",
   "tags": [
    "gadgets",
    "guides"
   ],
   "description": "How wearables measure the body and what smart glasses and rings can do.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/wearabletechnology",
   "badge": "⌚",
   "highlights": [
    "Optical and electrical sensors",
    "What the measurements mean",
    "Battery and privacy trade-offs"
   ]
  },
  {
   "id": "smartcities",
   "title": "Smart Cities Explained",
   "category": "guide",
   "tags": [
    "guides"
   ],
   "description": "Connected infrastructure, mobility data and the governance questions.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/smartcities",
   "badge": "🏙️",
   "highlights": [
    "Sensors and city data platforms",
    "Mobility and digital twins",
    "Privacy and public trust"
   ]
  },
  {
   "id": "spatialcomputing",
   "title": "Spatial Computing",
   "category": "guide",
   "tags": [
    "gaming",
    "guides"
   ],
   "description": "How 3D interfaces, hand tracking and passthrough actually work.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/spatialcomputing",
   "badge": "🥽",
   "highlights": [
    "Tracking space and hands",
    "Passthrough and occlusion",
    "What makes a 3D UI usable"
   ]
  },
  {
   "id": "autonomousvehicles",
   "title": "Autonomous Vehicles Explained",
   "category": "guide",
   "tags": [
    "guides"
   ],
   "description": "How self-driving cars perceive the road and why edge cases stay hard.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/autonomousvehicles",
   "badge": "🚗",
   "highlights": [
    "Sensors and perception stacks",
    "What the autonomy levels mean",
    "The long tail of edge cases"
   ]
  },
  {
   "id": "digitalidentity",
   "title": "Digital Identity",
   "category": "guide",
   "tags": [
    "privacy",
    "guides"
   ],
   "description": "Passkeys, wallets and verification: what actually proves who you are online.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/digitalidentity",
   "badge": "🪪",
   "highlights": [
    "Authentication versus verification",
    "How passkeys work",
    "Where identity systems fail"
   ]
  },
  {
   "id": "humanoidrobots",
   "title": "Humanoid Robots",
   "category": "guide",
   "tags": [
    "guides"
   ],
   "description": "How humanoids balance, see and manipulate, and where they are being tested.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/humanoidrobots",
   "badge": "🤖",
   "highlights": [
    "Balance and locomotion",
    "Manipulation and hands",
    "Warehouse and factory pilots"
   ]
  },
  {
   "id": "datacenters",
   "title": "Data Centers Explained",
   "category": "guide",
   "tags": [
    "coding",
    "guides"
   ],
   "description": "Power, cooling, waste heat and what AI workloads changed.",
   "actionLabel": "Read 3-Min Guide",
   "url": "/datacenters",
   "badge": "🏢",
   "highlights": [
    "How a modern data centre is built",
    "Why AI changed power and cooling",
    "What happens to waste heat"
   ]
  },
  {
   "id": "ssltls",
   "title": "SSL & TLS Explained",
   "category": "guide",
   "tags": [
    "guides",
    "privacy"
   ],
   "description": "How TLS encrypts traffic, proves who owns a domain and what HTTPS does not protect.",
   "actionLabel": "Read 5-Min Guide",
   "url": "/ssltls",
   "badge": "🔐",
   "highlights": [
    "What TLS protects in transit, and what it does not",
    "The handshake explained in plain English",
    "Certificates, TLS 1.3 and forward secrecy"
   ]
  },
  {
   "id": "passkeys",
   "title": "Passkeys Explained",
   "category": "guide",
   "tags": [
    "guides",
    "privacy"
   ],
   "description": "How passwordless sign-in works, why it stops phishing and what to do if a device is lost.",
   "actionLabel": "Read 5-Min Guide",
   "url": "/passkeys",
   "badge": "🔑",
   "highlights": [
    "Why passkeys cannot be phished like passwords",
    "How WebAuthn, syncing and recovery work",
    "What happens when you lose a device"
   ]
  },
  {
   "id": "wifi7",
   "title": "Wi-Fi 7 Explained",
   "category": "guide",
   "tags": [
    "guides",
    "life-hacks"
   ],
   "description": "What multi-link operation, 320 MHz channels and 4096-QAM change, and when a Wi-Fi 7 router is worth it.",
   "actionLabel": "Read 5-Min Guide",
   "url": "/wifi7",
   "badge": "📶",
   "highlights": [
    "Why multi-link operation cuts latency",
    "Real-world speed limits and 6 GHz range",
    "Upgrade advice and WPA3 security"
   ]
  },
  {
   "id": "webgpu",
   "title": "WebGPU Explained",
   "category": "guide",
   "tags": [
    "guides",
    "coding"
   ],
   "description": "How WebGPU brings modern GPU rendering and compute shaders to the browser, plus support and limits.",
   "actionLabel": "Read 5-Min Guide",
   "url": "/webgpu",
   "badge": "🖥️",
   "highlights": [
    "How WGSL pipelines and bind groups work",
    "Compute shaders for images, physics and local AI",
    "Browser support, fallbacks and real-world limits"
   ]
  },
  {
   "id": "game-2048",
   "title": "2048",
   "category": "games",
   "tags": [
    "gaming"
   ],
   "description": "Slide tiles and merge matching numbers to reach the 2048 square.",
   "actionLabel": "Play Now",
   "url": "/games/2048",
   "badge": "🔢",
   "highlights": [
    "Keyboard or swipe controls",
    "High score saved on your device",
    "Free, no download"
   ]
  },
  {
   "id": "game-block-defender",
   "title": "Block Defender",
   "category": "games",
   "tags": [
    "gaming"
   ],
   "description": "A five-sector neon block defence with drones, glitches and upgrades.",
   "actionLabel": "Play Now",
   "url": "/games/block-defender",
   "badge": "🛡️",
   "highlights": [
    "Five sectors with waves",
    "Laser, EMP, freeze and purify upgrades",
    "Plays with keyboard or mouse"
   ]
  },
  {
   "id": "game-memory",
   "title": "Memory Match",
   "category": "games",
   "tags": [
    "gaming"
   ],
   "description": "Flip cards and match eight pairs in as few moves as you can.",
   "actionLabel": "Play Now",
   "url": "/games/memory",
   "badge": "🃏",
   "highlights": [
    "Eight pairs, move counter",
    "Works on desktop and mobile",
    "A two-minute break"
   ]
  },
  {
   "id": "game-mole",
   "title": "Whack-a-Mole",
   "category": "games",
   "tags": [
    "gaming"
   ],
   "description": "Thirty seconds, nine holes and one very fast mole.",
   "actionLabel": "Play Now",
   "url": "/games/mole",
   "badge": "🐹",
   "highlights": [
    "30-second reflex round",
    "Tap or click on touch screens",
    "No signup"
   ]
  },
  {
   "id": "game-neon-horizon",
   "title": "Neon Horizon",
   "category": "games",
   "tags": [
    "gaming"
   ],
   "description": "A 3D neon highway racer built with Three.js: dodge traffic and grab fuel.",
   "actionLabel": "Play Now",
   "url": "/games/neon-horizon",
   "badge": "🏎️",
   "highlights": [
    "3D racer rendered with Three.js",
    "Traffic, fuel cans and a high score",
    "Plays in the browser"
   ]
  },
  {
   "id": "game-perfect-pour",
   "title": "Perfect Pour",
   "category": "games",
   "tags": [
    "gaming",
    "life-hacks"
   ],
   "description": "Pour espresso into five cups, stopping inside the target zone.",
   "actionLabel": "Play Now",
   "url": "/games/perfect-pour",
   "badge": "☕",
   "highlights": [
    "Hold to pour, release to stop",
    "Green target zone and three stars",
    "No download"
   ]
  },
  {
   "id": "game-pong",
   "title": "Pong",
   "category": "games",
   "tags": [
    "gaming"
   ],
   "description": "The classic paddle duel against the computer, first to seven.",
   "actionLabel": "Play Now",
   "url": "/games/pong",
   "badge": "🏓",
   "highlights": [
    "Mouse, touch or arrow keys",
    "First to seven points",
    "No signup"
   ]
  },
  {
   "id": "game-reaction",
   "title": "Reaction Time Test",
   "category": "games",
   "tags": [
    "gaming"
   ],
   "description": "Measure your reflexes in milliseconds over five tries.",
   "actionLabel": "Play Now",
   "url": "/games/reaction",
   "badge": "⚡",
   "highlights": [
    "Five tries with average and best",
    "Millisecond timing",
    "Free and instant"
   ]
  },
  {
   "id": "game-simon",
   "title": "Simon",
   "category": "games",
   "tags": [
    "gaming",
    "music"
   ],
   "description": "Watch the four pads light up, then repeat the growing pattern.",
   "actionLabel": "Play Now",
   "url": "/games/simon",
   "badge": "🎵",
   "highlights": [
    "Each round adds one step",
    "Pads light and play a tone",
    "Free, no signup"
   ]
  },
  {
   "id": "game-snake",
   "title": "Snake",
   "category": "games",
   "tags": [
    "gaming"
   ],
   "description": "Eat, grow and avoid your own tail in the classic browser game.",
   "actionLabel": "Play Now",
   "url": "/games/snake",
   "badge": "🐍",
   "highlights": [
    "Arrow keys, WASD or swipe",
    "High score saved on your device",
    "No download"
   ]
  },
  {
   "id": "game-tictactoe",
   "title": "Tic-tac-toe",
   "category": "games",
   "tags": [
    "gaming"
   ],
   "description": "Play against an unbeatable computer; a draw is the best you can get.",
   "actionLabel": "Play Now",
   "url": "/games/tictactoe",
   "badge": "❌",
   "highlights": [
    "You play as X against the computer",
    "Unbeatable opponent",
    "Quick opening-move practice"
   ]
  },
  {
   "id": "game-typing",
   "title": "Typing Rush",
   "category": "games",
   "tags": [
    "gaming",
    "life-hacks"
   ],
   "description": "A 60-second typing run with live words per minute and accuracy.",
   "actionLabel": "Play Now",
   "url": "/games/typing",
   "badge": "⌨️",
   "highlights": [
    "60-second timed run",
    "Live WPM and accuracy",
    "Keyboard only, no signup"
   ]
  },
  {
   "id": "xr-neon-breach",
   "title": "Neon Breach",
   "category": "xr",
   "tags": [
    "gaming"
   ],
   "description": "A WebXR wave shooter in Sector 09 with dual blasters and combo multipliers.",
   "actionLabel": "Enter VR",
   "url": "/vrgames/neon-breach",
   "badge": "🔫",
   "highlights": [
    "Headset, desktop, phone touch and AR modes",
    "Three enemy types",
    "No install or signup"
   ]
  },
  {
   "id": "xr-poltergust-manor",
   "title": "Poltergust Manor",
   "category": "xr",
   "tags": [
    "gaming"
   ],
   "description": "A 3D haunted-mansion ghost hunt with a flashlight and vortex beam.",
   "actionLabel": "Enter VR",
   "url": "/vrgames/poltergust-manor",
   "badge": "👻",
   "highlights": [
    "Stun spirits, then reel them in",
    "Rising waves of ghosts",
    "Headset, desktop, phone or AR"
   ]
  },
  {
   "id": "xr-town-square-tycoon",
   "title": "Town Square Tycoon VR",
   "category": "xr",
   "tags": [
    "gaming",
    "money"
   ],
   "description": "A 3D high-street tycoon: open six shops and grow the square.",
   "actionLabel": "Enter VR",
   "url": "/vrgames/town-square-tycoon",
   "badge": "🏪",
   "highlights": [
    "Six shops to open and upgrade",
    "Plays in a headset, desktop or phone",
    "AR mode included"
   ]
  },
  {
   "id": "xr-artify-space",
   "title": "Artify Space Museum",
   "category": "xr",
   "tags": [
    "design",
    "gaming"
   ],
   "description": "Walk into a WebXR art museum with 14 works and three portfolio portals.",
   "actionLabel": "Enter VR",
   "url": "/vrexperiences/artify-space",
   "badge": "🖼️",
   "highlights": [
    "14 artworks across the gallery",
    "Three portfolio portals and a lounge",
    "Headset, desktop or phone, no install"
   ]
  },
  {
   "id": "post-ai-agent-economy-october-catalysts",
   "title": "AI Agents Meet October's Market Catalysts",
   "category": "news",
   "tags": [
    "ai-tools",
    "markets",
    "news"
   ],
   "description": "The AI agent economy, A2A protocols, Big Tech earnings and Bitcoin's macro outlook.",
   "actionLabel": "Read Briefing",
   "url": "/post/ai-agent-economy-october-catalysts",
   "badge": "🤖",
   "highlights": [
    "Analysis of the AI agent economy",
    "Earnings and market context",
    "Strategic read for builders"
   ]
  },
  {
   "id": "post-ai-hardware-race-sept-2026",
   "title": "The AI Hardware Race Is Moving Beyond the Cloud",
   "category": "news",
   "tags": [
    "gadgets",
    "news"
   ],
   "description": "Apple, Meta and Alibaba push AI from the cloud into local devices and custom chips.",
   "actionLabel": "Read Briefing",
   "url": "/post/ai-hardware-race-sept-2026",
   "badge": "💻",
   "highlights": [
    "Local inference on personal devices",
    "Smart glasses and custom silicon"
   ]
  },
  {
   "id": "post-ai-math-robotics-security-sept-2026",
   "title": "AI, Maths, Robotics and Security: Tech This Week",
   "category": "news",
   "tags": [
    "ai-tools",
    "privacy",
    "news"
   ],
   "description": "Fields Medalists on AI risk, a RubyGems attack and the model-distillation debate.",
   "actionLabel": "Read Briefing",
   "url": "/post/ai-math-robotics-security-sept-2026",
   "badge": "📰",
   "highlights": [
    "Weekly round-up format",
    "Security incident analysis",
    "Research and industry signals"
   ]
  },
  {
   "id": "post-ai-model-wars-august-2026",
   "title": "AI Model Wars: DeepSeek, Grok and Qwen Compared",
   "category": "news",
   "tags": [
    "ai-tools",
    "news"
   ],
   "description": "Three approaches to capability, cost, scale and accessibility compared.",
   "actionLabel": "Read Briefing",
   "url": "/post/ai-model-wars-august-2026",
   "badge": "⚔️",
   "highlights": [
    "Side-by-side model comparison",
    "Cost and accessibility trade-offs"
   ]
  },
  {
   "id": "post-ai-wearables-2026",
   "title": "AI Wearables 2026: Smart Glasses Take Over",
   "category": "news",
   "tags": [
    "gadgets",
    "news"
   ],
   "description": "Smart glasses drive XR growth while screenless AI devices stay experimental.",
   "actionLabel": "Read Briefing",
   "url": "/post/ai-wearables-2026",
   "badge": "🕶️",
   "highlights": [
    "What the 2026 data shows",
    "Glasses versus screenless devices",
    "Where the category goes next"
   ]
  },
  {
   "id": "post-beating-syllabus-overload-with-smarter-medical-learning",
   "title": "Beating Syllabus Overload with Smarter Learning",
   "category": "news",
   "tags": [
    "guides",
    "news"
   ],
   "description": "How dense medical syllabuses get turned into short, usable study resources.",
   "actionLabel": "Read Briefing",
   "url": "/post/beating-syllabus-overload-with-smarter-medical-learning",
   "badge": "📚",
   "highlights": [
    "Study-workflow case study",
    "Concise digital resources",
    "Relevant beyond medicine"
   ]
  },
  {
   "id": "post-could-babav-be-your-next-ai-social-media-assistant",
   "title": "Could BABAV Be Your Next AI Social Media Assistant?",
   "category": "news",
   "tags": [
    "ai-tools",
    "money",
    "news"
   ],
   "description": "An AI social-media employee for DMs, comments, content and outreach.",
   "actionLabel": "Read Briefing",
   "url": "/post/could-babav-be-your-next-ai-social-media-assistant",
   "badge": "💬",
   "highlights": [
    "Product walkthrough",
    "What it automates and what it does not",
    "Fit for small brands"
   ]
  },
  {
   "id": "post-cybersecurity-ai-investment-2026",
   "title": "Is Cybersecurity the Next Big AI-Era Investment?",
   "category": "news",
   "tags": [
    "privacy",
    "markets",
    "news"
   ],
   "description": "Why cyber defences are becoming an AI-era investment theme.",
   "actionLabel": "Read Briefing",
   "url": "/post/cybersecurity-ai-investment-2026",
   "badge": "🛡️",
   "highlights": [
    "Threat landscape and spending",
    "Sectors covered"
   ]
  },
  {
   "id": "post-greygrid-studio-shows-that-great-design-doesn-t-need-to-be-loud",
   "title": "GreyGrid.Studio: Quiet Design That Works",
   "category": "news",
   "tags": [
    "design",
    "news"
   ],
   "description": "Typography, composition and restraint over visual noise.",
   "actionLabel": "Read Briefing",
   "url": "/post/greygrid-studio-shows-that-great-design-doesn-t-need-to-be-loud",
   "badge": "⬜",
   "highlights": [
    "Design case study",
    "Typography and layout notes",
    "Practical restraint"
   ]
  },
  {
   "id": "post-how-to-stay-safe-online-2026",
   "title": "Staying Safe Online in 2026: Beyond the Basics",
   "category": "news",
   "tags": [
    "privacy",
    "news"
   ],
   "description": "Passwords, MFA, phone security and AI-driven threats in one checklist.",
   "actionLabel": "Read Briefing",
   "url": "/post/how-to-stay-safe-online-2026",
   "badge": "🔐",
   "highlights": [
    "Practical 2026 checklist",
    "MFA and account recovery",
    "AI-assisted scams to expect"
   ]
  },
  {
   "id": "post-meet-miyabi-from-nomad-sculpt-to-blender",
   "title": "Meet Miyabi: From Nomad Sculpt to Blender",
   "category": "news",
   "tags": [
    "design",
    "news"
   ],
   "description": "A 3D artist's route from tablet sculpting to full Blender renders.",
   "actionLabel": "Read Briefing",
   "url": "/post/meet-miyabi-from-nomad-sculpt-to-blender",
   "badge": "🗿",
   "highlights": [
    "Artist profile",
    "Sculpting to rendering workflow",
    "Lighting and realism notes"
   ]
  },
  {
   "id": "post-meet-teamtbm",
   "title": "Meet TeamTBM: Young Creators Building Games",
   "category": "news",
   "tags": [
    "gaming",
    "news"
   ],
   "description": "Young creators building games and digital communities since 2019.",
   "actionLabel": "Read Briefing",
   "url": "/post/meet-teamtbm",
   "badge": "🎮",
   "highlights": [
    "Creator profile",
    "Community-building approach"
   ]
  }
 ]
};
