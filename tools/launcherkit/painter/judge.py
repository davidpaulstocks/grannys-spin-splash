"""judge.py out.jpg img1 [img2 ...]: each picture cut from its white (flood from the border), cropped,
shown at 300 px tall and at 70 px tall on navy #1F2138, plus the raw at 300 px on white. Prints bbox and centre."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
from collections import deque
from scipy import ndimage
out, files = sys.argv[1], sys.argv[2:]
NAVY = (31, 33, 56)
def cut(path):
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    light = (a.min(axis=2) > 232) & ((a.max(axis=2) - a.min(axis=2)) < 22)
    lab, n = ndimage.label(light)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    rgba = np.dstack([a.astype(np.uint8), alpha])
    ys, xs = np.where(alpha > 0)
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    return im, Image.fromarray(rgba, 'RGBA'), box
rows = []
for f in files:
    im, rgba, box = cut(f)
    W, H = im.size
    cx, cy = (box[0] + box[2]) / 2 / W, (box[1] + box[3]) / 2 / H
    print(os.path.basename(f), 'size', im.size, 'bbox', box, f'w {(box[2]-box[0])/W:.2f} h {(box[3]-box[1])/H:.2f} centre ({cx:.3f},{cy:.3f})')
    crop = rgba.crop(box)
    big = crop.resize((int(crop.width * 300 / crop.height), 300), Image.LANCZOS)
    small = crop.resize((max(1, int(crop.width * 70 / crop.height)), 70), Image.LANCZOS)
    raw = im.resize((int(W * 300 / H), 300), Image.LANCZOS)
    rows.append((os.path.basename(f), raw, big, small))
Wt = max(r[1].width + r[2].width + r[3].width + 80 for r in rows)
sheet = Image.new('RGB', (Wt, len(rows) * 330), NAVY)
d = ImageDraw.Draw(sheet)
for k, (name, raw, big, small) in enumerate(rows):
    y = k * 330 + 22
    d.text((6, y - 18), name, fill=(240, 240, 240))
    sheet.paste(raw, (10, y))
    x = 20 + raw.width
    sheet.paste(big, (x, y), big)
    x += big.width + 20
    sheet.paste(small, (x, y + 115), small)
    # a 70 px one on grey too
    g = Image.new('RGB', (small.width + 10, 80), (150, 150, 150)); g.paste(small, (5, 5), small)
    sheet.paste(g, (x, y + 200))
sheet.save(out, quality=90); print(out, sheet.size)
