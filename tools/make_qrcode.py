# -*- coding: utf-8 -*-
"""
生成网站二维码海报（黑白高对比，适合打印/分享）。
- 调公开二维码接口生成 QR（优先 api.qrserver.com，失败回退 quickchart.io）
- 用 Pillow 在下方加标题和网址
"""
import urllib.request, urllib.parse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

URL = "https://qingye0120.github.io/kfdu-99du/"
OUT = Path("assets/qrcode.png")
OUT.parent.mkdir(parents=True, exist_ok=True)
TMP = Path("tools/tmp/qr_raw.png")
TMP.parent.mkdir(parents=True, exist_ok=True)

def fetch(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    return urllib.request.urlopen(req, timeout=timeout).read()

qr_bytes = None
# 1) api.qrserver.com
try:
    u = "https://api.qrserver.com/v1/create-qr-code/?size=800x800&ecc=H&margin=2&data=" + urllib.parse.quote(URL, safe="")
    qr_bytes = fetch(u)
    print("source: api.qrserver.com")
except Exception as e:
    print("qrserver failed:", e)

# 2) fallback quickchart.io
if not qr_bytes:
    u = "https://quickchart.io/qr?text=" + urllib.parse.quote(URL, safe="") + "&size=800&ecLevel=H&margin=2"
    qr_bytes = fetch(u)
    print("source: quickchart.io")

if not qr_bytes[:8].startswith(b"\x89PNG"):
    raise SystemExit("下载的不是 PNG")
TMP.write_bytes(qr_bytes)
print("qr bytes:", len(qr_bytes))

qr = Image.open(TMP).convert("RGB").resize((760, 760), Image.LANCZOS)

W, H = 960, 1130
canvas = Image.new("RGB", (W, H), "white")
canvas.paste(qr, ((W - 760) // 2, 40))
draw = ImageDraw.Draw(canvas)

def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()

f_big = font("C:/Windows/Fonts/msyhbd.ttc", 46)
f_small = font("C:/Windows/Fonts/msyh.ttc", 26)
f_mono = font("C:/Windows/Fonts/consola.ttf", 22)

def center(text, f, y, fill):
    w = draw.textlength(text, font=f)
    draw.text(((W - w) / 2, y), text, font=f, fill=fill)

center("99度创客空间", f_big, 845, "#0b1220")
center("扫码访问 · 差一度，就沸腾", f_small, 918, "#555555")
center("qingye0120.github.io/kfdu-99du", f_mono, 968, "#888888")

canvas.save(OUT, "PNG")
print("saved:", OUT, canvas.size)
