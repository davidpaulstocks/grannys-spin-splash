"""Nodder, the Bunch's bruiser: the dog off the dashboard, his head far too big for the spring it nods on. Run: blender -b --python ca_dog.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from car_plan import *  # noqa: E402,F403

CREAM, PATCH, PATCH_DK, NOSE = '#fbf0dc~fur', '#f59340~fur', '#d9702a~fur', '#2a2c44~wet'
BONES = {
    'body': ((128, 212, 0), (128, 150, 0), None),
    'neck': ((128, 158, 4), (128, 132, 8), 'body'),
    'top': ((128, 134, 6), (128, 60, 10), 'neck'),
    'ear_l': ((80, 58, 4), (52, 110, 14), 'top'),
    'ear_r': ((176, 58, 4), (204, 110, 14), 'top'),
    'tail': ((128, 204, -46), (150, 160, -84), 'body'),
    'arm_l': ((92, 172, 14), (72, 206, 34), 'body'),
    'arm_r': ((164, 172, 14), (184, 206, 34), 'body'),
    'tie': ((128, 158, 36), (128, 196, 44), 'body'),
    **feet(28),
}


def build():
    m = RigModel('ca_dog')
    m.part('body')
    m.lathe(128, [(150, 0), (152, 24), (170, 42), (194, 50), (210, 42), (216, 18)], CREAM, 14, 0, 0.94)
    m.ball((156, 182, -20), (30, 26, 28), PATCH, 9, 5)
    # The plinth he came off, still stuck under him.
    m.lathe(128, [(210, 44), (212, 50), (218, 50), (220, 0)], '#6d5a86', 14)
    m.part('neck')
    # The spring.
    coil = [(128 + math.cos(a) * 15, 160 - 26 * i / 24, 4 + math.sin(a) * 15, 3.2) for i, a in ((i, i / 24 * 6 * math.pi) for i in range(25))]
    m.tube(coil, CHROME, 5)
    m.part('top')
    head = m.egg((128, 86, 10), (57, 49, 48), CREAM, 14, 9)
    m.ball((156, 74, 20), (31, 34, 41), PATCH, 10, 6)
    # Muzzle, nose, a mouth hanging open with the tongue out.
    m.ball((128, 112, 44), (33, 21, 26), CREAM, 11, 6)
    m.ball((128, 99, 69), (12, 9, 8), NOSE, 8, 5)
    m.ball((128, 122, 58), (21, 12, 13), MAW, 10, 5)
    m.box((128, 134, 66), (17, 24, 6), TONGUE, 2.6, (-14, 0, 0))
    fangs(m, 128, 114, 70, 34, 4, 9, -4)
    eyes(m, 128, 76, 51, 21, 14.5)
    for x, y in ((104, 112), (112, 119), (152, 112), (144, 119)):
        m.ball((x, y - 4, 64 - abs(x - 128) * .35), 1.6, PATCH_DK, 4, 2)
    for s, n in ((-1, 'ear_l'), (1, 'ear_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube([(X(44), 52, 6, 12), (X(62), 58, 8, 17), (X(72), 84, 12, 19), (X(74), 112, 16, 13)], PATCH, 8, 0.62)
    m.part('tail')
    m.tube([(128, 206, -40, 9), (134, 194, -64, 9.6), (142, 170, -78, 8), (146, 150, -80, 4)], PATCH, 7)
    m.part('tie')
    bow(m, 128, 166, 40, 0.86)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        limb(m, [(128 + s * 38, 172, 12, 12), (128 + s * 52, 190, 26, 11), (128 + s * 55, 202, 34, 11)], CREAM, 7)
        m.ball((128 + s * 56, 207, 38), (14, 12, 15), PATCH if s > 0 else CREAM, 8, 5)
    legs(m, 28, 210, 6, CREAM, '#c8503f~leather', 13, 1.1)
    return m


def nod(p, busy):
    k = (1, 1.5, 1.6)[busy]
    n = bend(p if busy != 1 else 2 * p, 1)
    return dict(neck=(6 * k * n, bend(p, 5 * k, .2), 0), top=(15 * k * bend(p if busy != 1 else 2 * p, 1, .12), bend(p, 8 * k, .3), 0),
                ear_l=(-18 * k * n, 8 * k * n, 0), ear_r=(-18 * k * n, -8 * k * n, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=6, lean=5, stride=40, tail=26, own=nod, throw=(
        dict(body=(-12, 0, 0, 0, 0, -2), neck=(-26, 0, 0), top=(-30, 0, 0), ear_l=(40, 0, 0), ear_r=(40, 0, 0)),
        dict(body=(18, 0, 0, 0, -4, 2), neck=(34, 0, 0), top=(26, 0, 0), ear_l=(-60, 0, 0), ear_r=(-60, 0, 0)))))
