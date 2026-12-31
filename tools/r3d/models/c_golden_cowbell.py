"""The golden cowbell: a broad brass bell on its flowered strap, a white cross on each face, the clapper showing under the lip."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIT, EDGE = '#ffc93c~gold', '#ffe07a~gold', '#d9952a~gold'
m = Creature('golden_cowbell').part('body')
# The strap, a great loop.
m.tube([(128 + math.sin(2 * math.pi * j / 18) * 56, 66 - math.cos(2 * math.pi * j / 18) * 46, 0, 9) for j in range(18)], lambda i, j: '#c8324a' if j % 2 else '#a4243f', 6, 1.9, True)
for s in (-1, 1):
    for k in range(5):  # edelweiss sewn on
        a = (k - 2) * 0.62
        x, y = 128 + math.sin(a) * 56, 66 - math.cos(a) * 46
        for t in range(5):
            b = 2 * math.pi * t / 5
            m.ball((x + math.sin(b) * 5.4, y + math.cos(b) * 5.4, s * 18), (4.6, 4.6, 2.4), WHITE, 4, 2)
        m.ball((x, y, s * 20), (3.6, 3.6, 2.4), '#ffd93c', 5, 2)
# The bell: wider than deep, waisted, a rolled lip.
rows = [(96, 0), (97, 34), (104, 44), (150, 54), (196, 68), (208, 74), (216, 76), (222, 72), (218, 64), (190, 54), (150, 0)]
m.lathe(128, rows, lambda i, j: EDGE if i > 6 else (LIT if i in (1, 5) or j % 9 == 2 else GOLD_), 20, 0, 0.72)
m.tube([(110, 98, 0, 7), (112, 84, 0, 7), (144, 84, 0, 7), (146, 98, 0, 7)], EDGE, 7)
for s in (-1, 1):
    for w, h in ((44, 15), (15, 44)):
        m.box((128, 158, s * 41), (w, h, 8), '#fffaf0', 1, (s * -9, 0, 0))
m.ball((128, 224, 0), (15, 15, 15), EDGE, 9, 6)
finish(m)
