import sys, glob
from PIL import Image
pat, out = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(pat))
ims = [Image.open(f).convert('RGB') for f in fs]
w, h = ims[0].size
s = 0.5
tw, th = int(w*s), int(h*s)
cols = 6
rows = (len(ims)+cols-1)//cols
sheet = Image.new('RGB', (tw*cols, th*rows))
for i, im in enumerate(ims):
    sheet.paste(im.resize((tw, th)), ((i%cols)*tw, (i//cols)*th))
sheet.save(out, quality=80)
