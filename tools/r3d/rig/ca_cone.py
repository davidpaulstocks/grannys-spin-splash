"""Coney, the Bunch's marcher: a traffic cone whose stripe is a mouth, on the run from his own roadworks. Run: blender -b --python ca_cone.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from car_plan import *  # noqa: E402,F403

CONE, CONE_DK, BAND = '#ff7a2e~rubber', '#d9561f~rubber', '#fdf3dc'
BONES = {
    'body': ((128, 214, 0), (128, 170, 0), None),
    # The cone tips back off its plate about its back edge.
    'top': ((128, 186, -46), (128, 60, 0), 'body'),
    'tail': ((128, 52, 0), (128, 14, 0), 'top'),
    'arm_l': ((84, 146, 8), (52, 170, 20), 'top'),
    'arm_r': ((172, 146, 8), (204, 170, 20), 'top'),
    'tie': ((128, 204, 58), (128, 236, 60), 'body'),
    **feet(30, 212),
}


def build():
    m = RigModel('ca_cone')
    r = lambda y: 14 + (y - 40) * 0.29
    m.part('body')
    # His foot: the square rubber plate, chamfered, and the ring of lower teeth on it.
    m.box((128, 206, 0), (138, 16, 124), CONE_DK, 6)
    m.box((128, 196, 0), (122, 8, 110), CONE, 3)
    m.lathe(128, [(186, 0), (186, 48), (196, 56), (196, 0)], MAW, 16)
    m.ball((128, 187, 22), (26, 6, 26), TONGUE, 8, 4)
    fangs(m, 128, 193, 53, 82, 7, -17, 6)
    m.part('top')
    m.lathe(128, [(40, 0), (40, 12), (48, 15), (74, r(74))], CONE, 16)
    m.lathe(128, [(74, r(74)), (74.5, r(74) + 1.6), (99, r(99) + 1.6), (99.5, r(99))], BAND, 16)
    m.lathe(128, [(99, r(99)), (146, r(146))], CONE, 16)
    m.lathe(128, [(146, r(146)), (146.5, r(146) + 1.6), (164, r(164) + 1.6), (164.5, r(164))], BAND, 16)
    m.lathe(128, [(164, r(164)), (180, r(180)), (184, r(180) - 6), (178, 0)], CONE, 16)
    fangs(m, 128, 180, 53, 82, 7, 17, 6)
    eyes(m, 128, 122, 32, 17, 15.5)
    # A scuff and a sticking plaster from his last bump.
    m.box((156, 154, 39), (26, 9, 3), '#f3c9a0', 1, (0, 34, -22))
    m.box((156, 154, 41), (8, 7, 3), '#e0aa80', 0, (0, 34, -22))
    m.part('tail')
    # A flashing amber lamp on his head.
    m.lathe(128, [(30, 10), (42, 13), (43, 0)], '#3a3f58', 9)
    m.ball((128, 24, 0), (13, 16, 13), '#ffd23f~wet', 9, 6)
    m.tube([(118, 27, 10, 2), (128, 8, 14, 2), (138, 27, 10, 2)], '#3a3f58', 4)
    m.part('tie')
    bow(m, 128, 207, 62, 0.8)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        limb(m, [(128 + s * 42, 146, 8, 8), (128 + s * 62, 160, 14, 7), (128 + s * 74, 170, 20, 7)], CONE_DK)
        mitt(m, 128 + s * 79, 174, 23, 12, '#fdf3dc', s)
    legs(m, 30, 210, 0, '#3a3f58', '#4b5170~rubber', 11, 1.08)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', snap=22, up=6, lean=7, stride=46, tail=14, throw=(
        dict(body=(-10, 0, 0, 0, 0, -2), top=(-46, 0, 0), arm_l=(0, 80, 0), arm_r=(0, -80, 0)),
        dict(body=(20, 0, 0, 0, -4, 3), top=(10, 0, 0), arm_l=(50, 20, 0), arm_r=(50, -20, 0)))))
