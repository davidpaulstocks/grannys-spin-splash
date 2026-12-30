"""Pencil Pincher, the thief: a yellow pencil in a burglar's mask, pogoing on its point with a sack of petty cash. Run: blender -b --python of_pencil.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

YELLOW, YELLOW_DK, WOOD, LEAD = '#f8c53a', '#dd9f24', '#eed0a0~wood', '#3a3d52'
RUB, SACK, SACK_DK = '#f08aa6~rubber', '#c9a878~leather', '#94724a~leather'
BONES = {
    'body': ((128, 236, 0), (128, 150, 0), None),
    'top': ((128, 66, 0), (128, 20, 0), 'body'),
    'arm_l': ((102, 146, 6), (66, 164, 20), 'body'),
    'arm_r': ((154, 146, 6), (186, 128, 18), 'body'),
    'tail': ((186, 122, -10), (206, 176, -34), 'body'),
    'tie': ((128, 142, 32), (128, 190, 34), 'body'),
}


def build():
    m = RigModel('of_pencil')
    m.part('body')
    # Six flat painted sides, the shaved wood in points, the lead.
    side = lambda i, j: (YELLOW if j % 2 else YELLOW_DK) if i < 2 else WOOD
    m.lathe(128, [(62, 29), (120, 30), (188, 30), (226, 9)], side, 6, 0, 1.0)
    m.lathe(128, [(224, 10), (244, 0)], LEAD, 6, 0)
    # The brass collar.
    m.lathe(128, [(66, 31), (70, 33), (74, 31), (78, 33), (82, 31), (86, 33), (90, 30)], METAL_LT, 12, 0)
    # The mask, knotted behind, and the eyes in it.
    m.lathe(128, [(98, 31), (102, 33.5), (124, 33.5), (128, 31)], INK, 12, 0)
    m.tube([(128, 112, -32, 6), (146, 122, -46, 5), (156, 138, -50, 2)], INK, 5)
    m.tube([(128, 112, -32, 6), (118, 126, -48, 5), (112, 144, -50, 2)], INK, 5)
    eyes(m, 128, 113, 31, 13, 10.5, look=(1, 1), tilt=20, brow=0.9)
    m.tube([(114, 132, 31, 2.4), (126, 138, 33, 2.8), (142, 131, 31, 2.4)], INK, 4)
    fang(m, 136, 134, 34, 7, 7)
    m.part('tie')
    tie(m, 128, 144, 31, 0.85)
    m.part('top')
    # The rubber worn like a beanie.
    m.lathe(128, [(20, 0), (22, 15), (30, 25), (46, 28), (68, 28)], RUB, 12, 0)
    m.lathe(128, [(56, 29.5), (66, 30.5), (70, 29.5)], '#d2647f~rubber', 12, 0)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        end = (66, 164, 20) if s < 0 else (188, 126, 14)
        limb(m, [(128 + s * 27, 146, 6, 8), ((128 + s * 27 + end[0]) / 2, 162 if s < 0 else 146, 18, 7.5), (*end, 7.5)], RUBBER)
        fist(m, end[0] + s * 4, end[1], end[2] + 2, 11, WHITE)
    m.part('tail')
    # The swag over its shoulder: coins peeping out of the neck.
    m.ball((204, 168, -24), (36, 40, 32), SACK, 11, 7)
    m.lathe(192, [(116, 16), (124, 10), (132, 12), (142, 22)], SACK, 9, -14)
    m.tube([(192 + math.cos(a) * 11.5, 126, -14 + math.sin(a) * 11.5, 3) for a in (2 * math.pi * j / 8 for j in range(8))], SACK_DK, 4, 1.0, True)
    m.ball((206, 172, 6), (15, 15, 4), '#ffcf4a~gold', 9, 3)
    m.box((206, 172, 10), (4, 16, 3), '#b97b1f', 0)
    m.box((226, 150, 2), (16, 15, 8), '#8f6d9c', 0, (0, 40, 12))
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=9, lean=7, tail=20, throw=(
        dict(body=(-14, 16, -30, 0, 0, 4), top=(-14, 0, 0), arm_l=(-30, 120, 0), tail=(20, 0, 0)),
        dict(body=(30, -10, 24, 0, -3, 3), top=(20, 0, 0), arm_l=(60, 20, 0), tail=(-40, 0, 0))),
        own=lambda p, busy: dict(body=(0, 0, 0, 0, 0, 1.4 * abs(bend(p, 1)))) if busy == 0 else {}))
