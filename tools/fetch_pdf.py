# -*- coding: utf-8 -*-
"""
尝试用 Python 下载「2024 全国大学生工业设计大赛 河南赛区」获奖名单 PDF，
并用已安装的 PyMuPDF（fitz）抽取文本，检索「开封大学 / 闫璐」。
如果成功，就把名单存成 txt 供后续核对。
"""
import urllib.request
import sys
from pathlib import Path

URL = "https://oss.henan.gov.cn/typtfile/20250108/416ca802f3fc4c8fa9fd595b37b07848.pdf"
OUT = Path("tools/tmp/gygysj-2024.pdf")
OUT.parent.mkdir(parents=True, exist_ok=True)

# 1) 下载
try:
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=45) as r:
        data = r.read()
    OUT.write_bytes(data)
    print("downloaded:", len(data), "bytes ->", OUT)
except Exception as e:
    print("DOWNLOAD FAIL:", type(e).__name__, repr(e))
    sys.exit(1)

# 2) 抽取文本
try:
    import fitz  # PyMuPDF
    doc = fitz.open(str(OUT))
    text = "\n".join(page.get_text() for page in doc)
    txt = OUT.with_suffix(".txt")
    txt.write_text(text, encoding="utf-8")
    print("pages:", doc.page_count, "| chars:", len(text), "| saved:", txt)
except Exception as e:
    print("EXTRACT FAIL:", type(e).__name__, repr(e))
    sys.exit(1)

# 3) 检索关键字
for kw in ["开封大学", "闫璐", "闫露", "阎璐", "严璐", "王泽崇", "李撒民"]:
    hits = [ln.strip() for ln in text.splitlines() if kw in ln]
    print(f"\n=== {kw}: {len(hits)} 处 ===")
    for h in hits[:25]:
        print("  ", h[:220])
