"""A bunch of five balloons."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

m = Creature('balloons').part('body')
KNOT = (128, 214, 0)
for x, y, z, r, c in ((88, 50, -18, 38, '#f280ad'), (168, 48, -14, 38, '#e8b13e'), (74, 118, -8, 37, '#f58d45'),
                      (184, 118, -6, 37, '#86dcb4'), (128, 92, 34, 41, '#4e9ddc'), (130, 116, -44, 36, '#e0555c')):
    m.lathe(x, [(y - r * 1.12, 0), (y - r * 1.0, r * 0.5), (y - r * 0.6, r * 0.9), (y - r * 0.1, r), (y + r * 0.45, r * 0.84),
                (y + r * 0.9, r * 0.42), (y + r * 1.12, r * 0.08), (y + r * 1.26, r * 0.17), (y + r * 1.27, 0)], c, 13, z)
    m.tube([(x, y + r * 1.24, z, 0.9), ((x * 2 + KNOT[0]) / 3, (y + r * 1.24 + KNOT[1]) / 2, z * 0.6, 0.9), (*KNOT, 0.9)], INK, 3)
m.ball(KNOT, 7, WHITE, 7, 4)
for dx in (-9, 0, 9):
    m.tube([(*KNOT, 2), (128 + dx, 244, dx * 0.6, 2)], WHITE, 4)
finish(m)
