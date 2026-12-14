"""Cuts barrel-view sheets (blasters seen from behind on white) into public/sprites/rig/<id>.webp and rig.json.
The first sheet is the generic three; per-blaster sheets (3 across, 2 down) are listed in tools/rig-sheets.json
as {"_art_inbox/rig/sheet-rig-A.png": ["pistol", "hose", ...]} (an id of "_" skips a picture)."""
import json
import os
from collections import deque
from PIL import Image

OUT_H = 760
WHITE = 236
SHEETS = {"_art_inbox/rig/sheet-rig.png": (["pistol", "soaker", "cannon"], 3, 1)}
if os.path.exists("tools/rig-sheets.json"):
    for path, ids in json.load(open("tools/rig-sheets.json")).items():
        SHEETS[path] = (ids, 3, 2)


def cut(tile: Image.Image, out: str) -> dict:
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
        if min(px[x, y][:3]) < WHITE:
            continue
        seen[y][x] = True
        px[x, y] = (255, 255, 255, 0)
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    tile = tile.crop(tile.getbbox())
    s = OUT_H / tile.size[1]
    tile = tile.resize((round(tile.size[0] * s), OUT_H), Image.LANCZOS)
    tile.save(out, quality=88, method=6)
    a = tile.split()[3]
    xs = [x for x in range(tile.size[0]) if a.getpixel((x, 6)) > 40]
    mx = (sum(xs) / len(xs)) / tile.size[0] if xs else 0.5
    return {"width": tile.size[0], "height": OUT_H, "muzzleX": round(mx, 3), "muzzleY": 0.02}


meta = {}
for path, (ids, cols, rows) in SHEETS.items():
    if not os.path.exists(path):
        continue
    im = Image.open(path).convert("RGBA")
    W, H = im.size
    for i, name in enumerate(ids):
        if name == "_":
            continue
        c, r = i % cols, i // cols
        tile = im.crop((c * W // cols, r * H // rows, (c + 1) * W // cols, (r + 1) * H // rows))
        meta[name] = cut(tile, f"public/sprites/rig/{name}.webp")
        print(name, meta[name])
json.dump(meta, open("public/sprites/rig/rig.json", "w"), indent=1)
