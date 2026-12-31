"""Jack-o'-Grumble, the fodder: a jack-o'-lantern cut with a cross face and lit from inside; its lid lifts and the flame looks out. Run: blender -b --python ha_pump.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haunted_plan import *  # noqa: E402,F403

RIND, RIND_DK, RIND_LT, STEM, LEAF = '#ff8a2b', '#e0621c', '#ffa64a', '#5c9a4a', '#7cc25a'
BONES = {
    'body': ((128, 206, 0), (128, 120, 0), None),
    'top': ((128, 66, -40), (128, 30, -10), 'body'),
    'tail': ((128, 96, 0), (128, 50, 0), 'body'),
    'arm_l': ((56, 134, 6), (18, 156, 22), 'body'),
    'arm_r': ((200, 134, 6), (238, 156, 22), 'body'),
    'leg_l': ((104, 206, 0), (96, 234, 6), 'body'),
    'leg_r': ((152, 206, 0), (160, 234, 6), 'body'),
}
SEGS = 27


def rind(m, rows, cap=None):
    """Nine fat ribs: a turned thing pinched in every third side."""
    k = lambda j: 0.9 if j % 3 == 0 else 1.0
    ring = lambda y, r: [(128 + math.sin(TAU * j / SEGS) * r * k(j), y, math.cos(TAU * j / SEGS) * r * 0.9 * k(j)) for j in range(SEGS)] if r else [(128, y, 0)]
    m.rings([ring(y, r) for y, r in rows], lambda i, j: RIND_DK if j % 3 != 1 and i > len(rows) - 4 else (RIND if j % 3 != 1 else RIND_LT))


def cut(m, pts, z, colour, back):
    """A hole cut in the rind: its dark rim, and the light behind it."""
    x0, y0 = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    big = [(x0 + (x - x0) * 1.2, y0 + (y - y0) * 1.24, z(x, y) - 1.5) for x, y in pts]
    m.plate(big, 12, back, 0)
    m.plate([(x, y, z(x, y) + 1.2) for x, y in pts], 6, colour, 0)


def build():
    m = BossModel('ha_pump')
    m.part('body')
    rind(m, [(76, 0), (74, 40), (82, 62), (104, 82), (136, 90), (170, 84), (198, 62), (212, 34), (212, 0)])
    z = lambda x, y: 81 * math.sqrt(max(0.05, 1 - ((x - 128) / 92) ** 2 - ((y - 138) / 84) ** 2)) + 3
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        # Slanted eyes, a coal in each: the cut itself is the V of its brow.
        cut(m, [(X(12), 128), (X(16), 112), (X(54), 94), (X(56), 118), (X(38), 134)][::-s], z, GLOW_LT, INK)
        m.ball((X(32), 119, z(X(32), 119) + 3), (7, 9, 4), INK, 7, 3)
        m.ball((X(32) - 2, 115.5, z(X(32), 119) + 6.4), 2.3, WHITE, 4, 2)
        m.box((X(34), 99, z(X(34), 100) + 3), (56, 11, 10), INK, 0, (0, -s * -14, -s * 25))
    cut(m, [(128, 132), (119, 146), (137, 146)][::-1], z, GLOW, INK)
    up = [(72, 150), (86, 160), (92, 172), (102, 164), (112, 168), (118, 180), (130, 180), (134, 168), (146, 166), (156, 160), (170, 160), (184, 150)]
    dn = [(176, 176), (162, 190), (146, 197), (110, 197), (94, 190), (80, 176)]
    # The grin in two halves, so that each lies on the round of it.
    cut(m, [p for p in up if p[0] <= 118] + [(128, 180), (128, 198)] + [p for p in dn if p[0] < 128], z, GLOW, INK)
    cut(m, [(128, 198), (128, 180)] + [p for p in up if p[0] > 128] + [p for p in dn if p[0] >= 136], z, GLOW, INK)
    batbow(m, 128, 214, 62, 0.72)
    m.part('tail')  # the light inside, with a face of its own nobody sees for long
    flame(m, 128, 84, 0, 22, 62, 8)
    m.part('top')
    rind(m, [(46, 0), (48, 16), (56, 36), (70, 46), (76, 43), (76, 0)])
    m.tube(spline([(128, 52, 0, 11), (124, 34, 2, 9), (132, 18, 6, 9), (148, 12, 10, 10)], 5), STEM, 7)
    for a, l in ((-1.0, 40), (0.7, 34)):
        x, y = 128 + math.sin(a) * 14, 46
        m.tube([(x, y, 14, 4), (128 + math.sin(a) * l * .7, y - 6, 26, 12), (128 + math.sin(a) * l, y + 6, 40, 2)], LEAF, 6, 0.35)
    m.tube([(132 + 10 * math.cos(t * 1.5) + t * 7, 42 - t * 3 + 7 * math.sin(t * 1.5), 20 + t * 2, 2.4) for t in range(8)], LEAF, 4)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # vine arms with a leaf mitten
        arm(m, (X(76), 134, 6), (X(98), 154, 18), (X(108), 138, 34), 6.5, STEM, LEAF, 1.9)
        m.part(f'leg_{n}')
        leg(m, s, X(26), X(32), 206, 242, STEM, 8, 1.1)
    return m


def flare(p, busy):
    k = (0.7, 1.5, 1.0)[busy]
    return dict(tail=(bend(2 * p, 6), 0, bend(2 * p, 9, .3), 0, 0, 3 * k * abs(bend(p, 1))))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', snap=22, up=6, lean=5, tail=0, own=flare))
