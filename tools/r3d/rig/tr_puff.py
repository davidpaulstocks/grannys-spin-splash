"""Hot Air, the Train gang's sneak: a cross cloud of steam that has got out of its brass whistle. Run: blender -b --python tr_puff.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from train_plan import *  # noqa: E402,F403

STEAM, STEAM_DK, CURL = '#eef4fb', '#c5d6ec', '#8fb0da'
BONES = {
    'body': ((128, 150, 0), (128, 90, 0), None),
    'top': ((128, 84, 0), (128, 40, 0), 'body'),
    'jaw': ((128, 126, 30), (128, 150, 50), 'body'),
    'arm_l': ((74, 126, 10), (34, 130, 26), 'body'),
    'arm_r': ((182, 126, 10), (222, 130, 26), 'body'),
    'tail': ((128, 166, 0), (128, 196, -4), 'body'),
    'whistle': ((128, 196, -4), (128, 240, 0), 'tail'),
}


def curl(m, x, y, z, r, s):
    """A swirl painted on the steam."""
    pts = []
    for i in range(9):
        a = i / 8 * math.pi * 2.6
        k = r * (0.2 + 0.8 * i / 8)
        pts.append((x + s * math.sin(a) * k, y - math.cos(a) * k, z - k * 0.12, 2.1))
    m.tube(pts, CURL, 4)


def build():
    m = RigModel('tr_puff')
    m.part('body')
    m.ball((128, 116, 0), (56, 46, 44), STEAM, 11, 6)
    for x, y, z, r in ((80, 116, 2, 30), (176, 116, 2, 30), (94, 146, 6, 27), (162, 146, 6, 27), (128, 154, 2, 28)):
        m.ball((x, y, z), (r, r * 0.95, r), STEAM if y < 140 else STEAM_DK, 9, 6)
    curl(m, 84, 132, 34, 11, 1)
    curl(m, 174, 134, 34, 11, -1)
    m.ball((128, 124, 40), (27, 9, 9), '#46406e', 9, 4)
    fangs(m, 128, 117, 46, 44, 5, 10, 0)
    m.part('jaw')
    m.ball((128, 138, 34), (31, 14, 18), STEAM, 10, 5)
    fangs(m, 128, 130, 48, 36, 4, -9, 0)
    m.part('top')
    for x, y, r in ((128, 66, 32), (98, 78, 25), (160, 78, 25)):
        m.ball((x, y, 0), (r, r, r), STEAM, 10, 6)
    curl(m, 150, 58, 27, 10, 1)
    eyes(m, 128, 92, 40, 21, 15)
    cap(m, 116, 44, 0, 24, 0.7)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        for d, y, z, r in ((62, 124, 12, 13), (78, 128, 20, 14), (96, 130, 28, 20)):
            m.ball((X(d), y, z), r, STEAM if r > 15 else STEAM_DK, 8, 5)
    m.part('tail')
    m.tube(spline([(128, 164, 0, 24), (136, 180, -2, 17), (124, 192, -4, 11), (128, 204, -4, 8)], 6), STEAM_DK, 8)
    m.part('whistle')
    # The whistle it came out of: a brass bell, a slot, a lever with a cord.
    m.lathe(128, [(200, 0), (200, 10), (204, 14), (222, 14), (224, 10), (228, 10), (230, 17), (240, 17), (242, 0)], BRASS, 9, -4)
    m.box((128, 212, 10), (20, 5, 4), INK, 0)
    m.tube([(140, 232, -4, 3), (162, 226, -4, 3)], BRASS_DK, 5)
    m.tube([(162, 226, -4, 2), (166, 238, -4, 2), (163, 248, -4, 2)], CAP, 4)
    return m


def boil(p, busy):
    k = (0.7, 1.0, 1.2)[busy]
    return dict(jaw=(0, 0, 0, 0, 0, -3 * abs(bend(p, k))), whistle=(bend(p, 14 * k, .3), bend(p, 20 * k, .35), 0), arm_l=(0, 0, 0, bend(p, 2 * k), 0, bend(p, 3 * k, .2)), arm_r=(0, 0, 0, bend(p, 2 * k), 0, bend(p, 3 * k, .7)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=16, tail=22, own=boil, over_the_top=0.8))
