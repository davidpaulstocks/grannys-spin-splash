"""The Castle's singer: a hedgehog in a knight's helmet with a recorder."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

QUILL, QUILL_DK, FUR, PALE, CAPE, PLUME, IRON = '#8b6242', '#6b4830', '#d9ab78', '#f3d9b0', '#d8434e', '#ea5a5a', '#a9b3c4'
m = Singer('singer_castle').part('body')
back = m.egg((126, 176, -12), (62, 58, 52), QUILL, 12, 8)
m.tufts(back, 44, 22, 17, lambda i, ny: (QUILL, QUILL_DK, '#a57a52')[i % 3], skip=lambda x, y, z: z > 0.35 or y > 0.86, lift=0.9)
m.ball((128, 180, 10), (47, 52, 40), FUR, 12, 7)
m.ball((128, 188, 20), (32, 40, 35), PALE, 10, 6)
head = m.egg((128, 108, 14), (48, 38, 42), FUR, 13, 8)
snout = m.egg((136, 116, 50), (21, 15, 25), PALE, 9, 6)
m.ball((140, 112, 74), (7, 6, 6), INK, 7, 4)
# The helmet: a dome, a brow band with slits, a plume.
m.ball((126, 82, 6), (55, 40, 49), IRON, 14, 7)
m.tube([(126 + math.sin(a) * 53, 88, 8 + math.cos(a) * 48, 8) for a in (2 * math.pi * j / 14 for j in range(14))], '#cbd3e0', 5, 1, True)
for i in range(5):
    a = (i - 2) * 0.32
    m.box((126 + math.sin(a) * 51, 72, 10 + math.cos(a) * 45), (7, 17, 7), INK, 0, (0, math.degrees(a), 0))
m.limb('plume', 122, 44, 0)
m.ball((122, 42, 2), (8, 8, 8), GOLD, 7, 4)
m.tube(spline([(122, 40, 0, 7), (108, 14, -4, 15), (76, 20, -10, 16), (62, 46, -14, 4)], 6), lambda i, j: PLUME if (i + j) % 3 else '#c93b47', 7, 0.6)
m.part('ok_face')
for x in (106, 150):
    p = head.front(x, 104, 0)
    m.ball(p, (7, 8.5, 5), INK, 7, 4)
    m.ball((x - 2, 101, p[2] + 4.5), 2.3, WHITE, 4, 3)
m.brows(head, ((104, 97), (152, 97)), 18, QUILL_DK)
m.weep(head, ((104, 106), (156, 106)), 11, QUILL_DK)
m.smile(snout, 134, 124, 12, 5, INK, 2.2)
m.smile(Egg((132, 130, 44), (18, 10, 12)), 132, 134, 9, -5, INK, 2.4, 'sad_face')
m.part('body')
# The cape: over the shoulders and out behind.
m.tube([(128 + math.sin(a) * 49, 146 - math.cos(a) * -4, 4 + math.cos(a) * 42, 8) for a in (2 * math.pi * j / 12 for j in range(12))], CAPE, 5, 1, True)
m.ball((128, 151, 49), (9, 9, 5), '#dfe4ee', 8, 4)
m.plate([(84, 142, -30), (172, 142, -30), (190, 226, -72), (150, 236, -84), (110, 228, -84), (56, 238, -72)], 6, CAPE, 0)
for s in (-1, 1):
    m.ball((128 + s * 26, 230, 14), (17, 13, 17), FUR, 8, 5)
    m.ball((128 + s * 28, 240, 26), (18, 8, 20), '#b98556', 7, 4)
m.limb('pipe', 134, 160, 50)
m.tube([(142, 134, 72, 6), (164, 164, 82, 7), (190, 200, 90, 8), (198, 212, 92, 12)], '#e8bc6c', 8)
m.tube([(168, 169, 83, 10), (172, 175, 84, 10)], '#b9823a', 8)
for k in (0.2, 0.36, 0.52, 0.68):
    m.ball((142 + 54 * k, 134 + 76 * k, 81 + 16 * k), (3, 3, 2.5), INK, 5, 3)
for x0, x1, y1 in ((84, 152, 156), (172, 180, 186)):
    m.tube(spline([(x0, 160, 20, 14), (x0 + (6 if x0 < 128 else 20), 184, 52, 13), (x1, y1 + 5, 80, 11)], 4), FUR, 7)
    m.ball((x1, y1, 88), (11, 10, 9), '#c9955e', 7, 4)
finish(m)
