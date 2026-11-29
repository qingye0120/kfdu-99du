# -*- coding: utf-8 -*-
"""导入「工作室一角」照片：荣誉墙 + 作品展柜（压缩到 1280px）。"""
from pathlib import Path
from PIL import Image, ImageOps

SRC = [
    (r"C:\Users\qingy\.dsh\attachments\v1\objects\c5\c50ab7376fcb483820f9647cef777dd7a58c00b8c23acc5e599570204e16738a",
     "assets/photos/honor-wall.jpg"),
    (r"C:\Users\qingy\.dsh\attachments\v1\objects\e4\e46c0371338d51632ae4aa77422bd980a27be5da6f7b39d6bffd74632d16ab08",
     "assets/photos/work-cabinet.jpg"),
]

for src, dst in SRC:
    im = Image.open(src)
    im = ImageOps.exif_transpose(im).convert("RGB")
    w, h = im.size
    if w > 1280:
        nh = int(h * 1280 / w)
        im = im.resize((1280, nh), Image.LANCZOS)
    dst = Path(dst)
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, "JPEG", quality=82, optimize=True, progressive=True)
    print(dst, im.size, dst.stat().st_size // 1024, "KB")
