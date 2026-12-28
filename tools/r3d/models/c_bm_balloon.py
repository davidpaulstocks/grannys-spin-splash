"""The golden parade balloon."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

G, HI = '#ffc93c', '#fff3c2'
m = Singer('bm_balloon').part('body')
m.lathe(128, [(8, 0), (10, 22), (18, 46), (34, 68), (58, 85), (88, 92), (118, 87), (148, 72), (176, 50), (200, 24), (212, 9)],
        G, 22)
m.lathe(128, [(208, 6), (214, 10), (224, 16), (226, 0)], '#e8a52c', 10)
m.tube(spline([(128, 224, 0, 2.6), (120, 234, 4, 2.6), (134, 242, 2, 2.6), (128, 250, 0, 2.6)], 5), PINK, 4)
m.ball((92, 58, 66), (13, 20, 10), HI, 8, 5, 24)
m.ball((80, 92, 74), (6, 8, 5), HI, 6, 4)
# Parade ribbons round its middle, and a star.
m.lathe(128, [(94, 88), (96, 94.5), (108, 93.5), (110, 86)], PINK, 22)
star = [(128 + math.sin(math.radians(36 * i)) * r, 101 - math.cos(math.radians(36 * i)) * r, 101) for i, r in ((i, 26 if i % 2 == 0 else 12) for i in range(10))]
m.plate(star, 9, WHITE, 0)
finish(m)
