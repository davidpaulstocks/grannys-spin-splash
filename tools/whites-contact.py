"""Contact sheets of before/after for clean-art-whites: cell = before on dark | after on dark | after on grey.
  python3 tools/whites-contact.py out_prefix backup_root file... """
import sys, os
from PIL import Image, ImageDraw
out, bk = sys.argv[1], sys.argv[2]
fs = sys.argv[3:]
W = 150; PER = 30; COLS = 3
def on(im, c):
    im = im.convert("RGBA"); im.thumbnail((W, W)); b = Image.new("RGBA", (W, W), c); b.alpha_composite(im, ((W-im.width)//2, (W-im.height)//2)); return b
for n in range(0, len(fs), PER):
    chunk = fs[n:n+PER]; rows = (len(chunk)+COLS-1)//COLS
    sh = Image.new("RGB", (COLS*(3*W+8), rows*(W+14)), (60, 60, 60)); d = ImageDraw.Draw(sh)
    for i, p in enumerate(chunk):
        x, y = (i % COLS)*(3*W+8), (i//COLS)*(W+14)
        rel = os.path.relpath(p, "public/sprites")
        b = Image.open(os.path.join(bk, rel)); a = Image.open(p)
        sh.paste(on(b, (24, 24, 40, 255)), (x, y+12)); sh.paste(on(a, (24, 24, 40, 255)), (x+W, y+12)); sh.paste(on(a, (140, 140, 140, 255)), (x+2*W, y+12))
        d.text((x+2, y), rel[:50], fill=(255, 255, 0))
    sh.save(f"{out}-{n//PER+1:02d}.jpg", quality=80)
