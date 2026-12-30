"""Tiles frames into a sheet: stage-sheet.py dest cols th frames..."""
import sys
from PIL import Image
dest, cols, th, *fs = sys.argv[1:]
cols = int(cols); th = int(th)
ims = [Image.open(f) for f in fs]
w = int(ims[0].width * th / ims[0].height)
rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (w * cols, th * rows))
for i, im in enumerate(ims):
    S.paste(im.resize((w, th)), ((i % cols) * w, (i // cols) * th))
S.save(dest, quality=80)
