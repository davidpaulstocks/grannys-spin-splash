"""Cuts the top-down tour bus (_art_inbox/bus/sheet-bus-top.jpg: one bus, nose up, on white) into
public/sprites/bus/bus_top.webp, plus bus_top_left.webp / bus_top_right.webp (the same picture turned
BANK_DEG about its centre, for a bus banking into a bend), and writes bus_top.anchor.json and the contact
sheet reports/bus-top-contact.png. Run from the project root: python3 tools/cut-bus-top.py"""
import json
import os
from collections import deque
from PIL import Image

SRC = "_art_inbox/bus/sheet-bus-top.jpg"
OUT = "public/sprites/bus"
WHITE = 236
HEIGHT = 220
MARGIN = 0.04
BANK_DEG = 12


def cut_out(im):
    """Floods white inwards from the border (enclosed whites stay) and softens the edge by 1 px."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or seen[y * w + x]:
            continue
        if min(px[x, y][:3]) < WHITE:
            continue
        seen[y * w + x] = 1
        px[x, y] = (255, 255, 255, 0)
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    a = im.split()[3]
    ap = a.load()
    soft = a.copy()
    sp = soft.load()
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if ap[x, y] == 255 and 0 in (ap[x + 1, y], ap[x - 1, y], ap[x, y + 1], ap[x, y - 1]):
                sp[x, y] = 128
    im.putalpha(soft)
    return im


def save(im, name):
    im.save(f"{OUT}/{name}.webp", quality=80, method=6)
    print(name, im.size, os.path.getsize(f"{OUT}/{name}.webp"), "bytes")


os.makedirs(OUT, exist_ok=True)
sheet = cut_out(Image.open(SRC))
box = sheet.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()
m = round(max(box[2] - box[0], box[3] - box[1]) * MARGIN)
bus = sheet.crop((box[0] - m, box[1] - m, box[2] + m, box[3] + m))
bus = bus.resize((round(bus.size[0] * HEIGHT / bus.size[1]), HEIGHT), Image.LANCZOS)
save(bus, "bus_top")
left = bus.rotate(BANK_DEG, resample=Image.BICUBIC, expand=True)    # counter-clockwise: the nose swings left
right = bus.rotate(-BANK_DEG, resample=Image.BICUBIC, expand=True)  # clockwise: the nose swings right
save(left, "bus_top_left")
save(right, "bus_top_right")
json.dump({"size": list(bus.size), "nose": "up", "noseAngleDeg": -90,
           "note": "Nose points to the top of the picture. bus_top_left / bus_top_right are the same picture turned 12 degrees (expand=True, so their size is larger); centre of rotation is the picture centre.",
           "bankDeg": BANK_DEG, "bankSizes": {"left": list(left.size), "right": list(right.size)},
           "exhaust": {"x": round(bus.size[0] * 0.62), "y": round(bus.size[1] * 0.93)}},
          open(f"{OUT}/bus_top.anchor.json", "w"), indent=1)
os.makedirs("reports", exist_ok=True)
sheet_img = Image.new("RGB", (3 * 260, 300), (150, 190, 120))
for i, im in enumerate((left, bus, right)):
    sheet_img.paste(im, (i * 260 + (260 - im.size[0]) // 2, (300 - im.size[1]) // 2), im)
sheet_img.save("reports/bus-top-contact.png")
