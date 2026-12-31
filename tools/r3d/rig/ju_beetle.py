"""Major Midas, the carrier: a rhino beetle in a midnight shell, upright on his back legs, shoving a ball of temple gold. Run: blender -b --python ju_beetle.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jungle_plan import *  # noqa: E402,F403

SHELL, SHELL_LT, UNDER, HORN, HORN_DK = '#2b3f9e~rubber', '#5a7af0~rubber', '#f2b46a', '#ff7a2e~rubber', '#c94f16~rubber'
NUG, NUG_DK, NUG_LT = '#ffc933~gold', '#d9951f~gold', '#ffe27a~gold'
BONES = {
    'body': ((150, 206, -10), (150, 130, -10), None),
    'top': ((144, 134, 4), (140, 80, 14), 'body'),
    'tie': ((146, 146, 22), (146, 180, 28), 'body'),
    'ball': ((76, 194, 26), (76, 150, 26), 'body'),
    'arm_l': ((124, 156, 14), (92, 160, 34), 'body'),
    'arm_r': ((172, 158, 10), (206, 176, 26), 'body'),
    'leg_l': ((134, 206, -6), (128, 238, 4), 'body'),
    'leg_r': ((166, 206, -6), (174, 238, 4), 'body'),
    'tail': ((160, 140, -34), (184, 90, -60), 'body'),
}


def build():
    m = RigModel('ju_beetle')
    m.part('body')
    m.ball((150, 176, -14), (45, 46, 38), SHELL, 12, 7)
    m.ball((149, 182, 4), (35, 37, 28), UNDER, 10, 5)
    for k in range(3):
        m.tube([(121 + k * 2, 180 + k * 12, 24 - k * 3, 1.8), (149, 184 + k * 12, 33 - k * 3, 1.8), (177 - k * 2, 180 + k * 12, 24 - k * 3, 1.8)], '#c98540', 4)
    m.part('tail')
    # Wing cases sprung open behind him, pale wings between.
    for s in (-1, 1):
        m.tube([(154 + s * 8, 140, -40, 9), (160 + s * 32, 138, -56, 22), (164 + s * 46, 166, -60, 24), (162 + s * 40, 196, -56, 9)], lambda i, j: SHELL_LT if j in (1, 2) else SHELL, 8, 0.42)
        leaf(m, (152 + s * 5, 142, -44), (158 + s * 62, 104, -66), 30, '#d8f0ff', (0, 0, 1), 0.65, 0.08)
    m.part('tie')
    garland(m, 147, 144, -2, 33, 0.95, 5, 0.5, 16, 5)
    m.part('top')
    m.egg((143, 104, 8), (43, 36, 37), SHELL, 12, 7)
    # The horn: up from the snout and forked, and a small one behind it.
    m.tube(spline([(142, 98, 38, 13), (138, 74, 58, 11), (130, 46, 62, 9), (126, 28, 56, 8)], 6), lambda i, j: HORN if i % 2 else HORN_DK, 8)
    for s in (-1, 1):
        m.tube([(126, 30, 56, 7), (126 + s * 15, 14, 52, 5), (126 + s * 17, 2, 52, 1.6)], HORN, 6)
        m.tube([(143 + s * 24, 78, 14, 3), (143 + s * 42, 52, 18, 2.4), (143 + s * 56, 50, 22, 2)], INK, 4)
        m.ball((143 + s * 58, 50, 22), (6, 6, 6), HORN, 6, 3)
    m.tube([(146, 72, 4, 10), (148, 56, 6, 5), (149, 48, 8, 1.5)], HORN_DK, 6)
    eyes(m, 142, 102, 38, 21, 15, look=(-2, 3), tilt=24, white='#fff6c8')
    mouth(m, 142, 124, 38, 15, 7)
    for s in (-1, 1):
        fang(m, 142 + s * 9, 120, 44, 7, 11)
    m.part('ball')
    b = Egg((72, 194, 28), (46, 45, 44))
    m.ball((72, 194, 28), (46, 45, 44), NUG, 11, 7)
    for k, (dx, dy, dz) in enumerate(((-28, -22, 24), (14, -34, 20), (24, 6, 34), (-10, 18, 38), (-36, 10, 20), (6, -8, 42), (30, -20, -20), (-20, 30, -18), (0, -38, -14))):
        m.box((72 + dx, 194 + dy, 28 + dz), (22, 20, 20), (NUG_LT, NUG_DK, NUG)[k % 3], 0, (20 * k, 35 * k, 27 * k))
    for (x, y, z, c) in ((58, 176, 68, '#ff4f6a'), (92, 184, 64, '#4fd0ff'), (74, 214, 66, '#8dea5a')):
        m.ball((x, y, z), (6.5, 6.5, 5), c, 6, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        if s < 0:
            limb(m, [(122, 156, 14, 7), (110, 142, 30, 6.4), (92, 150, 42, 5.6)], SHELL_LT, 6)
            limb(m, [(120, 172, 16, 6), (112, 164, 40, 5.4), (100, 176, 58, 5)], SHELL_LT, 6)
        else:
            limb(m, [(176, 158, 10, 7), (198, 156, 20, 6.4), (208, 174, 30, 5.6)], SHELL_LT, 6)
            m.ball((209, 179, 32), (8, 8, 8), HORN, 6, 4)
            limb(m, [(178, 178, 10, 6), (200, 186, 18, 5.4), (202, 204, 28, 5)], SHELL_LT, 6)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(150 + s * 18, 204, -6, 10), (150 + s * 28, 220, 0, 8), (150 + s * 24, 232, 4, 7)], SHELL_LT, 6)
        m.ball((150 + s * 25, 237, 11), (12, 7, 17), HORN, 8, 4)
    return m


def shove(p, busy):
    k = (0, 1, 0.4)[busy]
    turn = 360 * p if busy == 1 else bend(p, 7)
    return dict(ball=(turn, 0, 0), arm_l=(bend(2 * p, 14 * k), 0, 0), tail=(bend(4 * p, 5 + 6 * k), 0, bend(2 * p, 4)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=9, stride=50, arms=10, tail=5, own=shove, over_the_top=0.7))
