"""The golden horseshoe: a thick U of polished gold, square heels, a groove round it and seven dark nail holes. It spins as it flies."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, EDGE, GROOVE, HOLE = '#ffc93c~gold', '#c98a2c~gold', '#e0a232~gold', '#6b4320'
m = Creature('golden_horseshoe').part('body')
N = 22


def spot(k, r, z):
    """A point of the shoe: `k` 0 to 1 from the left heel round the toe to the right one, `r` out from the middle line."""
    # Half a ring round the toe, then two long legs that lean in a little.
    t = (k - 0.5) * 2
    side, t = (1 if t > 0 else -1), abs(t)
    if t < 0.6:
        a = t / 0.6 * math.pi / 2
        return (128 + side * math.sin(a) * (76 + r), 142 + math.cos(a) * (76 + r), z)
    leg = (t - 0.6) / 0.4
    return (128 + side * (76 + r - 14 * leg), 142 - 100 * leg, z)


# The bar: eight points round its section, as thick as it is wide, so it reads all the way round its spin.
sect = [(-24, -30), (-27, 22), (-10, 33), (-4, 27), (5, 27), (11, 33), (27, 22), (24, -30)]
rings = [[spot(i / N, r, z) for r, z in sect] for i in range(N + 1)]
wide = lambda k: 1 + 0.12 * math.sin(k * math.pi)
mid = lambda pts: [tuple(sum(p[t] for p in pts) / len(pts) for t in range(3))]
m.rings([mid(rings[0])] + rings + [mid(rings[-1])], lambda i, j: (GOLD_, GOLD_, EDGE, GROOVE, EDGE, GOLD_, EDGE, EDGE)[j % 8])
for k in (0.0, 1.0):  # the square heels
    x, y, z = spot(k, 0, 0)
    m.box((x, y - 4, 0), (60, 24, 72), '#ffd766~gold', 5, (0, 0, 0))
for k in (0.13, 0.26, 0.38, 0.5, 0.62, 0.74, 0.87):
    x, y, z = spot(k, 1, 28)
    m.ball((x, y, z), (6, 6, 2.4), HOLE, 7, 3)
finish(m)
