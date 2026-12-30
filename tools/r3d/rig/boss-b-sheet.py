"""Tiles frames of the boss-b-plan capture: boss-b-sheet.py <capture dir> <out.jpg> scene:first:step:count ... (one row each)."""
import glob
import sys

from PIL import Image, ImageDraw

d, out, *rows = sys.argv[1:]
W, H = 260, 420
picks = []
for r in rows:
    sc, a, k, n = r.split(':')
    fs = sorted(glob.glob(f'{d}/{sc}_*.jpg'))
    picks.append((sc, [fs[min(len(fs) - 1, int(a) + i * int(k))] for i in range(int(n))]))
S = Image.new('RGB', (W * max(len(f) for _, f in picks), (H + 16) * len(picks)), 'white')
dr = ImageDraw.Draw(S)
for y, (sc, fs) in enumerate(picks):
    for x, f in enumerate(fs):
        im = Image.open(f).crop((0, 60, 390, 690)).resize((W, H), Image.LANCZOS)
        S.paste(im, (x * W, y * (H + 16) + 16))
        dr.text((x * W + 4, y * (H + 16) + 2), f'{sc} {f[-8:-4]}', fill='black')
S.save(out, quality=86)
print(out, S.size)
