"""Cuts the boss-ammo sheets (3 across, 2 down, on pure white; _art_inbox/ammo/sheet-NN.jpg, names in
tools/ammo-sheets.json) into public/sprites/ammo/<name>.webp: white flooded out from the edges, the
matte tightened (near-white fringe made see-through), cropped, scaled to --size on the long side, each
under --max-kb. Edits only: no unedited AI output ships (docs/R3D_ASSET_LOG.md)."""
import argparse, json, os
from collections import deque
from PIL import Image
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("--src", default="_art_inbox/ammo")
ap.add_argument("--out", default="public/sprites/ammo")
ap.add_argument("--size", type=int, default=256)
ap.add_argument("--max-kb", type=int, default=30)
A = ap.parse_args()
WHITE = 238
os.makedirs(A.out, exist_ok=True)
sheets = json.load(open("tools/ammo-sheets.json"))

def cut(tile):
    tile = tile.convert("RGBA"); w, h = tile.size; px = tile.load()
    seen = np.zeros((h, w), bool); q = deque()
    for x in range(w): q += [(x, 0), (x, h - 1)]
    for y in range(h): q += [(0, y), (w - 1, y)]
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or seen[y, x] or min(px[x, y][:3]) < WHITE: continue
        seen[y, x] = True; px[x, y] = (255, 255, 255, 0)
        q += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    a = np.array(tile)
    # soft fringe: pixels next to see-through ones that are nearly white lose their alpha in proportion
    near = (a[..., :3].min(axis=2) > 215) & (a[..., 3] > 0)
    a[near, 3] = (a[near, 3] * 0.35).astype(np.uint8)
    t = Image.fromarray(a)
    return t.crop(t.getbbox())

for name, files in sheets.items():
    img = Image.open(os.path.join(A.src, name)).convert("RGB")
    W, H = img.size
    for i, ident in enumerate(files):
        if ident == "_": continue
        cx, cy = i % 3, i // 3
        tile = img.crop((cx * W // 3, cy * H // 2, (cx + 1) * W // 3, (cy + 1) * H // 2))
        t = cut(tile)
        k = A.size / max(t.size)
        t = t.resize((max(1, round(t.width * k)), max(1, round(t.height * k))), Image.LANCZOS)
        q = 90
        path = os.path.join(A.out, ident + ".webp")
        while True:
            t.save(path, "WEBP", quality=q, method=6)
            if os.path.getsize(path) <= A.max_kb * 1024 or q <= 40: break
            q -= 8
        print(ident, t.size, os.path.getsize(path) // 1024, "KB")
