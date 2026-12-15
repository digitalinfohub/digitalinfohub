# Content data for the Tech Topic guide pages (part 10).
# Each entry renders to /<slug> via scripts/build_topics.py.

TOPICS = [
    {
        "slug": "webgpu",
        "name": "WebGPU",
        "short": "WebGPU",
        "icon": "🖥️",
        "category": "Engineering",
        "title": "WebGPU: Modern Graphics and Compute in the Browser",
        "meta": "A plain-language guide to WebGPU: how the browser GPU API works, what WGSL shaders and compute passes can do, browser support, real-world limits and when to choose it over WebGL.",
        "lede": "WebGPU gives web apps modern access to the graphics processor for drawing and for general computation. It is the biggest change to browser graphics since WebGL, and it is already powering 3D tools, visualisations and local AI features.",
        "image": "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?q=80&w=1200&h=630&fit=crop&auto=format",
        "wiki": "https://en.wikipedia.org/wiki/WebGPU",
        "keywords": ["WebGPU", "WGSL", "WebGL", "browser GPU", "compute shaders", "graphics API", "web development"],
        "updated": "2026-12-15",
        "intro": [
            "WebGPU is a browser API that lets web pages use the graphics processor for two jobs: drawing hardware-accelerated graphics and running parallel computations. It replaces the aging WebGL model for demanding work with an explicit, modern design shaped by Vulkan, Metal and Direct3D 12.",
            "That matters beyond games. Image editors, 3D configurators, data visualisations, map renderers and local AI tools all benefit from lower overhead and access to compute shaders. This guide explains how WebGPU works, what it can and cannot do, and where it fits next to WebGL.",
        ],
        "sections": [
            {
                "id": "what-is-webgpu",
                "h": "What WebGPU is",
                "p": [
                    "WebGPU is a W3C API specification (still at Candidate Recommendation stage) exposed through navigator.gpu in the browser. It is designed around the way modern GPUs and graphics drivers work: queues, command buffers, explicit pipelines and typed bindings between shaders and data. The browser still validates every command and compiles shaders in a sandbox, so pages cannot talk to the hardware directly.",
                    "Compared with WebGL, WebGPU has much lower CPU overhead for scenes with lots of objects, supports compute shaders and storage buffers, and maps more cleanly onto native APIs. That makes it suitable for complex 3D scenes, video and image processing, scientific visualisation and browser-based machine-learning inference.",
                ],
                "list": [
                    "Rendering: draw triangles, lines and advanced materials into a canvas or an offscreen texture.",
                    "Compute: run thousands of threads in parallel over buffers and textures.",
                    "Portability: one API works on Windows, macOS, Linux, ChromeOS, Android and iOS where browsers and drivers support it.",
                    "Safety: browser validation, shader sandboxing and memory bounds checks are built into the model.",
                ],
                "callout": "WebGPU is not a faster WebGL switch you flip on every page. It is a new programming model that pays off when you need compute or when a WebGL renderer becomes CPU-bound.",
            },
            {
                "id": "how-it-works",
                "h": "How the WebGPU pipeline works",
                "p": [
                    "A WebGPU program starts by asking for an adapter, which represents a physical or software GPU, and then a device, the logical connection your page uses. Commands are recorded into a command encoder, finished into a command buffer and submitted to a queue. The GPU executes them in order while the page keeps running.",
                    "Shaders are written in WGSL, the WebGPU Shading Language. A graphics pipeline fixes the vertex and fragment stages, buffer formats and render state ahead of time; a compute pipeline holds a single compute stage. Bind groups connect buffers, textures and samplers to the slots a shader declares, and pipelines can be cached and reused across frames.",
                ],
                "list": [
                    "Adapter and device: request one with navigator.gpu.requestAdapter() and adapter.requestDevice().",
                    "Canvas context: call canvas.getContext('webgpu') and configure it with the preferred canvas format.",
                    "Pipelines: compile WGSL into render or compute pipelines, ideally once at start-up.",
                    "Bind groups and buffers: upload geometry, uniforms and textures, then bind them before a pass.",
                    "Passes and submission: encode render or compute passes, finish the encoder and submit the queue.",
                ],
            },
            {
                "id": "compute",
                "h": "Compute shaders: using the GPU for more than pixels",
                "p": [
                    "Compute shaders are the feature WebGL never had. They run many invocations in parallel across workgroups, reading and writing storage buffers and textures without drawing anything to the screen. That turns the browser into a local accelerator for tasks that are parallel by nature.",
                    "Typical uses include image filters, colour grading, blurs and upscaling, physics and particle simulation, matrix multiplication and small neural-network layers. Because the work happens on the user's device, results return with low latency and files do not need to be uploaded to a server.",
                ],
                "list": [
                    "Image and video effects that would be too slow on the CPU in JavaScript.",
                    "Simulations such as particles, cloth, fluids and grid-based physics.",
                    "Local machine-learning inference for small vision or audio models.",
                    "Data processing such as sorting, prefix sums and histogram building.",
                ],
                "callout": "Compute is powerful but not unlimited: kernels are bounded by GPU memory, workgroup sizes and device limits, and a long-running shader can make the page feel unresponsive or trigger a device reset.",
            },
            {
                "id": "browser-support",
                "h": "Browser support and fallbacks",
                "p": [
                    "WebGPU is available in current Chromium browsers such as Chrome, Edge and Opera, in Safari on recent Apple operating systems, and in Firefox on Windows and recent Apple-silicon Macs. The rollout has been gradual because browsers depend on graphics drivers and operating-system support. Linux, older devices and some mobile browsers may still lack it or expose a limited feature set.",
                    "The API is only exposed in secure contexts, so a page must load over HTTPS or localhost. Always feature-detect before you rely on it: check that navigator.gpu exists, request an adapter and handle a null result by falling back to WebGL2 or a Canvas 2D path.",
                ],
                "list": [
                    "Check navigator.gpu, then await requestAdapter(); a null adapter means this device or browser cannot run WebGPU.",
                    "Call adapter.requestDevice() and listen for device.lost to recover after a driver reset or tab suspension.",
                    "Query adapter.limits and adapter.features instead of assuming the defaults or optional features.",
                    "Keep a WebGL2 or server-side fallback for older phones, locked-down browsers and unsupported GPUs.",
                ],
            },
            {
                "id": "limits",
                "h": "Performance and real-world limits",
                "p": [
                    "WebGPU reduces CPU overhead, but it does not make slow shaders fast by itself. The biggest practical gains come from creating pipelines once, reusing buffers and bind groups, batching work into fewer passes and avoiding readbacks from the GPU to JavaScript. Every readback stalls the pipeline and forces a synchronisation.",
                    "Memory is another constraint. Buffers, textures and shader modules count against per-device limits, and mobile GPUs have much less headroom than desktop cards. A tab also shares the GPU with the rest of the operating system, so other apps can affect performance. Profile on low-end hardware as well as on a fast desktop.",
                ],
                "list": [
                    "Compile pipelines during loading or on first use, not every frame.",
                    "Prefer storage buffers and compute passes over many tiny draw calls.",
                    "Keep texture dimensions and buffer sizes within adapter.limits and test fallback paths.",
                    "Handle device.lost and shader compilation errors without freezing the page.",
                ],
                "callout": "Measure on the devices your audience uses. A WebGPU demo that runs smoothly on a desktop GPU may be slower than a simple WebGL2 renderer on an older phone.",
            },
            {
                "id": "outlook",
                "h": "What comes next",
                "p": [
                    "Libraries are making WebGPU easier to adopt. Three.js, Babylon.js and PlayCanvas offer WebGPU renderers, and native wrappers such as wgpu and Dawn let teams share GPU code between browsers and desktop apps. Many projects still hide the API behind a scene graph, while custom tools often use compute shaders directly.",
                    "The next wave is likely to be less visible than a graphics demo: faster local image and video editing, in-browser 3D configurators, richer visualisations and AI features that run on the user's own hardware. WebGPU is a foundation for those tools rather than a replacement for native console or workstation graphics.",
                ],
                "list": [
                    "Expect better tooling for shader debugging and profiling.",
                    "Watch for wider browser and driver coverage, especially on Linux and older Android devices.",
                    "Use progressive enhancement: WebGL2 today, WebGPU where it is available and worthwhile.",
                ],
            },
        ],
        "facts": [
            "WebGPU is a W3C browser API for graphics rendering and general-purpose GPU compute.",
            "It uses WGSL shaders and an explicit pipeline model modelled on Vulkan, Metal and Direct3D 12.",
            "WebGPU is available only in secure contexts such as HTTPS and localhost.",
            "Compute shaders let browser apps process images, simulations and small models locally on the GPU.",
        ],
        "faq": [
            {
                "q": "Is WebGPU replacing WebGL?",
                "a": "Not immediately. WebGPU is the newer, lower-overhead API with compute shaders and a more modern design, but WebGL2 remains widely supported and is still a sensible fallback. Many libraries let you ship a WebGPU renderer with a WebGL2 path, and simple 2D or 3D work may never need to move.",
            },
            {
                "q": "Which browsers support WebGPU?",
                "a": "Current Chromium browsers including Chrome, Edge and Opera support it, Safari supports it on recent Apple operating systems, and Firefox has enabled it on Windows and recent Apple-silicon Macs. Support still depends on browser version, operating system and graphics drivers. Check navigator.gpu and handle a null adapter before offering GPU features.",
            },
            {
                "q": "What is WGSL?",
                "a": "WGSL is the WebGPU Shading Language. It is a small, strongly typed language used to write vertex, fragment and compute shaders. You compile WGSL modules into pipelines, and the browser validates and translates them for the underlying graphics driver. It is similar in spirit to GLSL or HLSL but designed for WebGPU's explicit pipeline model.",
            },
            {
                "q": "Do I need to learn Vulkan or Metal first?",
                "a": "No, but the concepts overlap. Pipelines, bind groups, command buffers and queues all have counterparts in native APIs, so experience with them helps. Most web developers start with a library such as Three.js or Babylon.js and drop down to raw WebGPU only when they need custom rendering or compute.",
            },
            {
                "q": "Is WebGPU safe to use on a public website?",
                "a": "Yes when used as intended. WebGPU runs inside the browser sandbox, validates commands and bounds-checks GPU memory access; it does not give pages direct hardware control. Still, complex shaders can trigger driver bugs or device loss, so feature-detect, keep a fallback and listen for device.lost. Features that use the GPU heavily should be opt-in or clearly explained.",
            },
        ],
        "related": ["virtualreality", "artificialintelligence", "edgecomputing"],
    },
]
