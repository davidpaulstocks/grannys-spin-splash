"""Side by side: python3 side.py out.jpg width file1 file2 [file3 ...]: same height, white gap, labels."""
import sys, os
from PIL import Image, ImageDraw
out, width, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f).convert('RGB') for f in files]
H = 900
ims = [im.resize((int(im.width * H / im.height), H), Image.LANCZOS) for im in ims]
gap = 12
W = sum(im.width for im in ims) + gap * (len(ims) - 1)
sheet = Image.new('RGB', (W, H + 24), (150, 150, 150))
d = ImageDraw.Draw(sheet)
x = 0
for f, im in zip(files, ims):
    sheet.paste(im, (x, 24)); d.text((x + 6, 6), os.path.basename(f) + f'  {Image.open(f).size}', fill=(0, 0, 0)); x += im.width + gap
s = width / W
sheet = sheet.resize((width, int(sheet.height * s)), Image.LANCZOS)
sheet.save(out, quality=88); print(out, sheet.size)
