"""A sly ball of red wool with two needles."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

WOOL, DEEP, LIGHT = '#dc4a50', '#b93540', '#ec7470'
m = Creature('ball_of_wool').part('body')
C, R = (128, 138, 0), 84


def wound(tilt, turn, rows, segs):
    """The ball itself: a turned solid whose every other row stands proud, leaning over like wound yarn."""
    a, b = math.radians(tilt), math.radians(turn)
    out = []
    for i in range(rows + 1):
        t = math.pi * i / rows
        r = R * (1.0 if i % 2 else 0.945)
        ring = []
        for j in range(segs if 0 < i < rows else 1):
            q = 2 * math.pi * j / segs
            x, y, z = math.sin(q) * math.sin(t) * r, -math.cos(t) * r, math.cos(q) * math.sin(t) * r
            x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
            x, z = x * math.cos(b) + z * math.sin(b), -x * math.sin(b) + z * math.cos(b)
            ring.append((C[0] + x, C[1] + y, C[2] + z))
        out.append(ring)
    m.rings(out, lambda i, j: DEEP if i % 2 else WOOL)


wound(40, 10, 14, 12)


def hoop(tilt, turn, off, colour):
    """A strand round the ball: a loop leaning `tilt`, turned `turn`, `off` from the middle."""
    a, b = math.radians(tilt), math.radians(turn)
    r = math.sqrt(R * R - off * off)
    pts = []
    for i in range(14):
        t = 2 * math.pi * i / 14
        x, y, z = math.cos(t) * r, off, math.sin(t) * r
        x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
        x, z = x * math.cos(b) + z * math.sin(b), -x * math.sin(b) + z * math.cos(b)
        pts.append((C[0] + x, C[1] + y, C[2] + z, 7))
    m.tube(pts, colour, 4, 1.0, True)


for tilt, turn, off, colour in ((-44, 25, -38, LIGHT), (-44, 25, -51, WOOL)):
    hoop(tilt, turn, off, colour)
m.ball((128, 146, 26), (56, 44, 64), WOOL, 9, 5)
face = Egg((128, 146, 26), (56, 44, 64))
m.eyes(face, ((108, 138), (150, 138)), 14, (0, 2), 0.5, DEEP)
m.smile(face, 130, 158, 17, 9, '#5c1d2a', 2.8)
m.gape(face, 128, 164, 13, 11, False, 'hit_face')
for x, tx in ((150, 188), (172, 224)):
    m.tube([(x, 84, -10, 3.5), (tx, 20, -22, 3.5)], STEEL, 3)
    m.ball((tx + 2, 16, -23), 10, '#c98f52', 7, 4)
m.limb('tail', 50, 190, -20)
m.tube(spline([(62, 190, -20, 5), (40, 214, -24, 5), (24, 192, -20, 5), (8, 180, -16, 5)], 5), WOOL, 4)
for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
    m.limb(n, 128 + s * 32, 206, 4)
    m.tube([(128 + s * 32, 204, 4, 9), (128 + s * 36, 228, 6, 9)], DEEP, 5)
    m.ball((128 + s * 38, 236, 16), (15, 10, 22), WOOL, 7, 4)
finish(m)
