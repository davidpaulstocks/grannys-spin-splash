"""Flip Flash, the flyer: a flying fish on sails of fins, going far too fast to look where. Run: blender -b --python sb_fish.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speedboat_plan import *  # noqa: E402,F403

SKIN, SKIN_DK, SKIN_LT, BEL = '#16b8a6~wet', '#0c7f80~wet', '#6fe6cf~wet', '#fff3d6~wet'
FIN, FIN_DK, RAY = '#ffb52e~wet', '#ff7a3c~wet', '#fff0b8'
BONES = {
    'body': ((128, 140, 0), (128, 100, 0), None),
    'jaw': ((128, 142, 44), (128, 154, 78), 'body'),
    'arm_l': ((92, 124, 4), (30, 84, -10), 'body'),
    'arm_r': ((164, 124, 4), (226, 84, -10), 'body'),
    'top': ((128, 88, -6), (128, 40, -26), 'body'),
    'tail': ((128, 140, -48), (128, 140, -96), 'body'),
    'leg_l': ((112, 172, 6), (98, 206, 0), 'body'),
    'leg_r': ((144, 172, 6), (158, 206, 0), 'body'),
}


def sail(m, s):
    """One wing: five spines fanned from the shoulder, the skin between them cut in points."""
    root = (128 + s * 36, 126, 4)
    tips = [(128 + s * 88, 40, -16), (128 + s * 114, 66, -14), (128 + s * 122, 100, -10), (128 + s * 114, 134, -4), (128 + s * 90, 160, 2)]
    mids = [tuple((a + b) / 2 * 0.86 + r * 0.14 for a, b, r in zip(p, q, root)) for p, q in zip(tips, tips[1:])]
    rim = [v for pair in zip(tips, mids + [None]) for v in pair if v]
    front = [(x, y, z + 2) for x, y, z in rim]
    back = [(x, y, z - 2) for x, y, z in rim]
    verts = [(root[0], root[1], root[2] + 4), (root[0], root[1], root[2] - 4)] + front + back
    n = len(rim)
    faces = [(0, 2 + i, 3 + i) for i in range(n - 1)] + [(1, 3 + n + i, 2 + n + i) for i in range(n - 1)] + [(2 + i, 2 + n + i, 3 + n + i, 3 + i) for i in range(n - 1)]
    faces += [(0, 1, 2 + n, 2), (1, 0, 1 + n, 1 + 2 * n)]
    m.raw(verts, faces, [FIN if (i // 2) % 2 == 0 else FIN_DK for i in range(n - 1)] * 2 + [FIN_DK] * (n + 1))
    for t in tips:
        m.tube([(*root, 4), (*t, 2.2)], RAY, 4)


def build():
    m = BossModel('sb_fish')
    m.part('body')
    m.tube(spline([(128, 134, -52, 16), (128, 134, -26, 34), (128, 132, 8, 45), (128, 132, 38, 40), (128, 134, 56, 24)], 4), lambda i, j: SKIN_LT if i % 4 == 1 and j in (0, 1, 2, 9, 8, 10) else SKIN, 12, 1.0)
    m.ball((128, 152, 12), (34, 26, 46), BEL, 10, 5)
    for s in (-1, 1):  # goggle eyes that stick out
        m.tube([(128 + s * 22, 104, 34, 17), (128 + s * 24, 98, 42, 18)], SKIN_DK, 8)
    eyes(m, 128, 98, 56, 24, 21, tilt=26)
    m.ball((128, 142, 48), (33, 17, 22), MAW_, 10, 4)
    m.tube([(98, 134, 52, 5), (112, 128, 68, 5.4), (128, 126, 72, 5.4), (144, 128, 68, 5.4), (158, 134, 52, 5)], SKIN_DK, 6)
    fangs(m, 128, 131, 68, 48, 5, 12, 3)
    m.part('jaw')
    m.tube([(98, 144, 48, 6), (112, 156, 62, 7), (128, 160, 67, 7), (144, 156, 62, 7), (158, 144, 48, 6)], BEL, 7)
    m.ball((128, 156, 52), (26, 8, 16), TONGUE_, 8, 3)
    fangs(m, 128, 154, 66, 40, 4, -10, -3)
    m.part('top')
    lamp(m, 128, 84, 16, 1.05, 0, 28)
    for k in range(4):  # the back fin
        m.tube([(128, 92, -2 - k * 13, 7), (128, 60 + k * 9, -22 - k * 14, 3)], FIN if k % 2 else FIN_DK, 5, 0.5)
    m.part('tail')
    m.tube([(128, 134, -46, 15), (128, 134, -66, 9)], SKIN_DK, 7)
    for dy, r in ((-46, 4), (40, 4)):
        m.tube([(128, 134, -62, 8), (128, 134 + dy * .6, -82, 9), (128, 134 + dy, -100, 3)], FIN_DK, 6, 0.4)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        sail(m, s)
        m.part(f'leg_{n}')
        m.tube([(128 + s * 18, 172, 6, 8), (128 + s * 32, 192, 2, 10), (128 + s * 40, 208, -4, 3)], FIN, 6, 0.4)
    return m


def swim(p, busy):
    k = (0.7, 1.3, 1)[busy]
    return dict(tail=(0, 0, bend(2 * p, 26 * k)), jaw=(4 + bend(2 * p, 5), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=30, own=swim, over_the_top=0.8, throw=(
        dict(body=(-26, 0, 0, 0, 4, 2), arm_l=(0, 44, 0), arm_r=(0, -44, 0), jaw=(24, 0, 0)),
        dict(body=(26, 0, 0, 0, -7, -2), arm_l=(0, -40, 0), arm_r=(0, 40, 0), jaw=(-4, 0, 0)))))
