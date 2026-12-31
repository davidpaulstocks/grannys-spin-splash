"""The golden sweet: a fat toffee in gold foil, its wrapper twisted into a fan at each end. Drawn over its painting (public/sprites/visitors/golden_sweet.webp); the
same on both sides, for it spins as it flies."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

GOLD_, LIT, EDGE, FOIL = '#ffc93c~gold', '#ffe58a~gold', '#d9952a~gold', '#fff0b0~gold'
m = Creature('golden_sweet').part('body')
A = math.radians(-24)
turn = lambda u, v, z: (128 + u * math.cos(A) - v * math.sin(A), 128 + u * math.sin(A) + v * math.cos(A), z)
N = 16


def ring(u, r, flute=0.0):
    return [turn(u + (6 * flute if j % 2 else -4 * flute), math.cos(2 * math.pi * j / N) * r * (1 - (flute * .34 if j % 2 else 0)), math.sin(2 * math.pi * j / N) * r * (1 - (flute * .34 if j % 2 else 0)) * (1 - .3 * flute)) for j in range(N)]


# One skin from fan to fan: open pleats, a tight neck, the toffee, a neck, pleats.
rows = [[turn(-104, 0, 0)], ring(-122, 40, 1), ring(-96, 26, .8), ring(-72, 11, .4), ring(-64, 17), ring(-52, 38), ring(-30, 52), ring(0, 56), ring(30, 52), ring(52, 38), ring(64, 17), ring(72, 11, .4), ring(96, 26, .8), ring(122, 40, 1), [turn(104, 0, 0)]]
m.rings(rows, lambda i, j: (EDGE if j % 2 else FOIL) if i in (0, 1, 2, 11, 12, 13) else (EDGE if i in (3, 10) else (LIT if j % 8 in (6, 7) else GOLD_)))
for u in (-68, 68):  # a green ribbon round each twist: it came from the Baron's own tin
    m.tube([(*turn(u, math.cos(2 * math.pi * j / 10) * 13, math.sin(2 * math.pi * j / 10) * 13), 4.6) for j in range(10)], '#3fd08a~wet', 5, 1.0, True)
for s in (-1, 1):  # a star stamped on each side
    p = [turn(math.sin(math.pi * i / 5) * (25 if i % 2 == 0 else 11), -math.cos(math.pi * i / 5) * (25 if i % 2 == 0 else 11), s * 53) for i in range(10)]
    c = turn(0, 0, s * 63)
    back = turn(0, 0, s * 40)
    m.raw([*p, c, back], [(i, (i + 1) % 10, 10) for i in range(10)] + [((i + 1) % 10, i, 11) for i in range(10)], '#8b52d6~wet')
finish(m)
