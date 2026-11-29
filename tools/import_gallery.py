# -*- coding: utf-8 -*-
"""
把 3D 打印作品照片导入为网站画廊：
- 读取 C:\\Users\\qingy\\Downloads\\作品 下的照片
- 自动纠正手机 EXIF 方向
- 缩放到最大宽度 1200px，质量 80（网页用）
- 输出到 assets/photos/3d-print/3dprint-NN.jpg
- 生成 data/gallery.js（window.GALLERY 数组）
"""
from pathlib import Path
from PIL import Image, ImageOps
import json

SRC = Path(r"C:\Users\qingy\Downloads\作品")
DST = Path("assets/photos/3d-print")
DST.mkdir(parents=True, exist_ok=True)

EXTS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
files = sorted([p for p in SRC.iterdir() if p.is_file() and p.suffix.lower() in EXTS])

items = []
for i, p in enumerate(files, 1):
    try:
        im = Image.open(p)
        im = ImageOps.exif_transpose(im)  # 纠正手机方向
        im = im.convert("RGB")
        w, h = im.size
        if w > 1200:
            nh = max(1, int(h * 1200 / w))
            im = im.resize((1200, nh), Image.LANCZOS)
        out = DST / f"3dprint-{i:02d}.jpg"
        im.save(out, "JPEG", quality=80, optimize=True, progressive=True)
        kb = out.stat().st_size // 1024
        items.append({
            "src": out.as_posix(),
            "alt": f"3D 打印作品 {i:02d}",
        })
        print(f"[{i:02d}] {p.name:28s} {w}x{h} -> {out.name} ({kb} KB)")
    except Exception as e:
        print(f"[{i:02d}] SKIP {p.name}: {type(e).__name__} {e}")

# 生成 data/gallery.js
lines = ["/* 自动生成：3D 打印成果展示。重新导入请跑 tools/import_gallery.py */", "window.GALLERY = ["]
for it in items:
    lines.append(f'  {{ src: "{it["src"]}", alt: "{it["alt"]}" }},')
lines.append("];")
Path("data/gallery.js").write_text("\n".join(lines) + "\n", encoding="utf-8")

total_kb = sum((Path(it["src"]).stat().st_size for it in items)) // 1024
print(f"\nDONE: {len(items)} images, total {total_kb} KB -> assets/photos/3d-print/")
print("WROTE: data/gallery.js")
