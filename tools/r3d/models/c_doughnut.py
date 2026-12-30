"""A doughnut: a fat golden ring, tipped to show its top, with wavy pink icing and sprinkles."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

DOUGH, ICE, ICE_LT = '#e2a860', '#e8619f', '#f48bbd'
SPRINKLES = ['#4f7fd0', '#f3c24b', '#e07a3a', '#fff4e4']
C, BIG, FAT, TIP = 128, 74, 42, 0.95
m = Creature('doughnut').part('body')


def at(turn, round_, r):
    """A point `r` out from the ring's middle line, `round_` radians up from its outer edge; the whole ring tipped toward the eye."""
    out = BIG + math.cos(round_) * r
    x, up, z = math.sin(turn) * out, math.sin(round_) * r, math.cos(turn) * out
    return (C + x, C - (up * math.cos(TIP) - z * math.sin(TIP)), z * math.cos(TIP) + up * math.sin(TIP))


def ring(r, n=20):
    return [(*at(i / n * 2 * math.pi, 0, 0), r) for i in range(n + 1)]


m.tube(ring(FAT), lambda i, j: DOUGH, 8)
# The icing: a slightly fatter ring lifted along the doughnut's own up, its edge running down in waves.
lift = []
for i in range(26):
    a = i / 25 * 2 * math.pi + math.pi  # The seam is at the back.
    lift.append((*at(a, math.pi / 2, 15 + 3 * math.sin(a * 5)), FAT + 1 - 1.5 * math.sin(a * 5)))
m.tube(lift, lambda i, j: ICE_LT if j == 3 else ICE, 9)
for k in range(16):
    a = k / 16 * 2 * math.pi
    up = 0.95 + (k * 0.618 % 1) * 1.2
    p, q = at(a - 0.05, up, FAT + 15), at(a + 0.05, up + (0.18 if k % 2 else -0.18), FAT + 15)
    m.tube([(*p, 3.4), (*q, 3.4)], SPRINKLES[k % 4], 4)
finish(m)
