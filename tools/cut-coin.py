"""Cuts the coin sheet (_art_inbox/coin/sheet-coin.jpg: six pieces on white, two rows of three) into
public/sprites/ui/coin/*.webp, writes coin.sizes.json and the contact sheet reports/coin-contact.png.
White is flooded in from the border (like tools/cut-ui.py); pieces are found as blobs after a wide dilation.
Run from the project root: python3 tools/cut-coin.py"""
import json
import os
from collections import deque
from PIL import Image, ImageFilter

SRC = "_art_inbox/coin/sheet-coin.jpg"
OUT = "public/sprites/ui/coin"
WHITE = 236
GROUP_SCALE = 4
GROUP_DILATE = 12
MARGIN = 0.03
# reading order: row by row, left to right
NAMES = ["coin", "coin_turn", "coin_edge", "coin_stack", "coin_heap", "coin_mini"]
# longest side in px of each shipped picture
MAX_SIDE = {"coin": 128, "coin_turn": 128, "coin_edge": 128, "coin_stack": 128, "coin_heap": 160, "coin_mini": 64}
QUALITY = 78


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


sheet = cut_out(Image.open(SRC))
alpha = sheet.split()[3].point(lambda v: 255 if v > 40 else 0)
small = alpha.resize((sheet.width // GROUP_SCALE, sheet.height // GROUP_SCALE))
small = small.filter(ImageFilter.MaxFilter(GROUP_DILATE * 2 + 1)).point(lambda v: 255 if v else 0)
boxes = [b for b in blobs(small) if (b[2] - b[0]) * (b[3] - b[1]) > 20]
assert len(boxes) == len(NAMES), f"expected {len(NAMES)} pieces, found {len(boxes)}"
boxes.sort(key=lambda b: ((b[1] + b[3]) / 2 > small.height / 2, b[0] + b[2]))
os.makedirs(OUT, exist_ok=True)
sizes = {}
pieces = []
for name, b in zip(NAMES, boxes):
    # the tight box of the object itself inside the grouped box
    g = (b[0] * GROUP_SCALE, b[1] * GROUP_SCALE, b[2] * GROUP_SCALE, b[3] * GROUP_SCALE)
    crop = sheet.crop(g)
    tight = crop.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()
    m = round(max(tight[2] - tight[0], tight[3] - tight[1]) * MARGIN)
    crop = crop.crop((max(0, tight[0] - m), max(0, tight[1] - m), tight[2] + m, tight[3] + m))
    k = MAX_SIDE[name] / max(crop.size)
    crop = crop.resize((max(1, round(crop.width * k)), max(1, round(crop.height * k))), Image.LANCZOS)
    crop.save(f"{OUT}/{name}.webp", quality=QUALITY, method=6)
    sizes[name] = list(crop.size)
    pieces.append(crop)
    print(name, crop.size, os.path.getsize(f"{OUT}/{name}.webp"), "bytes")
json.dump(sizes, open(f"{OUT}/coin.sizes.json", "w"), indent=1)
os.makedirs("reports", exist_ok=True)
cs = Image.new("RGB", (6 * 180, 200), (90, 120, 170))
for i, im in enumerate(pieces):
    cs.paste(im, (i * 180 + (180 - im.width) // 2, (200 - im.height) // 2), im)
cs.save("reports/coin-contact.png")
