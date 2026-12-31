"""Tiles frames of a directory into one contact sheet: python3 tools/wheelfly-tile.py <dir> <out.jpg> <cols> <cellw>"""
import sys, glob
from PIL import Image, ImageDraw
d, out, cols, cw = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
fs = sorted(glob.glob(d + '/f*.jpg'))
ims = [Image.open(f) for f in fs]
ch = int(cw * ims[0].size[1] / ims[0].size[0])
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * cw, rows * ch), (20, 20, 30))
for i, im in enumerate(ims):
    t = im.resize((cw, ch))
    ImageDraw.Draw(t).text((6, 4), str(i), fill=(255, 0, 0))
    sheet.paste(t, ((i % cols) * cw, (i // cols) * ch))
sheet.save(out, quality=82)
print(len(ims), sheet.size)
