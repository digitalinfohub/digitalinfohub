# Content data for the Tech Topic guide pages (part 9).
# Each entry renders to /<slug> via scripts/build_topics.py.

TOPICS = [
    {
        "slug": "wifi7",
        "name": "Wi-Fi 7",
        "short": "Wi-Fi 7",
        "icon": "📶",
        "category": "Infrastructure",
        "title": "Wi-Fi 7: What Multi-Link Operation and 320 MHz Really Change",
        "meta": "A plain-language guide to Wi-Fi 7 (802.11be): how multi-link operation, 320 MHz channels and 4096-QAM work, why your broadband plan still sets the speed limit, and when a router upgrade is worth it.",
        "lede": "Wi-Fi 7 is more than a bigger speed number on the box. It lets devices use several radio bands at once and carve out wider channels, which changes reliability and latency as much as throughput.",
        "image": "https://images.unsplash.com/photo-1602823284936-463177448097?q=80&w=1200&h=630&fit=crop&auto=format",
        "wiki": "https://en.wikipedia.org/wiki/Wi-Fi_7",
        "keywords": ["Wi-Fi 7", "802.11be", "multi-link operation", "MLO", "320 MHz", "4096-QAM", "6 GHz", "Wi-Fi router upgrade"],
        "updated": "2026-12-15",
        "intro": [
            "Wi-Fi 7 is the marketing name for the IEEE 802.11be standard. It builds on Wi-Fi 6 and Wi-Fi 6E with wider channels, denser modulation and, most importantly, the ability for one device to send and receive across several bands at the same time. The Wi-Fi Alliance began certifying Wi-Fi 7 products in January 2024.",
            "That last feature is the one people notice. Peak speeds make headlines, but most homes are limited by their broadband line, distance from the router and interference. This guide explains what Wi-Fi 7 actually changes, how it works, and when a new router will or will not help.",
        ],
        "sections": [
            {
                "id": "what-changes",
                "h": "What Wi-Fi 7 changes",
                "p": [
                    "Wi-Fi 7 uses the three unlicensed bands introduced across Wi-Fi 6 and Wi-Fi 6E: 2.4 GHz for range, 5 GHz for a balance of speed and coverage, and 6 GHz for short-range speed. The difference is how a Wi-Fi 7 radio uses them. The standard adds 320 MHz channel width, 4096-QAM modulation, up to 16 spatial streams and several techniques for packing traffic more efficiently.",
                    "The headline theoretical rate is about 46 Gbps, more than four times the 9.6 Gbps ceiling often quoted for Wi-Fi 6. Treat those numbers like a car's top speed on a closed track: they describe the radio link under ideal conditions, not what your phone will see in a brick-walled living room.",
                ],
                "list": [
                    "320 MHz channels: twice the widest channel of Wi-Fi 6E, available only in the 6 GHz band.",
                    "4096-QAM: each radio symbol carries 12 bits instead of 10, about 20% more peak throughput in good signal conditions.",
                    "Multi-link operation (MLO): one device can use multiple bands or channels at once.",
                    "Multi-RU and puncturing: the router can use small leftover slices of spectrum and skip interfered sub-channels inside a wide channel.",
                ],
                "callout": "Wi-Fi 7 raises the ceiling, but its everyday advantage is usually a steadier, lower-latency connection rather than a much larger number on a speed test.",
            },
            {
                "id": "mlo",
                "h": "Multi-link operation: the feature that matters",
                "p": [
                    "Wi-Fi 6 devices connect on one band at a time. Multi-link operation lets a Wi-Fi 7 access point and client set up links on 2.4, 5 and 6 GHz together and decide per packet where traffic goes. A video call can stay on a clean 6 GHz link while a download uses 5 GHz, and if one link degrades the traffic can move to another without dropping the connection.",
                    "MLO is the main reason Wi-Fi 7 feels responsive under load. It reduces the wait for airtime when many devices share the network, which helps gaming, video calls and crowded households. The benefit needs Wi-Fi 7 on both ends: a Wi-Fi 7 router and a Wi-Fi 6 laptop will still talk, but that laptop uses the older rules on one band.",
                ],
                "list": [
                    "Both the router and the client device must support Wi-Fi 7 for MLO.",
                    "Router makers implement MLO in different ways, so mixed brands can behave differently.",
                    "Battery life can improve when the device can choose the most efficient link, though radios still cost power.",
                ],
            },
            {
                "id": "speed-limits",
                "h": "Speed limits in the real world",
                "p": [
                    "Your internet speed is usually the first ceiling. A 1 Gbps fibre plan cannot deliver more than 1 Gbps over Wi-Fi, and most people have much slower broadband than the 5 to 10 Gbps that Wi-Fi 7 hardware advertises. Wi-Fi 7 helps most when you move large files between devices on the local network, back up to a NAS, use VR or run many devices at once.",
                    "Distance and walls matter more at 6 GHz than at 2.4 GHz. The 6 GHz band has more spectrum and less interference, but it is absorbed more quickly by walls and floors. A 320 MHz channel can also overlap with other networks and be unavailable in some countries or channels. When the widest channel is blocked, Wi-Fi 7 falls back to 160 MHz or uses puncturing.",
                ],
                "list": [
                    "Check your broadband plan before buying a faster router.",
                    "For a desktop or TV that never moves, a network cable is still cheaper and more reliable.",
                    "A single Wi-Fi 7 router rarely covers a whole house at 6 GHz; mesh systems need a wired or strong wireless backhaul.",
                ],
            },
            {
                "id": "upgrade",
                "h": "Do you need to upgrade?",
                "p": [
                    "If your Wi-Fi 6 or Wi-Fi 5 network is reliable and your internet plan is under a gigabit, a Wi-Fi 7 router will not change much. The money is usually better spent on a wired backhaul, a better router position or a mesh node where the signal is weak. Upgrade when you have Wi-Fi 7 devices, a congested network with many users, a multi-gigabit plan or latency-sensitive work.",
                    "Wi-Fi 7 is also a multi-year purchase. Check that the router supports WPA3, has at least 2.5 Gbps Ethernet ports if your plan is above 1 Gbps, and has enough wired ports for your desk and TV. A fast radio connected to a 1 Gbps Ethernet port cannot serve more than that wired limit to a single device. Using 6 GHz as a dedicated backhaul between mesh nodes can still improve coverage even if your phones are older.",
                ],
                "list": [
                    "Upgrade for reliability and latency when you have many devices or a busy home.",
                    "Wait if your current router is stable and your internet plan is below 1 Gbps.",
                    "Prefer tri-band routers with a fast Ethernet uplink if you move big files locally.",
                ],
            },
            {
                "id": "security",
                "h": "Security and setup",
                "p": [
                    "Wi-Fi Alliance certification for Wi-Fi 7 requires WPA3 support. WPA3-Personal replaces the old pre-shared key handshake with SAE, which limits offline password guessing, and WPA3-Enterprise adds stronger options for organisations. A Wi-Fi 7 router can also run a mixed mode so older WPA2 devices still connect, but the strongest protection comes when all devices use WPA3.",
                    "A new router still needs sensible setup. Change the default administrator password, keep firmware updated and put smart-home devices on a separate guest network if the router supports one. MLO and wider channels do not protect against a weak Wi-Fi password or a router left with remote administration enabled.",
                ],
                "list": [
                    "Turn on WPA3 and use a long, unique Wi-Fi passphrase.",
                    "Update firmware and disable remote administration unless you need it.",
                    "Use the guest network for visitors and smart-home gadgets.",
                ],
            },
            {
                "id": "outlook",
                "h": "What comes next",
                "p": [
                    "Wi-Fi 7 is still rolling out. Phones, laptops and routers arrived first, and more devices are following. Cost is the main reason to wait: a good Wi-Fi 6 or Wi-Fi 6E router is much cheaper and often enough for streaming, work and study. Wi-Fi 8 is already in development, but it is years from certified products and focuses on reliability rather than raw speed.",
                    "The practical advice is simple. Buy Wi-Fi 7 when you are replacing an old or unreliable router anyway, when you have devices that can use it, or when your local network is the bottleneck. If your problem is a weak signal in one room, fix the coverage first.",
                ],
                "callout": "Wi-Fi 7 is a long-term platform, not a magic upgrade. The best results come when the router, the devices and the wired connection behind it are all ready.",
            },
        ],
        "facts": [
            "Wi-Fi 7 is the Wi-Fi Alliance name for the IEEE 802.11be standard.",
            "Multi-link operation lets a device use several bands at once for lower latency and better reliability.",
            "320 MHz channels and 4096-QAM raise peak throughput, but the gains need clean spectrum and compatible hardware.",
            "Wi-Fi Alliance certification requires WPA3 support, while older Wi-Fi devices still connect.",
        ],
        "faq": [
            {
                "q": "Is Wi-Fi 7 worth upgrading to?",
                "a": "It depends on what you have. If your current router is stable and your broadband is under 1 Gbps, a Wi-Fi 7 router may not feel different. The upgrade is worth it when you have Wi-Fi 7 devices, a crowded network, a multi-gigabit plan or latency-sensitive work. Fixing coverage with a mesh node or a cable often helps more for less money.",
            },
            {
                "q": "Do I need Wi-Fi 7 devices to benefit from a Wi-Fi 7 router?",
                "a": "For the new features, yes. A Wi-Fi 7 router is backwards compatible, so older phones and laptops still connect on their own standard. Multi-link operation, 320 MHz channels and 4096-QAM need a Wi-Fi 7 device at the other end. Older devices may still see better stability when the router is less congested.",
            },
            {
                "q": "How fast is Wi-Fi 7 really?",
                "a": "Peak theoretical rates reach about 46 Gbps, but real devices see far less. Broadband speed, distance, walls, interference and the number of antennas all reduce it. Most homes will notice better latency and reliability more than a dramatic speed-test jump, especially when the internet plan is the bottleneck.",
            },
            {
                "q": "Is Wi-Fi 7 secure?",
                "a": "Yes, when it is set up properly. Wi-Fi Alliance certification requires WPA3, which is stronger than WPA2, and the router can use mixed mode for older devices. Use a long unique passphrase, change the admin password, keep firmware updated and put smart devices on a guest network. The new radio features do not replace basic security habits.",
            },
        ],
        "related": ["5gnetworks", "edgecomputing", "internetofthings"],
    },
]
