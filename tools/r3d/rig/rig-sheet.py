"""Frame sheet for the rigged-creature gate: one row per arm, the crop of the crow that was biggest on screen in each frame.
python3 tools/r3d/rig/rig-sheet.py <frames dir> <profile> <out.jpg> [cell px] [columns]"""
import glob
import sys

from PIL import Image, ImageDraw

d, profile, out = sys.argv[1:4]
cell = int(sys.argv[4]) if len(sys.argv) > 4 else 220
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 8
rows = []
for arm in ('static', 'rigged'):
    tiles = []
    for fp in sorted(glob.glob(f'{d}/crop-{profile}-{arm}-*.jpg'))[:cols]:
        tiles.append(Image.open(fp).convert('RGB').resize((cell, cell), Image.LANCZOS))
    if tiles:
        rows.append((arm, tiles))
S = Image.new('RGB', (cell * cols, (cell + 18) * len(rows)), (24, 24, 30))
dr = ImageDraw.Draw(S)
for r, (arm, tiles) in enumerate(rows):
    dr.text((4, r * (cell + 18) + 3), f'{profile} {arm}', fill=(255, 255, 255))
    for i, t in enumerate(tiles):
        S.paste(t, (i * cell, r * (cell + 18) + 18))
S.save(out, quality=88)
print(out, S.size)
