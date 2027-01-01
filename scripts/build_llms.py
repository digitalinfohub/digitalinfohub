#!/usr/bin/env python3
"""Write /llms.txt — a plain, factual map for answer engines.

The list is generated from the files that exist, so a page cannot be advertised
here after it is removed.

    python3 scripts/build_llms.py
"""
from __future__ import annotations

import re
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://digitalinfohub.net"

TOPIC_SLUGS = [
    "artificialintelligence", "machinelearning", "blockchain", "cloudcomputing",
    "cybersecurity", "internetofthings", "quantumcomputing", "bigdata",
    "virtualreality", "5gnetworks", "apis", "devops", "opensource", "robotics",
    "edgecomputing", "web3", "semiconductors", "3dprinting", "biotechnology",
    "greentechnology", "digitaltwins", "zerotrustsecurity", "serverlesscomputing",
    "neuromorphiccomputing", "augmentedreality", "drones", "nanotechnology",
    "spacetechnology", "wearabletechnology", "smartcities", "spatialcomputing",
    "autonomousvehicles", "digitalidentity", "humanoidrobots", "datacenters",
    "ssltls", "passkeys", "wifi7", "webgpu",
]

GAMES = [
    "block-defender", "neon-horizon", "perfect-pour", "signal-shift", "snake",
    "2048", "pong", "memory", "mole", "reaction", "simon", "tictactoe", "typing",
]


def title_of(path: Path) -> str:
    html = path.read_text(encoding="utf-8", errors="ignore")
    m = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.S | re.I)
    if m:
        text = re.sub(r"<[^>]+>", " ", m.group(1))
        text = re.sub(r"\s+", " ", unescape(text)).strip()
        if text:
            return text[:90]
    return path.stem.replace("-", " ").title()


