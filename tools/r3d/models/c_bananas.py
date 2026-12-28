"""A bunch of four bananas."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

PEEL, SHADE, TIP = '#ffd23f', '#f0b429', '#7d5230'
m = Singer('bananas').part('body')
for i, (x0, y0, x1, y1, z, d) in enumerate(((28, 112, 90, 128, -20, 0), (34, 166, 96, 160, 8, 1), (74, 214, 138, 182, 24, 2), (138, 232, 176, 184, 4, 3))):
    pts = spline([(186 - i * 3, 40 + i * 2, z * 0.2, 8), (184 - i * 4 + (i == 3) * 14, 78 + i * 8, z * 0.7, 19), (x1 + 22, y1 - 6 + i * 2, z, 24), ((x0 + x1) / 2, (y0 + y1) / 2 + 8, z + 4, 22), (x0 + 6, y0, z, 10), (x0 - 6, y0 - 4, z, 6)], 9)
    m.tube(pts, lambda k, j: TIP if k >= 8 else (SHADE if j in (0, 3) else PEEL), 6)
m.box((186, 30, 0), (28, 26, 28), TIP, 4, (0, 0, 10))
finish(m)
