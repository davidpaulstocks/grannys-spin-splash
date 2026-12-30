"""Swivel, the first bruiser: the boss's own pink swivel chair, arms up and spinning. Run: blender -b --python of_chair.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

SEAT, SEAT_DK, SEAT_LT = '#ef6f9f~leather', '#c14a7c~leather', '#ff9dbf~leather'
BASE, BASE_DK = '#4a5070', '#33374f'
BONES = {
    'base': ((128, 236, 0), (128, 200, 0), None),
    'body': ((128, 190, 0), (128, 160, 0), 'base'),
    'top': ((128, 164, -30), (128, 40, -44), 'body'),
    'arm_l': ((74, 160, -6), (62, 128, 24), 'body'),
    'arm_r': ((182, 160, -6), (194, 128, 24), 'body'),
    'tie': ((128, 112, 0), (128, 156, 6), 'top'),
}


def cushion(m, x, y, z, w, h, d, colour, turn=(0, 0, 0)):
    m.box((x, y, z), (w, h, d), colour, min(w, h, d) * 0.32, turn)


def build():
    m = RigModel('of_chair')
    m.part('base')
    m.lathe(128, [(186, 9), (214, 9), (216, 15), (226, 15)], METAL, 10, 0)
    for j in range(5):
        a = 2 * math.pi * j / 5 + math.pi / 2 * 0.2
        x, z = math.sin(a) * 62, math.cos(a) * 58
        m.tube([(128, 220, 0, 9), (128 + x * 0.6, 222, z * 0.6, 7.5), (128 + x, 227, z, 6.5)], BASE, 6)
        m.side_lathe(238, [(128 + x - 7, 0), (128 + x - 7, 9), (128 + x + 7, 9), (128 + x + 7, 0)], BASE_DK, 8, z)
    m.part('body')
    # The seat: two fat cushions; between them and the back is the mouth.
    cushion(m, 128, 176, 8, 116, 24, 96, SEAT)
    cushion(m, 128, 164, 22, 100, 14, 74, SEAT_LT)
    m.box((128, 190, 4), (70, 8, 60), BASE_DK, 2)
    m.tube([(176, 188, 20, 3.4), (200, 194, 24, 3.4), (208, 192, 26, 4.6)], BASE_DK, 5)
    m.part('top')
    cushion(m, 128, 122, -36, 108, 84, 28, SEAT_DK)
    cushion(m, 128, 126, -22, 90, 66, 22, SEAT, (3, 0, 0))
    cushion(m, 128, 52, -40, 98, 58, 34, SEAT, (-4, 0, 0))
    for x in (100, 128, 156):
        m.strip((x, 100, -9.5), (x, 112, -9.5), 2.6, SEAT_DK, 1)
    # Its face on the headrest.
    eyes(m, 128, 50, -20, 21, 15.5, tilt=24)
    m.box((128, 76, -22), (54, 12, 6), '#4a1420', 1)
    fangs(m, 128, 70, -17, 50, 6, 9)
    m.part('tie')
    tie(m, 128, 94, -8, 1.0, 22)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube([(X(52), 172, -8, 7), (X(68), 160, -8, 7), (X(70), 134, -4, 7)], BASE, 7)
        cushion(m, X(70), 126, 14, 24, 16, 70, BASE_DK)
        m.ball((X(70), 122, 50), (16, 15, 15), WHITE, 9, 5)
        for k in (-1, 0, 1):
            m.tube([(X(70) + k * 8, 116, 60, 5), (X(70) + k * 9, 127, 65, 4.6)], WHITE, 5)
    return m


def spin(p, busy):
    return [dict(body=(0, 0, bend(p, 16))), dict(base=(0, 0, -bend(p, 10)), body=(0, 0, bend(p, 34))), dict(body=(0, 0, 360 * p))][busy]


if __name__ == '__main__':
    ends(build, BONES, clips('roll', snap=14, up=4, lean=5, own=spin, over_the_top=0.7, throw=(
        dict(body=(-6, 0, 60), top=(-18, 0, 0), arm_l=(-60, 10, 0), arm_r=(-60, -10, 0)),
        dict(body=(8, 0, -30), top=(26, 0, 0), arm_l=(30, 0, 0), arm_r=(30, 0, 0))),
        extra=lambda n: dict(base=(-16, 0, 0, 0, 0, 3), top=(34, 0, 10)) if n == 'fall' else {}))
