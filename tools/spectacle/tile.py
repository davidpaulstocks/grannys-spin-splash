"""Tiles reports/spectacle-<tag>-<profile>-f0..f7.jpg into one sheet (4 across) and removes the frames. python3 tile.py <tag> <profile>"""
import sys, os
from PIL import Image
tag, prof = sys.argv[1], sys.argv[2]
d = os.path.join(os.path.dirname(__file__), '..', '..', 'reports')
fs = [os.path.join(d, f'spectacle-{tag}-{prof}-f{i}.jpg') for i in range(8)]
ims = [Image.open(f) for f in fs]
w, h = ims[0].size
s = Image.new('RGB', (w * 4, h * 2))
for i, im in enumerate(ims):
    s.paste(im, ((i % 4) * w, (i // 4) * h))
s.thumbnail((2400, 2400))
s.save(os.path.join(d, f'spectacle-{tag}-{prof}-sheet.jpg'))
for f in fs:
    os.remove(f)
