"""Cuts the Concert UI sheet (_art_inbox/ui/sheet-ui.jpg: fifteen painted pieces on white, four rows) into
public/sprites/ui/concert/*.webp and writes public/sprites/ui/concert/ui.sizes.json (each picture's size).
White is flooded in from the border (like tools/cut-bus.py); pieces are found as blobs after a wide dilation so
sparkles and halos stay with their object. Run from the project root: python3 tools/cut-ui.py"""
import json
import os
from collections import deque
from PIL import Image, ImageFilter

SRC = "_art_inbox/ui/sheet-ui.jpg"
OUT = "public/sprites/ui/concert"
WHITE = 236
GROUP_SCALE = 4
GROUP_DILATE = 12
MARGIN = 0.03
# reading order: row by row, left to right
NAMES = [
    "buy_ready", "buy_saving", "buy_locked",
    "price_plate", "close", "pause_round", "ghost_ring",
    "clapper", "gramophone", "offer_card", "record",
    "chest_prize", "lock_closed", "lock_cracked", "lock_open",
]
# longest side in px of each shipped picture
MAX_SIDE = {"buy_ready": 640, "buy_saving": 640, "buy_locked": 640, "offer_card": 640, "price_plate": 360,
            "chest_prize": 320, "gramophone": 300, "record": 280, "ghost_ring": 280}
DEFAULT_SIDE = 200
# pieces with see-through gaps (a ring, padlock shackles): every near-white pixel goes, not only the outside
HOLES = {"ghost_ring", "lock_closed", "lock_cracked", "lock_open"}


def clear_holes(im):
    """Makes every near-white pixel see-through (the gaps inside a ring or a shackle)."""
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and min(r, g, b) >= WHITE:
                px[x, y] = (255, 255, 255, 0)
    return im


def cut_out(im):
    """Floods white inwards from the border and softens the edge by 1 px."""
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


def groups(im):
    """Bounding boxes (full-size px) of blobs of the dilated alpha, those over a minimum size."""
    a = im.split()[3].point(lambda v: 255 if v > 100 else 0)
    small = a.resize((a.width // GROUP_SCALE, a.height // GROUP_SCALE), Image.NEAREST)
    small = small.filter(ImageFilter.MaxFilter(GROUP_DILATE // GROUP_SCALE * 2 + 1))
    w, h = small.size
    sp = small.load()
    seen = bytearray(w * h)
    boxes = []
    for sy in range(h):
        for sx in range(w):
            if sp[sx, sy] < 128 or seen[sy * w + sx]:
                continue
            x0 = x1 = sx; y0 = y1 = sy; n = 0
            q = deque([(sx, sy)]); seen[sy * w + sx] = 1
            while q:
                x, y = q.popleft(); n += 1
                x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y)
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and sp[nx, ny] >= 128:
                        seen[ny * w + nx] = 1; q.append((nx, ny))
            if n > 150:
                boxes.append([x0 * GROUP_SCALE, y0 * GROUP_SCALE, (x1 + 1) * GROUP_SCALE, (y1 + 1) * GROUP_SCALE])
    return boxes


def tight(im, box):
    """Crops to the pixels that are really opaque inside the box, plus a margin."""
    sub = im.crop(box)
    bb = sub.split()[3].point(lambda v: 255 if v > 60 else 0).getbbox()
    sub = sub.crop(bb)
    m = round(max(sub.size) * MARGIN)
    out = Image.new("RGBA", (sub.width + 2 * m, sub.height + 2 * m), (255, 255, 255, 0))
    out.paste(sub, (m, m))
    return out


os.makedirs(OUT, exist_ok=True)
sheet = cut_out(Image.open(SRC))
boxes = groups(sheet)
assert len(boxes) == len(NAMES), f"found {len(boxes)} pieces, wanted {len(NAMES)}: {boxes}"
rows = [[], [], [], []]
for b in boxes:
    cy = (b[1] + b[3]) / 2
    rows[min(3, int(cy / (sheet.height / 4)))].append(b)
ordered = [b for r in rows for b in sorted(r, key=lambda b: b[0])]
sizes = {}
total = 0
for name, box in zip(NAMES, ordered):
    pic = tight(sheet, box)
    if name in HOLES:
        pic = clear_holes(pic)
    side = MAX_SIDE.get(name, DEFAULT_SIDE)
    k = side / max(pic.size)
    pic = pic.resize((round(pic.width * k), round(pic.height * k)), Image.LANCZOS)
    path = f"{OUT}/{name}.webp"
    pic.save(path, quality=84, method=6)
    sizes[name] = [pic.width, pic.height]
    total += os.path.getsize(path)
json.dump(sizes, open(f"{OUT}/ui.sizes.json", "w"), indent=1)
print(sizes, total // 1024, "KB")
