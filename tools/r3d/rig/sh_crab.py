"""Nipper Skipper, the thief: a crab with a hook for one claw and somebody else's gold piece in the other. Run: blender -b --python sh_crab.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ship_plan import *  # noqa: E402,F403

CRAB, CRAB_DK, CRAB_LT, BELLY = '#ff7f2a~wet', '#cf4a1c~wet', '#ffab5a~wet', '#ffe0a8~wet'
BONES = {
    'body': ((128, 200, 0), (128, 150, 0), None),
    'top': ((128, 140, 20), (128, 90, 30), 'body'),
    'leg_l': ((82, 186, 6), (40, 236, 10), 'body'),
    'leg_r': ((174, 186, 6), (216, 236, 10), 'body'),
    'arm_l': ((78, 160, 26), (40, 110, 40), 'body'),
    'nip': ((38, 104, 40), (40, 60, 44), 'arm_l'),
    'arm_r': ((178, 160, 26), (220, 120, 40), 'body'),
}


def build():
    m = BossModel('sh_crab')
    m.part('body')
    on = m.egg((128, 168, 8), (66, 42, 40), CRAB, 16, 9)
    m.ball((128, 184, 14), (54, 28, 36), BELLY, 12, 5)
    for x, y in ((92, 142), (164, 142), (76, 158), (180, 158)):
        m.ball(on.front(x, y, 0), (6, 4.6, 3), CRAB_LT, 6, 3)
    grin(m, on, 128, 170, 36, 20, 5, 1.6, 0.12)
    m.part('top')
    for s in (-1, 1):
        m.tube([(128 + s * 18, 138, 26, 8), (128 + s * 25, 104, 32, 7)], CRAB, 7)
        eye(m, 128 + s * 26, 88, 34, 22, s, tilt=26)
    bandana(m, 128, 128, 12, 42, 27, 8, 34, 1)
    for s, nme in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'leg_{nme}')
        for k, z in enumerate((30, 6, -18)):
            m.tube([(X(44), 184, z, 9), (X(76 + k * 6), 178 - k * 3, z, 8.4), (X(90 + k * 9), 212, z + 4, 6.6), (X(90 + k * 11), 242, z + 6, 2)], lambda i, j: CRAB_DK if i % 2 else CRAB, 5)
    m.part('arm_l')  # the claw with the loot
    m.tube([(76, 164, 26, 10), (44, 158, 36, 10), (36, 124, 42, 13)], CRAB, 7)
    m.ball((38, 104, 42), (21, 22, 15), CRAB_LT, 9, 5)
    m.tube([(26, 94, 42, 11), (10, 70, 44, 9), (20, 46, 46, 2)], CRAB, 6)
    m.part('nip')
    m.tube([(50, 92, 42, 11), (68, 70, 44, 9), (58, 44, 46, 2)], CRAB_DK, 6)
    m.part('arm_l')
    coin(m, 38, 54, 48, 28)
    m.part('arm_r')  # the hook
    m.tube([(180, 164, 26, 10), (212, 160, 36, 10), (220, 134, 42, 11)], CRAB, 7)
    m.lathe(220, [(106, 0), (106, 13), (128, 17), (132, 0)], lambda i, j: GOLD_ if i == 1 else GOLD_DK, 9, 42)
    m.tube(spline([(220, 110, 42, 5.4), (220, 92, 43, 5.4), (232, 72, 44, 5.4), (222, 52, 45, 5), (202, 56, 45, 4.4), (198, 72, 45, 1.6)], 4), '#cfd7e6~wet', 6)
    return m


def snip(p, busy):
    return dict(nip=(0, 6 + bend((2 if busy else 1) * p, 9), 0), arm_r=(0, bend(p, 7, .3), 0), arm_l=(0, bend(p, 6), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=2, stride=24, arms=8, own=snip, over_the_top=0.8, throw=(
        dict(body=(-14, 0, -16), arm_r=(-20, -50, 0), arm_l=(0, 30, 0), nip=(0, 24, 0)),
        dict(body=(22, 0, 18, 0, -4, 0), arm_r=(60, 20, 0), arm_l=(20, -10, 0)))))
