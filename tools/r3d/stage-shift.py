"""Measures horizontal parallax between two frames: shift (px of the 1x frame) of three horizontal bands (far fence, middle lawn, near foreground).
usage: stage-shift.py frameA frameB scale"""
import sys
import numpy as np
from PIL import Image
a, b, sc = sys.argv[1], sys.argv[2], float(sys.argv[3])
A = np.asarray(Image.open(a).convert('L'), dtype=float); B = np.asarray(Image.open(b).convert('L'), dtype=float)
h, w = A.shape
bands = {'fence': (0.12, 0.22), 'mid': (0.3, 0.5), 'near': (0.55, 0.62)}
out = {}
for k, (y0, y1) in bands.items():
    ra = A[int(h * y0):int(h * y1)].mean(axis=0); rb = B[int(h * y0):int(h * y1)].mean(axis=0)
    ra -= ra.mean(); rb -= rb.mean()
    best = max(range(-int(w * .2), int(w * .2)), key=lambda s: np.dot(ra[max(0, s):w + min(0, s)], rb[max(0, -s):w - max(0, s)]) / (w - abs(s)))
    out[k] = round(best / sc, 1)
print(out)
