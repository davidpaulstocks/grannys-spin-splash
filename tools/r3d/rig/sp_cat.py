"""Major Tomcat, the carrier: a ginger cat in a goldfish bowl of a helmet, two tanks of loot on his back. Run: blender -b --python sp_cat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403

FUR, FUR_DK, FUR_LT, PINK = '#ff9a3c~fur', '#d96a1e~fur', '#ffe3bd~fur', '#ff8fb0'
BONES = {
    'body': ((128, 206, 0), (128, 160, 0), None),
    'top': ((128, 134, 6), (128, 80, 10), 'body'),
    'arm_l': ((92, 158, 8), (60, 178, 28), 'body'),
    'arm_r': ((164, 158, 8), (196, 178, 28), 'body'),
    'leg_l': ((108, 206, 0), (104, 234, 6), 'body'),
    'leg_r': ((148, 206, 0), (152, 234, 6), 'body'),
    'tail': ((150, 200, -26), (190, 190, -50), 'body'),
    'tip': ((192, 188, -50), (214, 140, -44), 'tail'),
    'flame': ((128, 214, -40), (128, 246, -44), 'body'),
}


def build():
    m = BossModel('sp_cat')
    m.part('body')
    m.lathe(128, [(136, 0), (137, 24), (146, 38), (168, 44), (188, 42), (206, 42), (215, 0)], lambda i, j: TRIM if i == 4 else (SUIT_DK if j in (5, 6, 7) else SUIT), 12, 0, 0.86)
    band(m, 128, 141, 0, 34, 0.95, 1.0)
    for s in (-1, 1):  # the tanks, brim full
        m.lathe(128 + s * 21, [(128, 0), (131, 11), (140, 19), (196, 19), (206, 12), (208, 0)], lambda i, j: BRASS if i == 1 else '#e2557f~wet', 7, -44)
        for d in range(2):
            m.ball((128 + s * 21 + (d * 2 - 1) * 8, 126 - d * 4, -42), (10, 6, 10), BRASS, 6, 2)
    m.part('flame')
    for s in (-1, 1):
        m.tube([(128 + s * 21, 204, -44, 11), (128 + s * 21, 222, -46, 12), (128 + s * 21, 250, -48, 2)], '#ffd23c', 4)
        m.tube([(128 + s * 21, 214, -36, 6), (128 + s * 21, 236, -38, 2)], '#ff6a3c', 3)
    m.part('top')
    head = m.egg((128, 88, 8), (46, 40, 38), FUR, 11, 6)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.tube([(X(30), 66, 6, 15), (X(44), 30, 4, 3)], FUR, 5, 0.6)
        m.tube([(X(31), 62, 14, 8), (X(42), 38, 9, 2)], PINK, 4, 0.5)
        m.ball((X(12), 103, 42), (14, 11, 11), FUR_LT, 8, 4)
        for k in (0, 1):
            m.tube([(X(16), 101 + k * 4, 50, 1.6), (X(54), 95 + k * 9, 44, 1)], WHITE, 3)
            m.tube([(X(41 - k * 3), 76 + k * 10, 24 + k * 3, 3.6), (X(28), 80 + k * 9, 33, 2)], FUR_DK, 4, 0.6)
        fang(m, X(9), 110, 48, 8, 11, WHITE)
    m.tube([(128, 49, 17, 6), (128, 66, 36, 2.4)], FUR_DK, 4, 0.7)
    m.ball((128, 95, 52), (6, 5, 5), PINK, 6, 3)
    eyes(m, 128, 82, 38, 21, 17, tilt=26, white='#d8ff8a')
    # The bowl: a brass ring under his chin and a thick rim of glass behind and above him (a whole dome would hide his face).
    m.tube([(128 + math.sin(a) * 50, 126, 6 + math.cos(a) * 44, 7) for a in (TAU * j / 10 for j in range(10))], BRASS, 5, 1.0, True)
    m.tube([(128 + math.sin(a) * 66, 82 - math.cos(a) * 62, 0, 5.4) for a in (TAU * (j - 5) / 13 for j in range(11))], '#c9f3ff~wet', 4)
    m.tube([(128 - 60, 60, 12, 3), (128 - 50, 40, 16, 5), (128 - 34, 27, 16, 3)], WHITE, 5)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        limb2(m, (X(36), 158, 6), (X(60), 174, 18), (X(66), 168, 40), 11, SUIT, SUIT_DK, 1.35)
        m.tube([(X(62), 172, 26, 13), (X(64), 170, 32, 13)], TRIM, 5)
        m.part(f'leg_{n}')
        m.tube([(X(20), 204, 0, 14), (X(22), 226, 4, 13)], SUIT, 5)
        moonboot(m, X(23), 243, 4, s, 0.92)
    m.part('tail')
    m.tube(spline([(142, 200, -30, 9), (172, 204, -48, 9), (194, 188, -52, 9)], 3), lambda i, j: FUR if i % 2 else FUR_DK, 5)
    m.part('tip')
    m.tube(spline([(194, 188, -52, 9), (212, 164, -48, 9), (212, 138, -44, 8), (200, 122, -42, 3)], 4), lambda i, j: FUR_LT if i > 2 else (FUR_DK if i % 2 else FUR), 5)
    return m


def jet(p, busy):
    k = (0.6, 1.4, 1.0)[busy]
    f = 1 + 0.25 * k * math.sin(p * 6 * math.pi)
    return dict(flame=(24 + bend(3 * p, 6), 0, bend(2 * p, 6), 0, 0, 1.5 * f), tip=(bend(p, 14 * k), 0, bend(p, 18 * k, .2)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=7, lean=10, stride=44, arms=34, tail=14, own=jet, over_the_top=0.9))
