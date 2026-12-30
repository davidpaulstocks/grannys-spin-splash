"""Tiles pictures into one sheet: python3 tools/bossclear/sheet.py out.jpg cols height label1=pic1.jpg label2=pic2.jpg ..."""
import sys
from PIL import Image, ImageDraw

out, cols, h = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
cells = [a.split('=', 1) for a in sys.argv[4:]]
ims = []
for label, path in cells:
    im = Image.open(path).convert('RGB')
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    ImageDraw.Draw(im).rectangle((0, 0, 8 + 7 * len(label), 16), fill='black')
    ImageDraw.Draw(im).text((4, 2), label, fill='white')
    ims.append(im)
w = max(i.width for i in ims)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (w + 4), rows * (h + 4)), 'white')
for i, im in enumerate(ims):
    sheet.paste(im, ((i % cols) * (w + 4), (i // cols) * (h + 4)))
sheet.save(out, quality=84)
