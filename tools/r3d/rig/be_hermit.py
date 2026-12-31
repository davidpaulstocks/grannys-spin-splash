"""Shell Shock, the bruiser: a hermit crab under a great pink whelk, one claw much too big. Run: blender -b --python be_hermit.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beach_plan import *  # noqa: E402,F403

SHELL, SHELL_DK, SHELL_LT = '#ff8fb4~wet', '#d85c8a~wet', '#ffc4d4~wet'
CRAB, CRAB_DK, CRAB_LT = '#f2572f~wet', '#b93a22~wet', '#ff8a5a~wet'
BONES = {
    'body': ((128, 214, 0), (128, 150, 0), None),
    'top': ((128, 170, 30), (128, 110, 50), 'body'),
    'leg_l': ((92, 200, 20), (58, 234, 34), 'body'),
    'leg_r': ((164, 200, 20), (198, 234, 34), 'body'),
    'arm_l': ((92, 188, 40), (52, 176, 66), 'body'),
    'arm_r': ((164, 186, 40), (206, 150, 62), 'body'),
    'nip': ((214, 128, 66), (226, 84, 70), 'arm_r'),
}


def build():
    m = BossModel('be_hermit')
    m.part('body')
    # The whelk: fat coils climbing back and to one side.
    pts, n = [], 22
    for k in range(n):
        t = k / (n - 1)
        a = 0.3 + t * TAU * 2.7
        r = 38 * (1 - t) ** 1.0
        pts.append((132 + 26 * t + math.sin(a) * r, 150 - 118 * t ** 0.92, -26 - 10 * t + math.cos(a) * r, 40 * (1 - t) ** 0.8 + 3))
    m.tube(pts, lambda i, j: SHELL_LT if j in (0, 1) else (SHELL_DK if j in (4,) else SHELL), 8)
    m.tube([(128 + math.sin(a) * 56, 156 - math.cos(a) * 44, 16 + 4 * math.sin(2 * a), 9) for a in (TAU * j / 12 for j in range(12))], SHELL_LT, 6, 1.0, True)
    m.ball((128, 160, 10), (52, 40, 12), GUM, 10, 4)
    m.part('top')
    on = m.egg((128, 176, 32), (40, 28, 30), CRAB, 12, 7)
    grin(m, on, 128, 184, 24, 14, 4, 1.4, 0.1)
    for s in (-1, 1):  # eyes on stalks
        m.tube([(128 + s * 13, 158, 42, 6), (128 + s * 20, 134, 52, 5.4)], CRAB, 6)
        eye(m, 128 + s * 21, 116, 56, 17, s, tilt=26)
        m.tube([(128 + s * 8, 156, 56, 2), (128 + s * 14, 138, 82, 1.6), (128 + s * 32, 134, 96, 1)], CRAB_DK, 3)
    m.part('body')
    towel(m, 128, 204, 24, 34, 0.7, 7, 24, -1)
    for s, nme in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'leg_{nme}')
        for k, z in enumerate((34, 10, -14)):
            m.tube([(X(30), 200, z * .7, 8), (X(62 + k * 6), 194 - k * 2, z, 7.4), (X(76 + k * 9), 218, z + 4, 6), (X(80 + k * 10), 240, z + 6, 1.6)], lambda i, j: CRAB_DK if i % 2 else CRAB, 4)
    m.part('arm_l')  # the small claw
    m.tube([(96, 190, 40, 8), (68, 200, 56, 8), (56, 182, 66, 9)], CRAB, 6)
    m.ball((54, 170, 68), (14, 15, 11), CRAB_LT, 7, 4)
    for d in (-1, 1):
        m.tube([(54 + d * 6, 162, 68, 7), (54 + d * 12, 146, 70, 5), (54 + d * 4, 134, 72, 1.5)], CRAB, 5)
    m.part('arm_r')  # the great one
    m.tube([(160, 190, 40, 11), (196, 196, 54, 11), (212, 168, 62, 13)], CRAB, 7)
    m.ball((214, 136, 64), (32, 33, 21), CRAB_LT, 10, 6)
    m.tube([(198, 116, 66, 15), (188, 92, 68, 12), (200, 66, 70, 2)], CRAB, 7)
    for k in range(3):
        m.ball((198 + k * 1.6, 106 - k * 13, 74), (5, 5, 5), CREAM, 5, 3)
    m.part('nip')
    m.tube([(224, 122, 66, 15), (240, 94, 68, 12), (224, 64, 70, 2)], CRAB_DK, 7)
    for k in range(3):
        m.ball((226 + (k == 1) * 2, 106 - k * 13, 74), (5, 5, 5), CREAM, 5, 3)
    return m


def snip(p, busy):
    return dict(nip=(0, -8 + bend((2 if busy else 1) * p, 14), 0), arm_r=(0, bend(p, 5), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=3, lean=3, stride=20, arms=10, own=snip, over_the_top=0.7, throw=(
        dict(body=(-12, 0, 18), arm_r=(-30, -40, 0), nip=(0, 34, 0), arm_l=(0, 30, 0)),
        dict(body=(20, 0, -20, 0, -3, 0), arm_r=(56, 24, 0), nip=(0, -14, 0), arm_l=(20, 0, 0)))))
