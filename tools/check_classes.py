# -*- coding: utf-8 -*-
"""轻量 QA：检查 HTML 里用到的 class 是否都在 CSS 里定义过，抓拼写错误。"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

css = ""
for f in (ROOT / "css").glob("*.css"):
    css += f.read_text(encoding="utf-8")

defined = set(re.findall(r"\.([A-Za-z][A-Za-z0-9_-]*)", css))

missing = {}
for f in sorted(ROOT.glob("*.html")):
    html = f.read_text(encoding="utf-8")
    used = set(re.findall(r'class="([^"]+)"', html))
    bad = set()
    for group in used:
        for name in group.split():
            if name not in defined:
                bad.add(name)
    if bad:
        missing[f.name] = bad

if missing:
    for page, bad in missing.items():
        print("MISSING in", page, "->", ", ".join(sorted(bad)))
else:
    print("OK: all classes used in HTML are defined in CSS")
