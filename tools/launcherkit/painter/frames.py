"""Frames check: python3 frames.py out_prefix a.jpg b.jpg c.jpg
Writes <prefix>-abc.jpg (three across) and <prefix>-diff.jpg (a-vs-b and a-vs-c difference, red = changed),
and prints the changed share of the launcher's pixels and whether the canvases match."""
import sys
from PIL import Image, ImageChops, ImageFilter, ImageDraw
import numpy as np
pre, fa, fb, fc = sys.argv[1:5]
A, B, C = [Image.open(f).convert('RGB') for f in (fa, fb, fc)]
print('sizes', A.size, B.size, C.size)
W, H = A.size
B2, C2 = B.resize((W, H), Image.LANCZOS), C.resize((W, H), Image.LANCZOS)
def mask(im):  # non-white pixels = the drawing
    g = np.asarray(im.convert('L')).astype(np.int16)
    return g < 235
ma = mask(A)
out = []
for name, X in (('b', B2), ('c', C2)):
    d = np.asarray(ImageChops.difference(A, X).convert('L').filter(ImageFilter.MaxFilter(3))).astype(np.int16)
    ch = d > 40
    mx = mask(X)
    union = ma | mx
    share = ch.sum() / max(1, union.sum())
    # where did the change happen? bounding rows of the change
    rows = np.where(ch.any(axis=1))[0]
    lower = ch[int(H*0.55):, :].sum() / max(1, ch.sum())
    print(f'a-vs-{name}: changed {share:.1%} of drawn pixels; changed-pixel share in lower 45% of canvas (hands/body): {lower:.1%}; change rows {rows.min() if len(rows) else -1}..{rows.max() if len(rows) else -1} of {H}')
    vis = np.asarray(A.convert('L').convert('RGB')).copy()
    vis = (vis * 0.45 + 140).astype(np.uint8)
    vis[ch] = [220, 30, 30]
    out.append(Image.fromarray(vis))
s = 700 / H
abc = Image.new('RGB', (int(W*s)*3 + 20, 700), (150, 150, 150))
for k, X in enumerate((A, B2, C2)):
    abc.paste(X.resize((int(W*s), 700), Image.LANCZOS), (k * (int(W*s) + 10), 0))
abc.save(pre + '-abc.jpg', quality=88)
diff = Image.new('RGB', (int(W*s)*2 + 10, 700), (150, 150, 150))
for k, X in enumerate(out):
    diff.paste(X.resize((int(W*s), 700), Image.LANCZOS), (k * (int(W*s) + 10), 0))
diff.save(pre + '-diff.jpg', quality=88)
print(pre + '-abc.jpg', pre + '-diff.jpg')
