"""Cuts the water-paint sheets in _art_inbox/paints/ into public/sprites/paints/*.webp: the six droplet icons
(sheet-1-drops.jpg, 3x2, ids own rainbow gold bubblegum galaxy lava) and the four splash stickers
(sheet-2-splash.jpg, 2x2, splash_own splash_rainbow splash_gold splash_plain). The light-grey background is flooded
in from the border (white highlights inside the outline survive); pieces are found as blobs after a wide dilation.
Run from the project root: npm run paints   (writes paints.sizes.json and reports/paints-contact.png)"""
import json
import os
from collections import deque
from PIL import Image, ImageFilter

import sys
IN = "_art_inbox/paints"
OUT = "public/sprites/paints"
WHITE = 224
GROUP_SCALE = 4
GROUP_DILATE = 8
MARGIN = 0.03
# reading order: row by row, left to right; sheet file -> picture ids, longest side in px, background floor
SHEETS = {
    "sheet-1-drops.jpg": (["own", "rainbow", "gold", "bubblegum", "galaxy", "lava"], 192, 224),
    "sheet-2-splash.jpg": (["splash_own", "splash_rainbow", "splash_gold", "splash_plain"], 192, 222),
}
QUALITY = 78


def cut_out(im, white=WHITE):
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
        if min(px[x, y][:3]) < white:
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


def blobs(mask):
    """Connected blobs of a small mask, as bounding boxes in mask pixels."""
    w, h = mask.size
    px = mask.load()
    seen = bytearray(w * h)
    out = []
    for y0 in range(h):
        for x0 in range(w):
            if px[x0, y0] and not seen[y0 * w + x0]:
                q = deque([(x0, y0)])
                seen[y0 * w + x0] = 1
                x1 = x2 = x0
                y1 = y2 = y0
                while q:
                    x, y = q.popleft()
                    x1, x2, y1, y2 = min(x1, x), max(x2, x), min(y1, y), max(y2, y)
                    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                        if 0 <= nx < w and 0 <= ny < h and px[nx, ny] and not seen[ny * w + nx]:
                            seen[ny * w + nx] = 1
                            q.append((nx, ny))
                out.append((x1, y1, x2 + 1, y2 + 1))
    return out




def merge_strays(boxes, n):
    """Keeps the n biggest boxes; every smaller one (a stray droplet) joins the nearest of them."""
    area = lambda b: (b[2] - b[0]) * (b[3] - b[1])
    boxes = sorted(boxes, key=area, reverse=True)
    keep = [list(b) for b in boxes[:n]]
    for b in boxes[n:]:
        cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
        near = min(keep, key=lambda k: ((k[0] + k[2]) / 2 - cx) ** 2 + ((k[1] + k[3]) / 2 - cy) ** 2)
        near[0], near[1], near[2], near[3] = min(near[0], b[0]), min(near[1], b[1]), max(near[2], b[2]), max(near[3], b[3])
    return [tuple(k) for k in keep]


def cut_sheet(file, names, side, white, sizes, pieces):
    path = f"{IN}/{file}"
    if not os.path.exists(path):
        print("missing", path)
        return
    sheet = cut_out(Image.open(path), white)
    alpha = sheet.split()[3].point(lambda v: 255 if v > 40 else 0)
    small = alpha.resize((sheet.width // GROUP_SCALE, sheet.height // GROUP_SCALE))
    small = small.filter(ImageFilter.MaxFilter(GROUP_DILATE * 2 + 1)).point(lambda v: 255 if v else 0)
    boxes = [b for b in blobs(small) if (b[2] - b[0]) * (b[3] - b[1]) > 20]
    assert len(boxes) >= len(names), f"{file}: expected {len(names)} pieces, found {len(boxes)}"
    boxes = merge_strays(boxes, len(names))
    rows = 2
    boxes.sort(key=lambda b: (min(rows - 1, int((b[1] + b[3]) / 2 / (small.height / rows))), b[0] + b[2]))
    for name, b in zip(names, boxes):
        g = (b[0] * GROUP_SCALE, b[1] * GROUP_SCALE, b[2] * GROUP_SCALE, b[3] * GROUP_SCALE)
        crop = sheet.crop(g)
        tight = crop.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()
        m = round(max(tight[2] - tight[0], tight[3] - tight[1]) * MARGIN)
        crop = crop.crop((max(0, tight[0] - m), max(0, tight[1] - m), tight[2] + m, tight[3] + m))
        k = side / max(crop.size)
        crop = crop.resize((max(1, round(crop.width * k)), max(1, round(crop.height * k))), Image.LANCZOS)
        crop.save(f"{OUT}/{name}.webp", quality=QUALITY, method=6)
        sizes[name] = list(crop.size)
        pieces.append(crop)
        print(name, crop.size, os.path.getsize(f"{OUT}/{name}.webp"), "bytes")


os.makedirs(OUT, exist_ok=True)
sizes = {}
pieces = []
for file, (names, side, white) in SHEETS.items():
    cut_sheet(file, names, side, white, sizes, pieces)
json.dump(sizes, open(f"{OUT}/paints.sizes.json", "w"), indent=1)
os.makedirs("reports", exist_ok=True)
cs = Image.new("RGB", (len(pieces) * 270, 280), (90, 120, 170))
for i, im in enumerate(pieces):
    cs.paste(im, (i * 270 + (270 - im.width) // 2, (280 - im.height) // 2), im)
cs.save("reports/paints-contact.png")
