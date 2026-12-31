"""Old Blockhead, the shooter: the sandstone face off the temple door, got down on two blocks for feet, turquoise in his eyes, ferns growing out of the top of him, a pea-shooter of bamboo.
Run: blender -b --python ju_mask.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jungle_plan import *  # noqa: E402,F403

WOOD, WOOD_DK, WOOD_LT, CREAM, TEAL, RUST = '#eebb68', '#b9804a', '#ffd88e', '#fff3d6', '#16b3b8', '#f0573a'
CANE, CANE_DK = '#e8d06a', '#b89a3a'
FERN = ('#a6dc3e', '#5fb23a', '#cdf06a')
BONES = {
    'body': ((128, 212, 0), (128, 130, 0), None),
    'jaw': ((128, 156, 6), (128, 176, 40), 'body'),
    'tail': ((128, 62, -8), (128, 6, -16), 'body'),
    'pipe': ((128, 166, 30), (128, 162, 110), 'body'),
    'tie': ((128, 196, 26), (128, 220, 30), 'body'),
    'arm_l': ((74, 158, 6), (92, 186, 60), 'body'),
    'arm_r': ((182, 158, 6), (164, 186, 60), 'body'),
    'leg_l': ((106, 208, 0), (100, 238, 10), 'body'),
    'leg_r': ((150, 208, 0), (156, 238, 10), 'body'),
}


def slab(rows, cut=1.0):
    """The mask: rows of (y, half width, how far the middle stands out), a flat back."""
    out = []
    for y, w, d in rows:
        ring = [(128 + w * math.sin(a) * cut, y, 2 + d * math.cos(a) ** 0.8) for a in (-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5)]
        ring += [(128 + w * 0.94 * cut, y, -12), (128, y, -18), (128 - w * 0.94 * cut, y, -12)]
        out.append(ring)
    return out


def build():
    m = RigModel('ju_mask')
    m.part('body')
    rows = [(56, 26, 12), (62, 42, 20), (84, 57, 28), (118, 62, 33), (146, 56, 32), (152, 54, 30)]
    m.rings(slab(rows), lambda i, j: (WOOD_LT if i < 1 else WOOD) if j < 6 else WOOD_DK)
    m.rings(slab([(188, 44, 26), (202, 36, 22), (212, 22, 14)]), lambda i, j: WOOD if j < 6 else WOOD_DK)
    m.rings(slab([(152, 45, 14), (188, 42, 14)]), '#4a1f2c')
    # A heavy brow and a long nose carved out of the same block.
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.tube([(X(2), 96, 38, 7), (X(26), 82, 36, 8), (X(50), 78, 20, 5)], INK, 6)
        m.ball((X(26), 106, 28), (23, 22, 10), CREAM, 11, 4)
        m.ball((X(26), 106, 33), (17, 16.5, 8), TEAL, 10, 4)
        m.ball((X(26), 106, 37), (12, 12, 7), '#fff8e0', 9, 4)
        m.ball((X(24), 108, 43), (5.4, 6.2, 3), INK, 7, 3)
        # Painted chevrons on the cheeks, round wooden ears with rings in them.
        for k in range(3):
            m.strip((X(30), 132 + k * 7, 33.5 - k * 0.5), (X(48), 126 + k * 7, 25 - k * 0.5), 4, (RUST, CREAM, RUST)[k], 1.4)
        # Square ear stones, a crack, a cushion of moss.
        m.box((X(67), 116, -2), (17, 40, 20), WOOD_LT, 3)
        m.box((X(68), 116, 9), (9, 22, 3), TEAL, 0)
        m.ball((X(66), 95, -1), (12, 6, 12), FERN[1] + '~fur', 7, 2)
    m.box((128, 114, 40), (18, 40, 20), WOOD_LT, 3, (8, 0, 0))
    m.box((128, 131, 45), (28, 12, 16), WOOD_LT, 3)
    m.tube([(158, 60, 25, 1.6), (150, 74, 34, 1.8), (155, 84, 35, 1)], WOOD_DK, 3)
    # The band over the brow: teeth of paint.
    for k in range(5):
        x = 128 + (k - 2) * 17
        z = 23 - abs(k - 2) * 3
        m.plate([(x - 8, 62 + abs(k - 2) * 2, z + 1), (x, 76 + abs(k - 2) * 2, z + 7), (x + 8, 62 + abs(k - 2) * 2, z + 1)], 4, (TEAL, CREAM)[k % 2], 0)
    for k in range(6):
        x = 128 + (k - 2.5) * 13
        m.box((x, 157, 31 - abs(k - 2.5) * 3), (11, 12, 7), CREAM, 0)
    m.part('jaw')
    m.rings(slab([(172, 47, 32), (178, 48, 34), (190, 42, 32), (198, 30, 24)]), lambda i, j: (WOOD_LT if i == 0 else WOOD) if j < 6 else WOOD_DK)
    for k in range(5):
        x = 128 + (k - 2) * 14
        if k != 2:
            m.box((x, 169, 28 - abs(k - 2) * 3), (11, 11, 7), CREAM, 0)
    m.part('tie')
    garland(m, 128, 200, 2, 37, 0.7, 5, 0.6, 16, 5)
    m.part('tail')
    # Ferns and two mushrooms rooted in the top of him.
    m.ball((128, 60, 2), (44, 11, 20), FERN[1] + '~fur', 9, 3)
    for k in range(9):
        a = (k - 4) * 0.34
        q = 58 if k % 2 else 46
        leaf(m, (128 + math.sin(a) * 24, 60, 2 - (k % 2) * 8), (128 + math.sin(a) * (q + 34), 66 - math.cos(a) * q, 10 - (k % 2) * 22), 17, FERN[k % 3], (0, 0, 1), 0.5, 0.18)
    for x, y, r in ((104, 40, 13), (150, 34, 16)):
        m.tube([(x, 58, 14, 5), (x, y, 16, 4.4)], CREAM, 6)
        m.ball((x, y, 16), (r, r * 0.66, r), RUST, 9, 4)
        for d in (-1, 0, 1):
            m.ball((x + d * r * 0.52, y - 2 - (d == 0) * 3, 16 + r * (0.8 if d else 0.86)), (2.4, 2.2, 1.6), CREAM, 5, 2)
    m.part('pipe')
    m.tube([(128, 165, 26, 6), (128, 164, 52, 6), (128, 163, 78, 6), (128, 162, 104, 7)], lambda i, j: CANE, 8)
    for z in (52, 78, 103):
        m.tube([(128, 164, z - 2, 7.4), (128, 164, z + 2, 7.4)], CANE_DK, 8)
    m.ball((128, 162, 109), (4.4, 4.4, 3), INK, 7, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        limb(m, [(X(54), 158, 4, 8), (X(62), 178, 28, 7), (X(22 - s * 2), 172, 60 + s * 8, 6.4)], WOOD, 5)
        m.box((X(13), 168, 62 + s * 9), (17, 17, 17), WOOD_LT, 3)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.box((128 + s * 23, 216, 0), (22, 20, 20), WOOD_DK, 2)
        m.box((128 + s * 26, 232, 8), (34, 15, 40), WOOD_LT, 3)
    return m


def clack(p, busy):
    k = (1, 1.4, 0.8)[busy]
    return dict(jaw=(4 * k + bend(2 * p, 4 * k), 0, 0), pipe=(bend(p, 4), 0, bend(p, 6)), tail=(bend(2 * p, 6 * k), 0, bend(p, 5)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=6, lean=3, stride=42, arms=3, tail=6, own=clack, over_the_top=0.6, throw=(
        dict(body=(-16, 0, 0, 0, 2, 0), pipe=(-6, 0, 0, 0, 3, 0), jaw=(14, 0, 0), arm_l=(-14, 0, 0), arm_r=(-14, 0, 0), tail=(-20, 0, 0)),
        dict(body=(14, 0, 0, 0, -3, 0), pipe=(4, 0, 0, 0, -5, 0), jaw=(2, 0, 0), arm_l=(8, 0, 0), arm_r=(8, 0, 0), tail=(26, 0, 0)))))
