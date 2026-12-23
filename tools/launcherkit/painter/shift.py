"""shift.py a b: best integer shift of b (resized to a) against a over the lower half and over the hands."""
import sys, numpy as np
from PIL import Image
A = Image.open(sys.argv[1]).convert('L'); B = Image.open(sys.argv[2]).convert('L').resize(A.size, Image.LANCZOS)
A = np.asarray(A).astype(float); B = np.asarray(B).astype(float)
H, W = A.shape; m = max(4, W // 100)
def best(y0, y1):
    r = None
    for dy in range(-m, m + 1):
        for dx in range(-m, m + 1):
            e = np.mean(np.abs(A[y0:y1, m:W - m] - B[y0 + dy:y1 + dy, m + dx:W - m + dx]))
            if r is None or e < r[0]: r = (e, dx, dy)
    return r
e0 = np.mean(np.abs(A[H // 2:H - m, m:W - m] - B[H // 2:H - m, m:W - m]))
r1 = best(H // 2, H - m); r2 = best(int(H * 0.7), H - m)
print(f'lower half: diff at 0,0 {e0:.2f}; best shift dx {r1[1]} dy {r1[2]} (err {r1[0]:.2f}); hands (lowest 30%): best dx {r2[1]} dy {r2[2]} (err {r2[0]:.2f})')
