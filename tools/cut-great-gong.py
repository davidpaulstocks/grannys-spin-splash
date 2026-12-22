"""Cuts the Great Gong (_art_inbox/carnival/great_gong_gemini.jpeg: one gong in its carved stand on white)
into public/sprites/carnival/great_gong.webp. White is flooded in from the border (enclosed gaps over 3000 px go too), the fringe of near-white pixels beside the cut is eaten 4 px, the picture is cropped tight and
resized to 512 px on its longest side. Run from the project root: python3 tools/cut-great-gong.py [source]"""
import sys
from collections import deque
from PIL import Image, ImageFilter

SRC = sys.argv[1] if len(sys.argv) > 1 else "_art_inbox/carnival/great_gong_gemini.jpeg"
OUT = "public/sprites/carnival/great_gong.webp"
WHITE = 236
FRINGE = 200
EAT = 4
MAX_SIDE = 512

im = Image.open(SRC).convert("RGBA")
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
# Big enclosed white gaps (inside the stand, round the disc) go too; small highlights stay.
BIG_GAP = 3000
for y0 in range(h):
    for x0 in range(w):
        if seen[y0 * w + x0] or px[x0, y0][3] == 0 or min(px[x0, y0][:3]) < WHITE:
            continue
        comp, q = [], deque([(x0, y0)])
        seen[y0 * w + x0] = 1
        while q:
            x, y = q.popleft()
            comp.append((x, y))
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and min(px[nx, ny][:3]) >= WHITE:
                    seen[ny * w + nx] = 1
                    q.append((nx, ny))
        if len(comp) >= BIG_GAP:
            for x, y in comp:
                px[x, y] = (255, 255, 255, 0)
a = im.split()[3]
clear = a.point(lambda v: 255 if v == 0 else 0).filter(ImageFilter.MaxFilter(2 * EAT + 1))
cp, ap = clear.load(), a.load()
for y in range(h):
    for x in range(w):
        if cp[x, y] and ap[x, y] and min(px[x, y][:3]) > FRINGE:
            px[x, y] = (255, 255, 255, 0)
im = im.crop(im.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox())
s = MAX_SIDE / max(im.size)
im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
im.save(OUT, "WEBP", quality=80, method=6)
print(OUT, im.size)
