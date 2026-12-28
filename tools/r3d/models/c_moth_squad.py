"""Five moths in goggles, in a vee."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

FUZZ, WING, SPOT = '#a9713f', '#e3bd8c', '#8d5a34'
m = Singer('moth_squad').part('body')
SQUAD = ((128, 186, 34, 1.0), (62, 128, 0, 0.78), (194, 128, 0, 0.78), (66, 52, -34, 0.6), (190, 52, -34, 0.6))
for x, y, z, k in SQUAD:
    m.part('body')
    m.ball((x, y + 14 * k, z), (15 * k, 27 * k, 14 * k), FUZZ, 7, 5)
    m.ball((x, y - 13 * k, z + 6 * k), (18 * k, 16 * k, 15 * k), '#c08a52', 8, 5)
    m.ball((x, y + 2 * k, z + 4 * k), (19 * k, 9 * k, 16 * k), '#f3dcb2', 7, 4)
    for s in (-1, 1):
        m.ball((x + s * 8 * k, y - 14 * k, z + 19 * k), (8.5 * k, 8.5 * k, 4 * k), STEEL_DK, 7, 3)
        m.ball((x + s * 8 * k, y - 14 * k, z + 21.5 * k), (6 * k, 6 * k, 3.4 * k), '#e4f2fa', 6, 3)
        m.tube([(x + s * 6 * k, y - 26 * k, z + 6 * k, 1.8 * k), (x + s * 20 * k, y - 46 * k, z + 12 * k, 3 * k)], '#c7524a', 3)
for s, n in ((-1, 'wings_l'), (1, 'wings_r')):
    m.part(n)
    for x, y, z, k in SQUAD:
        m.tube([(x + s * 12 * k, y, z - 4 * k, 7 * k), (x + s * 40 * k, y - 18 * k, z - 12 * k, 22 * k), (x + s * 66 * k, y - 28 * k, z - 18 * k, 9 * k)], WING, 6, 0.24)
        m.ball((x + s * 32 * k, y + 20 * k, z - 12 * k), (22 * k, 17 * k, 5 * k), '#c99a64', 7, 4)
        m.ball((x + s * 44 * k, y - 19 * k, z - 7 * k), (7 * k, 7 * k, 5 * k), SPOT, 6, 3)
# One pair of parts flaps for all five: each about its own moth would need five times the parts.
m.point('limb_wings_l', 128, 128, 0)
m.point('limb_wings_r', 128, 128, 0)
finish(m)
