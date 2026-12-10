#!/usr/bin/env python3
"""Add the December 2026 post links to the three matching guides.

build_topics.py regenerates the guides, so run this after it:

    python3 scripts/build_topics.py && python3 scripts/link_new_posts.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

LINKS = {
    "artificialintelligence.html": (
        '<p class="lede">Artificial intelligence is the branch of computer science that builds systems able to do work we normally associate with human judgement, from understanding a sentence to recognising a face in a crowd.</p>',
        '<p class="dih-newlinks"><b>New this week:</b> <a href="/post/ai-agents-moving-into-everyday-work">AI agents are moving into everyday work</a> and <a href="/post/nano-banana-3-precision-image-editing">Nano Banana 3 makes image editing more precise</a>.</p>',
    ),
    "cybersecurity.html": (
        '<p class="lede">Cybersecurity is the work of keeping systems, data and people safe from digital attack, and of recovering quickly when something goes wrong anyway.</p>',
        '<p class="dih-newlinks"><b>New this week:</b> <a href="/post/google-mit-quantum-computer-encryption">why the Google and MIT quantum plan makes encryption readiness matter</a>.</p>',
    ),
    "quantumcomputing.html": (
        '<p class="lede">A quantum computer uses the physics of very small systems to perform certain calculations in ways classical computers cannot do efficiently.</p>',
        '<p class="dih-newlinks"><b>New this week:</b> <a href="/post/google-mit-quantum-computer-encryption">Google plans a quantum computer at MIT — and why encryption readiness matters</a>.</p>',
    ),
}

changed = 0
for name, (anchor, block) in LINKS.items():
    path = ROOT / name
    if not path.exists():
        print("missing", name)
        continue
    html = path.read_text(encoding="utf-8")
    if 'class="dih-newlinks"' in html:
        continue
    if anchor not in html:
        print("anchor not found:", name)
        continue
    path.write_text(html.replace(anchor, anchor + "\n      " + block, 1), encoding="utf-8")
    changed += 1
print(f"linked new posts on {changed} guide(s)")
