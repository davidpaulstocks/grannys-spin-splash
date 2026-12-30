"""Contact sheet: python3 tools/worldflash/sheet.py <dir> <out.jpg> [from_ms to_ms step_ms]"""
import sys, os, re
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
a, b, st = (int(x) for x in sys.argv[3:6]) if len(sys.argv) > 5 else (0, 8000, 150)
fr = sorted((int(re.search(r'_(\d+)\.jpg', f).group(1)), f) for f in os.listdir(d) if f.endswith('.jpg'))
pick, t = [], a
while t <= b:
    c = min(fr, key=lambda x: abs(x[0] - t))
    pick.append(c); t += st
W, cols = 120, 12
ims = [(t, Image.open(os.path.join(d, f)).convert('RGB')) for t, f in pick]
H = int(W * ims[0][1].height / ims[0][1].width)
rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGB', (cols * W, rows * H), 'white')
for i, (t, im) in enumerate(ims):
    im = im.resize((W, H)); ImageDraw.Draw(im).text((2, 2), str(t), fill='red')
    sh.paste(im, ((i % cols) * W, (i // cols) * H))
sh.save(out, quality=80); print(len(ims), sh.size)
