"""Tiles a folder's frames of one creature into a contact sheet: python3 frame-sheet.py <out.png> <cols> <frame.jpg>..."""
import sys
from PIL import Image

out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f).convert('RGB') for f in files]
w = max(i.width for i in ims)
h = max(i.height for i in ims)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * h), (30, 30, 30))
for n, im in enumerate(ims):
    sheet.paste(im, ((n % cols) * w, (n // cols) * h))
sheet.save(out)
