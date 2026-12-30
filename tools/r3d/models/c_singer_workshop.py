"""The Workshop's singer: a punk beaver in flame dungarees and welding goggles, with a pink electric guitar."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

FUR, FUR_D, BELLY, OVER, FLAME, PINKG = '#9a6a42', '#6f4a2e', '#c99a6a', '#e9742c', '#f7c13a', '#f06a9a'
m = Singer('singer_workshop').part('body')
# The body in dungarees, with a flame at the hem and a pale belly bib.
m.egg((108, 138, 0), (40, 46, 36), OVER, 14, 8)
m.ball((108, 150, 22), (24, 28, 18), BELLY, 9, 6)
for x, h in ((80, 20), (94, 28), (112, 18), (130, 26), (142, 16)):
    m.ball((x, 176 - h * 0.2, 22), (7, h * 0.6, 8), FLAME, 6, 4)
head = m.egg((114, 70, 6), (40, 36, 36), FUR, 14, 8)
m.ball((114, 84, 22), (26, 18, 22), BELLY, 10, 6)
m.ball((114, 80, 40), (10, 7, 7), '#2b2230', 7, 4)
# The mohawk: a row of spikes up the middle of the head.
for i in range(5):
    m.tube([(100 + i * 7, 36 - abs(i - 2) * -2, 6, 6), (96 + i * 9, 6 + abs(i - 2) * 6, 6, 1.5)], FUR_D, 5)
for s in (-1, 1):
    m.ball((114 + s * 38, 46, 6), (11, 11, 7), FUR_D, 8, 5)
# Buck teeth, the happy face's grin and the goggles.
m.part('ok_face')
m.box((114, 98, 39), (14, 13, 4), WHITE, 1.5)
m.tube(spline([(92, 86, 36, 2), (114, 100, 38, 2), (136, 86, 36, 2)], 6), INK, 4)
for s in (-1, 1):
    x = 114 + s * 18
    m.ball((x, 62, 38), (15, 15, 9), '#5c6275', 9, 5)
    m.ball((x, 62, 44), (11, 11, 5), '#9fe0f0', 9, 4)
    m.ball((x + 2, 60, 47), (4, 4, 2), WHITE, 5, 3)
m.tube(spline([(76, 62, 22, 3), (74, 60, 4, 3)], 3), '#3b3447', 5)
m.tube(spline([(152, 62, 22, 3), (154, 60, 4, 3)], 3), '#3b3447', 5)
m.weep(head, ((96, 66), (132, 66)), 11, FUR_D)
m.part('body')
# Feet and the flat tail.
for s in (-1, 1):
    m.ball((108 + s * 26, 232, 16), (20, 9, 20), FUR_D, 8, 4)
    m.tube([(108 + s * 22, 176, 6, 12), (108 + s * 24, 224, 10, 10)], OVER, 6)
m.ball((52, 206, -20), (30, 11, 18), FUR_D, 10, 5)
# The guitar and the arms on it sway together.
m.limb('guitar', 108, 150, 40)
m.ball((78, 172, 48), (30, 34, 9), PINKG, 12, 6)
m.ball((78, 172, 54), (22, 26, 4), mix(PINKG, WHITE, 0.25), 10, 5)
m.ball((90, 168, 58), (10, 10, 3), '#c9b8c8', 7, 3)
m.box((148, 138, 50), (98, 11, 9), '#d9b27c~wood', 2, (0, 0, 28))
m.box((196, 118, 50), (22, 16, 9), PINKG, 2, (0, 0, 28))
for dy in (-3, 0, 3):
    m.tube([(100, 164 + dy, 62, 0.8), (200, 120 + dy, 58, 0.8)], '#d8d8e8', 3)
for x, y, z, tx, ty in ((74, 140, 40, 90, 168), (140, 138, 46, 196, 124)):
    pass
m.tube(spline([(142, 128, 30, 11), (176, 138, 50, 10), (190, 128, 56, 9)], 4), FUR, 6)
m.ball((196, 124, 56), (11, 10, 9), FUR, 7, 4)
m.tube(spline([(76, 128, 30, 11), (60, 160, 50, 10), (82, 184, 62, 9)], 4), FUR, 6)
m.ball((88, 186, 62), (10, 9, 8), FUR, 7, 4)
finish(m)
