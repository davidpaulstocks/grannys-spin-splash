"""Grab Bag, the Train gang's runner: a fat carpet bag whose brass mouth snaps, a stolen sock for a tongue. Run: blender -b --python tr_bag.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from train_plan import *  # noqa: E402,F403

RUG, RUG_DK, ROSE, LEAF = '#8d4f9e', '#6a3680', '#f59ab8', '#7fd08f'
BONES = {
    'body': ((128, 216, 0), (128, 150, 0), None),
    'top': ((128, 126, -34), (128, 120, 40), 'body'),
    'tie': ((116, 138, 34), (112, 180, 50), 'body'),
    'tail': ((128, 72, -4), (128, 50, -4), 'top'),
    'leg_l': ((100, 214, 0), (98, 238, 8), 'body'),
    'leg_r': ((156, 214, 0), (158, 238, 8), 'body'),
}


def rose(m, on, x, y, r):
    px, py, pz = on.front(x, y, -1)
    for k in range(4):
        a = k * math.pi / 2 + 0.4
        m.ball((px + math.cos(a) * r, py + math.sin(a) * r, pz), (r * 0.9, r * 0.9, 3), ROSE, 6, 3)
    m.ball((px, py, pz + 2), (r * 0.7, r * 0.7, 2.6), '#ffe28a', 6, 3)


def build():
    m = RigModel('tr_bag')
    m.part('body')
    bag = m.egg((128, 180, 0), (66, 46, 44), RUG, 14, 8)
    m.box((128, 136, 0), (112, 14, 60), RUG_DK, 6)
    # The dark inside, the brass lip, the lower teeth.
    m.box((128, 130, 0), (98, 6, 52), '#3a1420', 0)
    m.box((128, 134, 30), (118, 9, 8), BRASS, 3)
    fangs(m, 128, 131, 33, 100, 7, -15, 0)
    for x, y, r in ((92, 186, 9), (162, 178, 9), (128, 200, 8)):
        rose(m, bag, x, y, r)
    for x, y in ((110, 170), (146, 192), (176, 196), (80, 168)):
        p = bag.front(x, y, 0)
        m.ball(p, (8, 4, 3), LEAF, 6, 3)
    for s in (-1, 1):
        m.ball((128 + s * 58, 206, 14), (12, 12, 12), '#a8623a~leather', 7, 4)
    m.part('tie')
    # The sock: striped, and it hangs out of his mouth.
    pts = [(116, 134, 26, 9), (113, 138, 46, 10), (108, 156, 54, 10), (107, 172, 54, 10.5), (118, 182, 57, 10), (128, 184, 60, 7)]
    for i in range(5):
        m.tube([pts[i], pts[i + 1]], ('#fbf7ea', CAP)[i % 2], 7)
    m.part('top')
    m.box((128, 114, 0), (112, 18, 60), RUG, 7)
    m.box((128, 122, 30), (118, 8, 8), BRASS, 3)
    fangs(m, 128, 124, 32, 96, 6, 15, 0)
    m.box((128, 124, 0), (96, 4, 50), '#8c3340', 0)
    m.ball((128, 100, -2), (50, 20, 28), RUG, 11, 6)
    eyes(m, 128, 98, 22, 20, 15)
    m.box((128, 116, 35), (14, 12, 6), BRASS_DK, 2)
    m.part('tail')
    # The handle, and the porter's cap hung on it.
    m.tube(spline([(92, 88, -10, 5), (96, 62, -10, 5), (128, 52, -10, 5.5), (160, 62, -10, 5), (164, 88, -10, 5)], 8), '#a8623a~leather', 6)
    cap(m, 132, 62, -8, 21)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 28, 212, 0, 10), (128 + s * 29, 230, 4, 9)], RUG_DK)
        boot(m, 128 + s * 30, 234, 6, s, 0.95)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', snap=30, up=8, lean=4, tail=9))
