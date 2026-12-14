"""Cuts _art_inbox/rig/sheet-rig.png (three barrel-view pictures on white) into public/sprites/rig/<id>.webp
and writes rig.json with each picture's muzzle (the barrel's far end) as fractions of the picture."""
import json
from collections import deque
from PIL import Image

IDS = ["pistol", "soaker", "cannon"]
OUT_H = 760
WHITE = 236

im = Image.open("_art_inbox/rig/sheet-rig.png").convert("RGBA")
W, H = im.size
meta = {}
for i, name in enumerate(IDS):
    x0, x1 = i * W // 3, (i + 1) * W // 3
    tile = im.crop((x0, 0, x1, H))
    w, h = tile.size
    px = tile.load()
    seen = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or seen[y][x]:
            continue
        r, g, b, a = px[x, y]
        if min(r, g, b) < WHITE:
            continue
        seen[y][x] = True
        px[x, y] = (255, 255, 255, 0)
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    box = tile.getbbox()
    tile = tile.crop(box)
    s = OUT_H / tile.size[1]
    tile = tile.resize((round(tile.size[0] * s), OUT_H), Image.LANCZOS)
    tile.save(f"public/sprites/rig/{name}.webp", quality=88, method=6)
    # Muzzle: the middle of the opaque pixels on the picture's top rows.
    a = tile.split()[3]
    xs = [x for x in range(tile.size[0]) if a.getpixel((x, 6)) > 40]
    mx = (sum(xs) / len(xs)) / tile.size[0] if xs else 0.5
    meta[name] = {"width": tile.size[0], "height": OUT_H, "muzzleX": round(mx, 3), "muzzleY": 0.02}
    print(name, tile.size, meta[name])
json.dump(meta, open("public/sprites/rig/rig.json", "w"), indent=1)
