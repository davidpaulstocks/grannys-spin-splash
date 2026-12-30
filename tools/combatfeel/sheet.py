# docs/COMBAT_FEEL_2026-12-30.md, appendix A. Tiles captured frames into one sheet (run from the repository's root; reads $CF_OUT, else reports/combatfeel-frames). Kept as text; copy to tools/combatfeel/sheet.py to use.
"""Tile captured frames into one sheet. usage: sheet.py <tag> <scenario> <out.jpg> <from_ms> <to_ms> [every] [cols] [scale] [crop x0,y0,x1,y1]"""
import json, sys
import os
BASE = os.environ.get('CF_OUT', 'reports/combatfeel-frames')  # where cap.mjs wrote <tag>/frames.json and the pictures
from PIL import Image, ImageDraw, ImageFont
tag, sc, out = sys.argv[1], sys.argv[2], sys.argv[3]
lo, hi = int(sys.argv[4]), int(sys.argv[5])
every = int(sys.argv[6]) if len(sys.argv) > 6 else 1
cols = int(sys.argv[7]) if len(sys.argv) > 7 else 8
scale = float(sys.argv[8]) if len(sys.argv) > 8 else 0.5
crop = [int(v) for v in sys.argv[9].split(',')] if len(sys.argv) > 9 else None
d = json.load(open(f'{BASE}/{tag}/frames.json'))
marks = [m for m in d['marks'] if m['sc'] == sc]
MS = d.get('stepMs', 1000 / 60)
rel = next((m['f'] for m in marks if m['what'] == 'release'), None)
fs = [f for f in d['frames'] if f['sc'] == sc and f['file']]
if rel is None: rel = fs[0]['f']
sel = [f for f in fs if lo <= round((f['f'] - rel) * MS) <= hi][::every]
try: font = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', 13)
except Exception: font = ImageFont.load_default()
tiles = []
for f in sel:
    im = Image.open(f'{BASE}/{tag}/{f["file"]}').convert('RGB')
    if crop: im = im.crop(crop)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    t = round((f['f'] - rel) * MS)
    notes = []
    for e in f['log']:
        w = e['what']
        if w in ('input.touchstart',): notes.append('DOWN')
        if w in ('input.touchend',): notes.append('UP')
        if w == 'hits.hitTarget': notes.append('HIT')
        if w == 'hits._kill': notes.append('KILL')
        if w == 'hits._hitBoss': notes.append('BOSS HIT')
        if w == 'water.miss': notes.append('MISS')
    if f['freeze'] > 0: notes.append(f'fz{f["freeze"]}')
    if f['slow'] > 0: notes.append('slow')
    cap = f'{t:+d}ms ' + ' '.join(dict.fromkeys(notes))
    dr = ImageDraw.Draw(im); dr.rectangle([0, 0, im.width, 16], fill=(31, 33, 56)); dr.text((3, 1), cap, fill=(255, 201, 60) if notes else (245, 242, 232), font=font)
    tiles.append(im)
if not tiles: print('no frames'); sys.exit(1)
w, h = tiles[0].size; rows = (len(tiles) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w + (cols + 1) * 3, rows * h + (rows + 1) * 3), (31, 33, 56))
for i, im in enumerate(tiles): sheet.paste(im, (3 + (i % cols) * (w + 3), 3 + (i // cols) * (h + 3)))
sheet.save(out, quality=82); print(out, sheet.size, len(tiles), 'tiles')
