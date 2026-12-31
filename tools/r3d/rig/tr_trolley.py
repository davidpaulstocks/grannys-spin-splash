"""Hot Drop, the Train gang's rolling bruiser: the tea trolley, a scalding teapot riding on its cloth. Run: blender -b --python tr_trolley.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from train_plan import *  # noqa: E402,F403

POT, POT_DK, POT_LT, WOODY, CLOTH, TEA = '#54b4d8~wet', '#3587ac~wet', '#a7def0~wet', '#a8623a~wood', '#fffaf0', '#a5602c~wet'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'top': ((128, 140, 0), (128, 80, 0), 'body'),
    'lid': ((128, 70, -14), (128, 50, 0), 'top'),
    'jaw': ((128, 114, 30), (128, 128, 46), 'top'),
    'arm_l': ((70, 150, 16), (42, 186, 30), 'body'),
    'arm_r': ((186, 150, 16), (214, 186, 30), 'body'),
    'leg_l': ((84, 230, 28), (70, 230, 28), 'body'),
    'leg_r': ((172, 230, 28), (186, 230, 28), 'body'),
    'tie': ((128, 150, 44), (128, 190, 50), 'body'),
}


def cup(m, x, y, z, r, colour):
    m.lathe(x, [(y - r, r * 1.05), (y, r * 0.8), (y + r * 0.7, r * 0.5), (y + r * 0.8, 0)], colour, 8, z)
    m.ball((x, y - r * 0.92, z), (r * 0.92, 1.4, r * 0.92), TEA, 8, 3)


def build():
    m = RigModel('tr_trolley')
    m.part('body')
    # Two shelves on four brass posts; the lower one carries the cakes.
    m.box((128, 146, 0), (134, 10, 86), WOODY, 3)
    m.box((128, 212, 0), (128, 9, 82), WOODY, 3)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.tube([(128 + sx * 60, 144, sz * 34, 4), (128 + sx * 60, 222, sz * 34, 4)], BRASS, 6)
    for x, c in ((94, '#f59ab8'), (128, '#ffe28a'), (162, '#8fd8b0')):
        m.lathe(x, [(196, 9), (207, 7)], '#c98144', 6, 18)
        m.ball((x, 194, 18), (11.5, 8, 11.5), c, 7, 3)
        m.ball((x, 185, 18), (3.6, 3.6, 3.6), CAP, 5, 2)
    for x, z in ((82, -20), (174, -20)):
        wheel(m, x, 230, z, 13, 6)
    m.part('tie')
    # The cloth's scalloped front.
    v = [(68, 142, 45), (188, 142, 45), (188, 164, 48), (173, 175, 49), (158, 164, 49), (143, 177, 50), (128, 165, 50), (113, 177, 50), (98, 164, 49), (83, 175, 49), (68, 164, 48)]
    m.plate(v, 4, CLOTH, 0)
    m.strip((70, 152, 47), (186, 152, 47), 5, CAP, 1.2)
    m.part('top')
    # The pot: his spout is his nose, his handle his ear.
    m.ball((128, 106, 0), (48, 38, 42), POT, 12, 7)
    m.lathe(128, [(66, 24), (72, 30), (78, 32)], POT_DK, 9)
    m.lathe(128, [(138, 34), (143, 38), (144, 0)], POT_DK, 11)
    m.tube(spline([(172, 112, 0, 12), (194, 104, 4, 9), (204, 82, 6, 7), (216, 74, 8, 7.6)], 6), POT, 7)
    m.tube(spline([(86, 88, -4, 6), (62, 78, -4, 6), (54, 100, -4, 6), (64, 122, -4, 6), (86, 122, -4, 6)], 8), POT_DK, 6)
    eyes(m, 128, 92, 33, 18, 14)
    m.ball((128, 118, 34), (24, 8, 9), '#3a1420', 9, 4)
    fangs(m, 128, 112, 41, 42, 5, 10, 0)
    for s in (-1, 1):
        m.ball((128 + s * 36, 112, 27), (6.5, 5, 4), '#f59ab8', 7, 3)
    m.part('jaw')
    m.ball((128, 126, 30), (28, 11, 14), POT_LT, 10, 4)
    fangs(m, 128, 121, 42, 34, 4, -8, 0)
    m.part('lid')
    m.lathe(128, [(56, 0), (57, 12), (63, 24), (68, 26), (70, 0)], POT_LT, 11)
    cap(m, 128, 58, 0, 22, 0.8)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        limb(m, [(X(60), 150, 14, 7), (X(80), 166, 22, 6.4), (X(86), 178, 30, 6.4)], POT_DK)
        fist(m, X(88), 186, 32, 11, WHITE)
        cup(m, X(89), 172, 44, 13, '#f7a7be' if s < 0 else '#ffd36a')
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        wheel(m, 128 + s * 44, 230, 28, 15, 8)
    return m


def boil(p, busy):
    """The lid dances, the front wheels go round."""
    k = (0.35, 1.0, 1.2)[busy]
    a = abs(bend(p, 1)) * k
    turn = -120 * p if busy == 1 else 0  # a wheel has three-fold spokes to the eye: a third of a turn joins up
    return dict(lid=(-10 * a, 0, bend(p, 8 * k), 0, 0, 6 * a), jaw=(8 * a, 0, 0), leg_l=(turn, 0, 0), leg_r=(turn, 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', lean=6, arms=20, tail=0, own=boil, over_the_top=0.7, throw=(
        dict(body=(-14, 0, -10, 0, 0, 1), top=(-12, -26, 0), lid=(-30, 0, 0, 0, 0, 5), arm_l=(-20, 60, 0), arm_r=(-20, -60, 0)),
        dict(body=(16, 0, 10, 0, -4, 0), top=(16, 34, 0), lid=(-8, 0, 0, 0, 0, 14), arm_l=(30, 10, 0), arm_r=(50, -10, 0)))))
