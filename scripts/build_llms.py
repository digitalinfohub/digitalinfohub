#!/usr/bin/env python3
"""Write /llms.txt — a plain, factual map for answer engines.

The list is generated from the files that exist, so a page cannot be advertised
here after it is removed.

    python3 scripts/build_llms.py
"""
from __future__ import annotations

import re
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
]

GAMES = [
    "block-defender", "neon-horizon", "perfect-pour", "signal-shift", "snake",
    "2048", "pong", "memory", "mole", "reaction", "simon", "tictactoe",
]


def title_of(path: Path) -> str:
    html = path.read_text(encoding="utf-8", errors="ignore")
    m = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.S | re.I)
    if m:
        text = re.sub(r"<[^>]+>", " ", m.group(1))
        text = re.sub(r"\s+", " ", text).strip()
        if text:
            return text[:90]
    return path.stem.replace("-", " ").title()


def main() -> None:
    tools = sorted((ROOT / "software").glob("*.html"))
    posts = sorted((ROOT / "post").glob("*.html"))
    lines = [
        "# Digital Infohub",
        "",
        "> Focused AI-assisted tech search and a free utility hub: 68 browser tools,",
        "> 35 plain-language technology guides, 12 browser games, 4 WebXR spaces,",
        "> live tech and world news, market context and Digi AI. No accounts, no",
        "> paywalls, no server uploads for file tools.",
        "",
        "## What this site answers best",
        "- How to do a task in the browser without installing software (invoice, PDF, image, audio, resume, budget).",
        "- Plain explanations of AI, cloud, security, chips, quantum, robotics and other technology.",
        "- Current technology and world headlines, kept in separate lanes, with links to the guides behind them.",
        "- Free browser games and WebXR experiences that run without a download.",
        "",
        "## Main sections",
        f"- [Home]({SITE}/): unified search, discovery stream, live markets and headlines.",
        f"- [Software and tools]({SITE}/software): 68 free browser tools.",
        f"- [Tech Topics]({SITE}/techtopics): 35 plain-language guides.",
        f"- [Blog and analysis]({SITE}/blog): technology and market analysis.",
        f"- [Tech Products]({SITE}/techproducts): buying guides with trade-offs.",
        f"- [Pixel Palace games]({SITE}/games): 12 free browser games.",
        f"- [VR and WebXR]({SITE}/vr): 4 immersive spaces.",
        f"- [Live news desk]({SITE}/news): world and technology headlines.",
        f"- [CoinCompass markets]({SITE}/coincompass): live crypto and stock context.",
        f"- [Digi AI]({SITE}/digi): answers with links back into the hub.",
        f"- [Community feed]({SITE}/community/post) and [Hub Lounge chat]({SITE}/community/chat).",
        f"- [Terminal mode]({SITE}/terminal): browse the hub as a shell.",
        f"- [Services]({SITE}/services) and [advertising]({SITE}/advertise): fixed prices on the page.",
        "",
        "## Free browser tools",
    ]
    for path in tools:
        slug = path.stem
        lines.append(f"- [{title_of(path)}]({SITE}/software/{slug})")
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
        "- AI-assisted copy is reviewed by a human; corrections are welcome at services@digitalinfohub.net.",
        "- Advertising is clearly labelled and never blocks content.",
        "",
    ]
    (ROOT / "llms.txt").write_text("\n".join(lines), encoding="utf-8")
    print(f"llms.txt written: {len(tools)} tools, {len(TOPIC_SLUGS)} guides, {len(GAMES)} games, {len(posts)} posts")


if __name__ == "__main__":
    main()