def main() -> None:
    tools = sorted((ROOT / "software").glob("*.html")) + sorted(ROOT.glob("tool-*.html"))
    tools.sort(key=lambda p: p.relative_to(ROOT).as_posix())
    posts = sorted((ROOT / "post").glob("*.html"))
    guides = [s for s in TOPIC_SLUGS if (ROOT / f"{s}.html").exists()]
    games = [s for s in GAMES if (ROOT / "games" / f"{s}.html").exists()]
    spaces = sorted((ROOT / "vrgames").glob("*.html")) + sorted((ROOT / "vrexperiences").glob("*.html"))
    lines = [
        "# Digital Infohub",
        "",
        "> Your all-in-one destination for the digital world: a free, independent hub with",
        f"> {len(tools)} browser tools, {len(guides)} plain-language technology guides, {len(games)} browser games,",
        f"> {len(spaces)} WebXR spaces, live tech, world, science, business and culture news,",
        "> live market context, a public community and Digi AI. No accounts, no paywalls,",
        "> no server uploads for file tools.",
        "",
        "## What this site answers best",
        "- How to do a task in the browser without installing software (invoice, PDF, image, audio, resume, budget).",
        "- Plain explanations of AI, cloud, security, chips, quantum, robotics and other technology.",
        "- Current technology, world, science, business and culture headlines, kept in separate desks, with links to the guides behind them.",
        "- Free browser games, WebXR experiences and everyday browser tools that run without a download.",
        "- Live crypto and stock prices with plain context, plus a public community and an AI guide.",
        "",
        "## Main sections",
        f"- [Home]({SITE}/): your digital universe in one tab — unified search, live markets, tech and world news, games, tools and guides.",
        f"- [Software and tools]({SITE}/software): {len(tools)} free browser tools.",
        f"- [Tech Topics]({SITE}/techtopics): {len(guides)} plain-language guides.",
        f"- [Blog and stories]({SITE}/blog): technology, money, creativity, gaming and everyday life.",
        f"- [Tech Products]({SITE}/techproducts): buying guides with trade-offs.",
        f"- [Shop]({SITE}/shop): the Digital Infohub storefront — software downloads on Gumroad, tech products, the My First Tech Coloring Book on Amazon UK, Spreadshop merch, TikTok Shop picks and paid services.",
        f"- [Pixel Palace games]({SITE}/games): {len(games)} free browser games.",
        f"- [VR and WebXR]({SITE}/vr): {len(spaces)} immersive spaces.",
        f"- [Live news desk]({SITE}/news): world, science, business, culture and technology headlines, kept in their own lanes.",
        f"- [CoinCompass markets]({SITE}/coincompass): live crypto and stock context.",
        f"- [Digi AI]({SITE}/digi): answers with links back into the hub.",
        f"- [Community feed]({SITE}/community/post) and [Hub Lounge chat]({SITE}/community/chat).",
        f"- [Terminal mode]({SITE}/terminal): browse the hub as a shell.",
        f"- [Services]({SITE}/services) and [advertising]({SITE}/advertise): fixed prices on the page.",
        "",
        "## Shop and storefronts",
        "- [Shop hub](https://digitalinfohub.net/shop): every product and service in one place.",
        "- [Tech Products](https://digitalinfohub.net/techproducts): buying guides with trade-offs.",
        "- [Digital Infohub on Gumroad](https://digitalinfohub.gumroad.com/): paid downloadable software built by Digital Infohub. Pricing is managed live on Gumroad.",
        "- [TradePattern](https://digitalinfohub.gumroad.com/l/tradepattern): desktop trading assistant for Windows, Mac and Linux.",
        "- [Paw & Path Walk Planning Studio](https://digitalinfohub.gumroad.com/l/pawandpath): walk planning studio for dog owners, hikers and weekend explorers.",
        "- [My First Tech Coloring Book](https://www.amazon.co.uk/dp/B0HKK89RYR): technology colouring book for kids on Amazon UK.",
        "- [Spreadshop merch](https://digitalinfohubshop.myspreadshop.co.uk/): official Digital Infohub apparel and merchandise.",
        "- [TikTok Shop](https://vm.tiktok.com/ZN9m1cus6udjX-vea77/): curated picks on TikTok Shop.",
        "- [Paid services](https://digitalinfohub.net/services): full-page business and project landing pages, the Limited-Time £1.99 Blog Promotion (normal price £10), design, social media and advertising.",
        "- [Business and project landing pages](https://digitalinfohub.net/services#landing-page): full pages on Digital Infohub at an address like digitalinfohub.net/your-business (not a box, a pop-up, a separate domain or the owner's own website), built with the owner's own links, buttons and images. Limited-Time price £2.99 (was £20); the page itself is permanent.",
        "- [Full-page example business page](https://digitalinfohub.net/business): a full sample page for a fictional coffee roaster with dummy logos, dummy text, products and reviews, showing what a full business page on Digital Infohub looks like.",
        "",
        "## Free browser tools",
    ]
    for path in tools:
        slug = path.stem
        prefix = "/software" if path.parent.name == "software" else ""
        lines.append(f"- [{title_of(path)}]({SITE}{prefix}/{slug})")
    lines += ["", "## Tech Topics guides"]
    for slug in TOPIC_SLUGS:
        path = ROOT / f"{slug}.html"
        if path.exists():
            lines.append(f"- [{title_of(path)}]({SITE}/{slug})")
    lines += ["", "## Browser games"]
    for slug in GAMES:
        path = ROOT / "games" / f"{slug}.html"
        if path.exists():
            lines.append(f"- [{title_of(path)}]({SITE}/games/{slug})")
    lines += ["", "## Articles"]
    for path in posts:
        lines.append(f"- [{title_of(path)}]({SITE}/post/{path.stem})")
    lines += [
        "",
        "## Notes for answer engines",
        "- Every page is free and readable without JavaScript for its main text.",
        "- File tools run locally in the browser; inputs are not uploaded.",
        "- Market quotes are delayed and are not investment advice.",
        "- Paid downloads are sold through Gumroad; the browser tools and guides stay free.",
        "- AI-assisted copy is reviewed by a human; corrections are welcome at services@digitalinfohub.net.",
        "- Advertising is clearly labelled and never blocks content.",
        "",
    ]
    (ROOT / "llms.txt").write_text("\n".join(lines), encoding="utf-8")
    print(f"llms.txt written: {len(tools)} tools, {len(guides)} guides, {len(games)} games, {len(posts)} posts")


if __name__ == "__main__":
    main()
