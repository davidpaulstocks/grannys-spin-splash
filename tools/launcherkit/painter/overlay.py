"""overlay.py out.jpg A B [label]: B at 50% over A; plus A's dark outline in red and B's in cyan.
Prints the silhouettes' bbox, centroid shift and IoU (whole silhouette, and below a cut row to skip the shackle)."""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
out, fa, fb = sys.argv[1:4]
A = Image.open(fa).convert('RGB'); B = Image.open(fb).convert('RGB')
if B.size != A.size:
    print('resizing B', B.size, '->', A.size); B = B.resize(A.size, Image.LANCZOS)
def sil(im):
    a = np.asarray(im).astype(np.int16)
    light = (a.min(axis=2) > 232) & ((a.max(axis=2) - a.min(axis=2)) < 22)
    lab, n = ndimage.label(light)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(border))
    return fg
def dark(im):
    a = np.asarray(im).astype(np.int16)
    return (a.max(axis=2) < 80)
sa, sb = sil(A), sil(B)
def stats(m):
    ys, xs = np.where(m); return (xs.min(), ys.min(), xs.max(), ys.max()), (xs.mean(), ys.mean())
ba, ca = stats(sa); bb, cb = stats(sb)
iou = (sa & sb).sum() / (sa | sb).sum()
print('A bbox', ba, 'B bbox', bb)
print(f'centroid shift dx {cb[0]-ca[0]:.1f} dy {cb[1]-ca[1]:.1f} px (of {A.size[0]})  IoU {iou:.3f}')
# body only: rows below 45% of the silhouette's height (skips most of the shackle)
cut = int(ba[1] + 0.45 * (ba[3] - ba[1]))
ia = sa.copy(); ia[:cut] = False; ib = sb.copy(); ib[:cut] = False
iou_b = (ia & ib).sum() / (ia | ib).sum()
bxa = stats(ia)[0]; bxb = stats(ib)[0]
print(f'body (rows >= {cut}) IoU {iou_b:.3f}  bodyA {bxa} bodyB {bxb}')
blend = Image.blend(A, B, 0.5)
da, db = dark(A), dark(B)
vis = np.full(A.size[::-1] + (3,), 255, np.uint8)
vis[da] = [230, 40, 40]; vis[db] = [30, 190, 230]; vis[da & db] = [20, 20, 60]
lines = Image.fromarray(vis)
H = 560
s = H / A.size[1]
sheet = Image.new('RGB', (int(A.size[0] * s) * 2 + 10, H + 20), (150, 150, 150))
sheet.paste(blend.resize((int(A.size[0] * s), H), Image.LANCZOS), (0, 20))
sheet.paste(lines.resize((int(A.size[0] * s), H), Image.LANCZOS), (int(A.size[0] * s) + 10, 20))
d = ImageDraw.Draw(sheet); d.text((6, 4), (sys.argv[4] if len(sys.argv) > 4 else '') + f'  50% blend | dark lines: A red, B cyan, both navy.  IoU {iou:.3f}, body IoU {iou_b:.3f}', fill=(0, 0, 0))
sheet.save(out, quality=88); print(out)
