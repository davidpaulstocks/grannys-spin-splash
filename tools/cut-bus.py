"""Cuts the tour bus sheet (_art_inbox/bus/sheet-bus.jpg: a bus and one spare wheel on white) into
public/sprites/bus/bus_body.webp and bus_wheel.webp. Also writes public/sprites/bus/bus.anchor.json (anchors measured by hand, below). Run from the project root: python3 tools/cut-bus.py"""
import json
import os
from collections import deque
from PIL import Image

SRC = "_art_inbox/bus/sheet-bus.jpg"
OUT = "public/sprites/bus"
WHITE = 236
BODY_W = 1000
WHEEL_PX = 220
MARGIN = 0.04


def cut_out(im: Image.Image) -> Image.Image:
    """Floods white inwards from the border (so enclosed whites stay) and softens the edge by 1 px."""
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
    # soften: any opaque pixel touching a transparent one gets half alpha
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


def components(im: Image.Image):
    """Bounding boxes of connected opaque shapes, biggest first."""
    a = im.split()[3]
    w, h = a.size
    ap = a.load()
    seen = bytearray(w * h)
    boxes = []
    for sy in range(0, h, 2):
        for sx in range(0, w, 2):
            if ap[sx, sy] < 128 or seen[sy * w + sx]:
                continue
            x0 = x1 = sx; y0 = y1 = sy; n = 0
            q = deque([(sx, sy)])
            seen[sy * w + sx] = 1
            while q:
                x, y = q.popleft(); n += 1
                x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y)
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and ap[nx, ny] >= 128:
                        seen[ny * w + nx] = 1
                        q.append((nx, ny))
            boxes.append((n, (x0, y0, x1 + 1, y1 + 1)))
    boxes.sort(reverse=True)
    return [b for n, b in boxes if n > 2000]


def crop_margin(im: Image.Image, box):
    w, h = box[2] - box[0], box[3] - box[1]
    m = round(max(w, h) * MARGIN)
    return im.crop((box[0] - m, box[1] - m, box[2] + m, box[3] + m)), (box[0] - m, box[1] - m)


os.makedirs(OUT, exist_ok=True)
sheet = cut_out(Image.open(SRC))
boxes = components(sheet)
body_box, wheel_box = boxes[0], boxes[-1]
print("components", boxes)
body, origin = crop_margin(sheet, body_box)
scale = BODY_W / body.size[0]
body = body.resize((BODY_W, round(body.size[1] * scale)), Image.LANCZOS)
body.save(f"{OUT}/bus_body.webp", quality=86, method=6)
wheel, _ = crop_margin(sheet, wheel_box)
wheel = wheel.resize((WHEEL_PX, WHEEL_PX), Image.LANCZOS)
wheel.save(f"{OUT}/bus_wheel.webp", quality=88, method=6)
print("body", body.size, "scale", scale, "origin", origin)

# Anchors were measured by hand once on a 100-px grid laid over the shipped body (1000 px wide); if the sheet
# is repainted and recut, re-measure these.
ANCHORS = {
    "size": [body.size[0], body.size[1]],
    "wheels": [{"x": 258, "y": 630, "r": 76}, {"x": 760, "y": 630, "r": 76}],
    "driverWindow": {"x": 760, "y": 362, "w": 95, "h": 98},
    "windows": [
        {"x": 148, "y": 360, "w": 122, "h": 100},
        {"x": 290, "y": 360, "w": 133, "h": 100},
        {"x": 442, "y": 360, "w": 135, "h": 100},
        {"x": 597, "y": 360, "w": 132, "h": 100},
    ],
    "deckRimY": 207,
    "deckSpan": {"x0": 350, "x1": 830},
    "exhaust": {"x": 42, "y": 624},
}
json.dump(ANCHORS, open(f"{OUT}/bus.anchor.json", "w"), indent=1)
print(json.dumps(ANCHORS))
