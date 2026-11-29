# -*- coding: utf-8 -*-
"""下载开封大学学生获奖汇总 PDF，抽取文本并检索创客/挑战杯/工业设计/3D/机器人等关键词。"""
import urllib.request
from pathlib import Path
import fitz

URL = "https://www.kfu.edu.cn/__local/C/5D/B0/D1E739F6B88D099C7E2AEB06F7A_7468430F_589FD3.pdf"
OUT = Path("tools/tmp/awards.pdf")
OUT.parent.mkdir(parents=True, exist_ok=True)

req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
data = urllib.request.urlopen(req, timeout=45).read()
OUT.write_bytes(data)
print("downloaded", len(data), "bytes")

doc = fitz.open(str(OUT))
text = "\n".join(p.get_text() for p in doc)
Path("tools/tmp/awards.txt").write_text(text, encoding="utf-8")
print("pages:", doc.page_count, "chars:", len(text))

KW = ["创客", "挑战杯", "工业设计", "3D打印", "3D 打印", "机器人", "创新创业", "99度", "技能大赛", "智能制造", "机械设计与制造"]
for kw in KW:
    hits = [ln.strip() for ln in text.splitlines() if kw in ln]
    if hits:
        print(f"\n=== {kw} ({len(hits)}) ===")
        for h in hits[:18]:
            print("  ", h[:200])
