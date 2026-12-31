#!/usr/bin/env python3
"""Website gate: every page, link, button and phone-view rule checked."""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).parent
PAGES = ["index.html", "security.html", "download.html", "privacy.html", "terms.html", "support.html"]
NAV = ["index.html", "security.html", "download.html", "privacy.html", "terms.html", "support.html"]
failures = []

theme = (ROOT / "theme.css").read_text()
for rule in ["@media(max-width:560px)", ".btn{display:block", "flex-wrap:wrap", "box-sizing:border-box"]:
    if rule not in theme:
        failures.append(f"theme.css missing phone rule: {rule}")

for page in PAGES:
    path = ROOT / page
    if not path.exists():
        failures.append(f"missing page {page}")
        continue
    html = path.read_text()
    if 'name="viewport"' not in html:
        failures.append(f"{page}: no viewport")
    if 'href="theme.css"' not in html:
        failures.append(f"{page}: not using shared theme")
    if "style=" in html:
        failures.append(f"{page}: inline style found")
    if "<style" in html:
        failures.append(f"{page}: style block found")
    if "prototype" not in html.lower():
        failures.append(f"{page}: honest prototype status missing")
    for target in NAV:
        if f'href="{target}"' not in html:
            failures.append(f"{page}: nav/footer missing {target}")
    for href in re.findall(r'href="([^"]+)"', html):
        if href.startswith(("http://", "https://", "#", "mailto:")):
            continue
        resolved_path = ROOT / pathlib.Path(href.split("#")[0].split("?")[0]).resolve()
if not ROOT in resolved_path.parents and resolved_path != ROOT:
    failures.append(f"{page}: broken internal link {href}")
elif not resolved_path.exists():
    failures.append(f"{page}: broken internal link {href}")
            failures.append(f"{page}: broken internal link {href}")

print(f"pages checked: {len(PAGES)}/{len(PAGES)}")
if failures:
    print("FAIL")
    for failure in failures:
        print("-", failure)
    sys.exit(1)
print("PASS: all pages, links, nav, footer, theme and phone rules")
