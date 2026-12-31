"""Sir Squeak, the carrier: a mouse in borrowed armour at full tilt, lance down, a sack of the king's gold on its back. Run: blender -b --python cs_mouse.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from castle_plan import *  # noqa: E402,F403

FUR, FUR_DK, FUR_LT, PINK = '#c9a184~fur', '#96705c~fur', '#f3dcc2~fur', '#ff9fb0'
BONES = {
    'body': ((128, 200, 0), (128, 160, 0), None),
    'top': ((128, 132, 8), (128, 80, 14), 'body'),
    'arm_l': ((94, 156, 8), (66, 174, 30), 'body'),
    'arm_r': ((162, 156, 8), (192, 172, 30), 'body'),
    'leg_l': ((110, 204, 0), (106, 234, 6), 'body'),
    'leg_r': ((146, 204, 0), (150, 234, 6), 'body'),
    'tail': ((128, 206, -24), (128, 180, -80), 'body'),
}


def build():
    m = BossModel('cs_mouse')
    m.part('body')
    m.lathe(128, [(134, 0), (135, 22), (142, 36), (162, 42), (180, 38), (184, 40), (204, 42), (212, 34), (214, 0)], lambda i, j: BRASS if i == 4 else (STEEL_LT if j in (0, 1) else STEEL), 12, 0, 0.88)
    tabard(m, 128, 140, 2, 30, 46, 0.95, 24)
    # The sack: patched, spilling.
    m.egg((128, 158, -46), (34, 38, 30), '#c08a4e~leather', 8, 5)
    m.tube([(128, 126, -44, 14), (128, 116, -42, 18)], '#a87238~leather', 7)
    for x, y, z in ((114, 112, -40), (136, 108, -46), (128, 114, -30)):
        m.tube([(x, y, z - 2, 11), (x + 1, y, z + 2, 11)], BRASS, 8)
    m.part('top')
    head = m.egg((128, 96, 12), (44, 40, 38), FUR, 10, 6)
    m.tube(spline([(128, 104, 40, 24), (128, 108, 58, 16), (128, 108, 74, 7)], 4), FUR_LT, 8)
    m.ball((128, 103, 79), (8, 7, 6), PINK, 6, 3)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(48), 62, -4), (29, 30, 8), FUR, 9, 4)
        m.ball((X(48), 63, 2), (20, 21, 6), PINK, 8, 3)
        for k in (-1, 1):
            m.tube([(X(12), 109 + k * 2, 66, 1.4), (X(46), 106 + k * 9, 62, 0.9)], INK, 3)
        fang(m, X(5), 118, 62, 9, 13, WHITE)
    eyes(m, 128, 82, 44, 19, 16, tilt=26)
    # A soup bowl of a helmet with a nose guard and one feather.
    m.lathe(128, [(38, 0), (41, 18), (52, 34), (66, 41), (70, 47), (74, 45), (75, 0)], lambda i, j: BRASS if i in (4, 5) else (STEEL_LT if j in (10, 11, 0) else STEEL), 12, 8, 0.95)
    m.box((128, 80, 52), (7, 26, 7), BRASS, 2)
    m.tube(spline([(128, 42, 4, 5), (134, 18, -6, 12), (152, 6, -24, 9), (170, 14, -36, 2)], 4), CRIM, 5, 0.6)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.ball((X(38), 152, 6), (14, 13, 14), STEEL_LT, 7, 3)
        arm(m, (X(38), 156, 8), (X(56), 172, 18), (X(62), 172, 36), 8, FUR, FUR_LT, 1.4)
        m.part(f'leg_{n}')
        leg(m, s, X(18), X(22), 206, 240, STEEL_DK, 9, 1.0)
    m.part('arm_l')  # a pot lid for a shield
    m.turned((62, 172, 44), (-0.16, 0, 1), [(0, 0), (0, 34), (4, 34), (9, 24), (11, 8), (12, 0)], lambda i, j: BRASS if i in (1, 2, 4) else (CRIM if j % 5 < 2 else TRIM), 10)
    m.part('arm_r')  # the lance, striped, a cork on its point
    m.tube([(196, 186, -34, 6), (191, 170, 40, 7), (190, 166, 52, 7)], CRIM_DK, 6)
    m.tube([(190, 167, 46, 17), (189, 163, 58, 12), (187, 150, 90, 8), (184, 136, 122, 5)], lambda i, j: (BRASS, '#fff3dc', CRIM)[min(i, 2)], 8)
    m.ball((183, 133, 128), (9, 9, 9), '#d9a066~wood', 6, 3)
    m.part('tail')
    m.tube(spline([(128, 206, -24, 6), (136, 210, -56, 5), (128, 190, -80, 4), (118, 166, -84, 2)], 5), PINK, 5)
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=9, stride=46, arms=8, tail=18, over_the_top=0.9, throw=(
        dict(body=(-12, 0, 16), arm_r=(-14, 0, 10), arm_l=(0, 26, 0), top=(-8, 0, 0)),
        dict(body=(26, 0, -14, 0, -7, 0), arm_r=(16, 0, 0), arm_l=(10, 0, 0), top=(-12, 0, 0)))))
