"""The Big Copy, the Office's miniboss: a photocopier the size of a car, its lid a jaw over a green light, paper for a tongue. Run: blender -b --python of_copier.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

CASE, CASE_DK, CASE_LT, TRIM = '#d9d2c4', '#a89f92', '#f3eee2', '#4d5672'
SCAN, SCAN_LT, GLASS_ = '#4fe0a0', '#c9ffe2', '#2f4a5c~wet'
BONES = {
    'body': ((128, 222, 0), (128, 150, 0), None),
    'top': ((128, 100, -56), (128, 90, 50), 'body'),
    'scan': ((128, 104, 0), (128, 96, 0), 'body'),
    'tongue': ((128, 118, 50), (128, 160, 96), 'body'),
    'tray': ((222, 146, 0), (250, 140, 0), 'body'),
    'arm_l': ((46, 142, 14), (18, 190, 30), 'body'),
    'arm_r': ((210, 142, 14), (238, 190, 30), 'body'),
    'leg_l': ((88, 218, 0), (86, 240, 8), 'body'),
    'leg_r': ((168, 218, 0), (170, 240, 8), 'body'),
    'tie': ((128, 130, 58), (128, 190, 62), 'body'),
}


def build():
    m = RigModel('of_copier')
    m.part('body')
    m.box((128, 166, 0), (160, 104, 112), CASE, 9)
    m.box((128, 118, 0), (170, 14, 120), CASE_DK, 5)
    m.box((128, 214, 0), (164, 12, 116), TRIM, 4)
    # The glass he scans with, his lower teeth round it, the paper drawers.
    m.box((128, 110, 0), (140, 5, 92), GLASS_, 0)
    fangs(m, 128, 112, 58, 150, 10, -20, 0)
    for y in (166, 190):
        m.box((128, y, 57), (126, 20, 4), CASE_LT, 2)
        m.box((128, y - 2, 61), (34, 5, 5), TRIM, 1)
    # The panel of buttons on his cheek.
    m.box((190, 134, 58), (34, 20, 5), TRIM, 2)
    for k, c in enumerate(('#7fd9a8', '#ffc93c', '#ff6b6b')):
        m.ball((180 + k * 10, 134, 62), (3.8, 3.8, 2.6), c, 6, 3)
    for x in (56, 200):
        for y in (150, 204):
            m.ball((x, y, 57), (3.4, 3.4, 2), METAL, 5, 2)
    m.part('scan')
    # The travelling lamp.
    m.box((128, 104, 0), (138, 7, 11), SCAN, 2)
    m.box((128, 101, 0), (130, 4, 5), SCAN_LT, 0)
    m.part('tongue')
    sheet = spline([(0, 112, 34), (0, 114, 62), (0, 128, 82), (0, 152, 88), (0, 170, 102)], 7)
    v = [(x, y, z) for x in (92, 142) for _, y, z in sheet]
    v += [(x, y + 3, z - 3) for x, y, z in v]
    k = len(sheet)
    f = []
    for i in range(k - 1):
        f += [(i, k + i, k + i + 1, i + 1), (2 * k + i, 2 * k + i + 1, 3 * k + i + 1, 3 * k + i), (i, i + 1, 2 * k + i + 1, 2 * k + i), (k + i, 3 * k + i, 3 * k + i + 1, k + i + 1)]
    f += [(0, 2 * k, 3 * k, k), (k - 1, 2 * k - 1, 4 * k - 1, 3 * k - 1)]
    m.raw(v, f, PAPER)
    for y, z in ((133, 88.5), (143, 91), (153, 93.5)):
        m.tube([(100, y, z, 1.6), (134, y, z, 1.6)], RULE, 3)
    m.part('tie')
    tie(m, 158, 126, 64, 1.1)
    m.part('top')
    # The lid: a slab with a feeder on it, upper teeth, and the eyes that stand on its front.
    m.box((128, 88, 2), (166, 20, 118), CASE_LT, 7)
    m.box((128, 97, 2), (150, 5, 100), '#4a1420', 0)
    fangs(m, 128, 97, 60, 152, 10, 20, 0)
    m.box((128, 68, -22), (128, 26, 54), CASE, 8)
    m.box((128, 52, -34), (94, 6, 58), PAPER, 1.5, (18, 0, 0))
    m.box((128, 44, -46), (112, 7, 50), CASE_DK, 2, (18, 0, 0))
    for s in (-1, 1):
        m.ball((128 + s * 34, 66, 32), (29, 27, 24), CASE, 11, 6)
        eye(m, 128 + s * 34, 62, 50, 21, s, tilt=22)
    m.part('tray')
    m.plate([(208, 140, 34), (254, 128, 34), (254, 134, 34), (208, 150, 34)], 68, CASE_DK, 2)
    m.plate([(212, 132, 26), (250, 121, 26), (250, 127, 26), (212, 139, 26)], 52, PAPER, 1)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        limb(m, [(X(80), 146, 16, 12), (X(102), 162, 26, 11), (X(104), 186, 40, 11)], TRIM, 8)
        m.ball((X(105), 198, 44), (18, 17, 17), WHITE, 9, 5)
        for q in (-1, 0, 1):
            m.tube([(X(105) + q * 9, 196, 56, 5.6), (X(105) + q * 10, 208, 60, 5)], WHITE, 5)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * 40, 216, 0, 15), (128 + s * 41, 230, 4, 14)], TRIM, 8)
        shoe(m, 128 + s * 42, 235, 8, s, '#33374c~leather', 1.35)
    return m


def copy(p, busy):
    return dict(scan=(0, 0, 0, 0, bend(p, 12), 0), tongue=(-8 + bend(2 * p, 10), 0, bend(p, 8)), tray=(0, bend(p, 5), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=34, up=4, lean=5, stride=30, arms=30, own=copy, over_the_top=0.6))
