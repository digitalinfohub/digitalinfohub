#!/usr/bin/env python3
"""Inject the pre-paint accent initializer and the interface-language script
into every page.

The accent must be on <html> before the first paint, otherwise a saved colour
flashes blue and then changes. The language script is loaded on every page so
the top navigation can be translated without a reload.

Idempotent: re-running only fills in what is missing. Generated folders that
are rebuilt by other scripts (post/, techtopics guides) are handled by running
this after the generators; _arcade holds build sources, not pages.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
V = "20270326"
MARK = "data-hub-accent-boot"
LANG_TAG = f'<script src="/assets/hub-lang.js?v={V}" defer></script>'

BOOT = """<script data-hub-accent-boot>/* saved favourite colour, applied before first paint */(function(){try{var c=localStorage.getItem('hub_accent_color');if(!c){var p=JSON.parse(localStorage.getItem('dih_hub_profile')||'null');c=p&&p.color||''}if(!c)return;var h=c.trim().replace('#','');if(!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(h))return;if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];var n=parseInt(h,16),r=n>>16&255,g=n>>8&255,b=n&255;function f(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}var L=.2126*f(r)+.7152*f(g)+.0722*f(b),ink=L>.42?'#111827':'#fff',t=L<.2?255:0,hr=Math.round(r+(t-r)*.16),hg=Math.round(g+(t-g)*.16),hb=Math.round(b+(t-b)*.16),s=document.documentElement.style;s.setProperty('--hub-accent','#'+h);s.setProperty('--hub-accent-hover','rgb('+hr+','+hg+','+hb+')');s.setProperty('--hub-accent-soft','rgba('+r+','+g+','+b+',.14)');s.setProperty('--hub-accent-line','rgba('+r+','+g+','+b+',.42)');s.setProperty('--hub-accent-contrast',ink);s.setProperty('--dih-accent','#'+h);s.setProperty('--dih-accent-soft','rgba('+r+','+g+','+b+',.13)');s.setProperty('--dih-accent-glow','rgba('+r+','+g+','+b+',.3)');document.documentElement.setAttribute('data-hub-color','#'+h)}catch(e){}})();</script>"""

skipped, touched, already = [], [], 0
for path in sorted(ROOT.rglob("*.html")):
    rel = path.relative_to(ROOT)
    if any(part in {"_arcade", "artifacts", "node_modules", ".git"} for part in rel.parts) or rel.as_posix() == "business.html":
        skipped.append(str(rel))
        continue
    html = path.read_text(encoding="utf-8")
    new = html
    if MARK not in new and "</head>" in new:
        new = new.replace("</head>", BOOT + "\n</head>", 1)
    if "assets/hub-lang.js" not in new:
        if re.search(r'<script src="/assets/site\.js[^"]*" defer></script>', new):
            new = re.sub(r'(<script src="/assets/site\.js[^"]*" defer></script>)', LANG_TAG + r"\n\1", new, count=1)
        elif "</body>" in new:
            new = new.replace("</body>", LANG_TAG + "\n</body>", 1)
    if new == html:
        already += 1
    else:
        path.write_text(new, encoding="utf-8")
        touched.append(str(rel))
print(f"pages updated: {len(touched)}; already complete: {already}; skipped sources: {len(skipped)}")
print("sample:", ", ".join(touched[:6]))
