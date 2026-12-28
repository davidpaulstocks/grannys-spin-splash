"""A stripy sock puppet with button eyes."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

RED_S, BLUE_S, CUFF = '#dd6560', '#6f9fd2', '#d4545a'
stripe = lambda i, j: RED_S if i % 2 else BLUE_S  # noqa: E731
m = Creature('sock_puppet').part('body')
m.lathe(128, [(204, 40), (210, 50), (240, 50), (246, 42)], CUFF, 14, -6, 0.9, 0.05)
m.tube(spline([(128, 206, -6, 40), (128, 160, -10, 38), (128, 112, -10, 42), (128, 70, 6, 46)], 8), stripe, 11)
# The snout: the top of the mouth and the lower lip.
m.tube(spline([(128, 66, 6, 45), (128, 60, 44, 42), (128, 60, 84, 32)], 4), stripe, 11, 0.8)
m.tube(spline([(128, 120, 8, 36), (128, 130, 40, 32), (128, 132, 68, 24)], 3), stripe, 9, 0.6)
m.ball((128, 100, 52), (33, 26, 34), '#6a2433', 10, 6)
m.ball((128, 114, 76), (15, 7, 27), '#f08c98', 8, 5)
for s in (-1, 1):
    x, y, z = 128 + s * 26, 36, 36
    m.ball((x, y - 6, z), (19, 19, 8), WHITE, 9, 4)
    m.ball((x, y - 6, z + 6), (12, 12, 4), '#d6d6de', 8, 3)
    for t in (45, -45):
        m.box((x, y - 6, z + 10), (13, 3.4, 3), INK, 0, (0, 0, t))
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    m.limb(n, 128 + s * 36, 150, 0)
    m.tube(spline([(128 + s * 34, 146, 0, 14), (128 + s * 66, 138, 10, 14), (128 + s * 92, 166, 20, 14)], 5), stripe, 7)
    m.tube([(128 + s * 90, 164, 19, 18), (128 + s * 98, 178, 23, 18)], CUFF, 7)
finish(m)
