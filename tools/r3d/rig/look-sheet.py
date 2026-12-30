"""Tiles the stills of rig-look.sh: one row a clip, at most 8 frames a row."""
import glob
import os
import sys

from PIL import Image, ImageDraw

d, rid, out = sys.argv[1:4]
files = sorted(glob.glob(f'{d}/{rid}-*.png'))
clips = {}
for f in files:
    clip, frame = os.path.basename(f)[len(rid) + 1:-4].rsplit('-', 1)
    clips.setdefault(clip, []).append(f)
cell = 150
rows = []
for clip, fs in clips.items():
    if len(fs) > 8:
        fs = fs[:: -(-len(fs) // 8)]
    rows.append((clip, fs[:8]))
S = Image.new('RGB', (cell * 8, (cell + 14) * len(rows)), (200, 215, 225))
dr = ImageDraw.Draw(S)
for r, (clip, fs) in enumerate(rows):
    dr.text((3, r * (cell + 14) + 1), clip, fill=(0, 0, 0))
    for i, f in enumerate(fs):
        S.paste(Image.open(f).convert('RGB').resize((cell, cell), Image.LANCZOS), (i * cell, r * (cell + 14) + 14))
S.save(out)
print(out, S.size)
