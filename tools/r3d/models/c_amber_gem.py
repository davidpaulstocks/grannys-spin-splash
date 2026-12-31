"""The amber gem: a fat drop of honey-gold amber cut in flat faces, a bright table on its front and back and a fern leaf set in it. It spins as it flies."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

DEEP, MID_, LIT, PALE, LEAF, VEIN = '#d9791f~wet', '#f09a2c~wet', '#ffbf45~wet', '#ffe08a~wet', '#4f8f4a', '#a8d46a'
m = Creature('amber_gem').part('body')
N, TAU = 10, math.pi * 2


def ring(k, z, turn=0.0):
    """A ring of the stone's outline: a drop, taller than wide, `k` of its full size at depth `z`."""
    out = []
    for i in range(N):
        a = (i + turn) / N * TAU
        x, y = math.sin(a), math.cos(a)
        up = 1.12 + 0.12 * max(0, y)
        out.append((128 + x * 88 * k * (1 - 0.14 * max(0, y)), 128 + y * 94 * k * up, z))
    return out


rows = [[(128, 128, -44)], ring(0.56, -44), ring(0.9, -22, 0.5), ring(1, 0), ring(0.9, 22, 0.5), ring(0.56, 44), [(128, 128, 44)]]
tones = (LIT, MID_, DEEP, MID_, LIT, PALE, MID_, DEEP, LIT, MID_)
m.rings(rows, lambda i, j: PALE if i in (0, 5) else tones[(j * 3 + i) % N])
for z, d in ((46, 1), (-46, -1)):  # the leaf shows through the table on both sides
    m.tube([(128, 96, z, 2.4), (130, 128, z, 2.4), (126, 164, z, 1.2)], VEIN, 5, 0.6)
    for i in range(4):
        y, l = 104 + i * 14, 24 - i * 3.5
        for s in (-1, 1):
            m.tube([(128, y, z, 1), (128 + s * l * 0.55, y + 7, z, 4.6), (128 + s * l, y + 15, z, 0.8)], LEAF, 5, 0.5)
finish(m)
