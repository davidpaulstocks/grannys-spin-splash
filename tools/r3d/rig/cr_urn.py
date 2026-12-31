"""Old Scalder: the pavilion's tea urn, its tap for a nose, its lid rattling, and it spits hot tea. 9 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_cricket import *  # noqa: E402,F403

TIN, TIN_DK, TIN_LT, BRASS, KNOB, TEA = '#c8d0de', '#8d98b0', '#eef2f8', '#e2ab49~gold', '#3a3346', '#b5652c~wet'
BONES = {
    'body': ((128, 210, 0), (128, 150, 0), None),
    'lid': ((128, 52, -30), (128, 20, 0), 'body'),
    'tap': ((128, 124, 52), (128, 128, 92), 'body'),
    'lever': ((128, 114, 72), (128, 96, 72), 'tap'),
    'arm_l': ((62, 116, 0), (28, 130, 14), 'body'),
    'arm_r': ((194, 116, 0), (228, 130, 14), 'body'),
    'cup': ((228, 156, 22), (228, 130, 22), 'arm_r'),
    'leg_l': ((102, 214, 0), (96, 246, 12), 'body'),
    'leg_r': ((154, 214, 0), (160, 246, 12), 'body'),
}


def build():
    m = BossModel('cr_urn')
    m.part('body')
    on = Face(m.lathe(128, [(56, 0), (57, 50), (62, 57), (76, 60), (100, 61), (196, 61), (204, 64), (214, 62), (218, 0)],
                      lambda i, j: TIN_DK if j in (4, 5, 6) or i >= 6 else (TIN_LT if j in (14, 15) else TIN), 18, 0, 0.96))
    for y in (68, 188):
        m.lathe(128, [(y - 5, 60), (y - 3, 64), (y + 3, 64), (y + 5, 60)], BRASS, 18, 0, 0.96)
    # The club's pennants round his middle.
    for k in range(7):
        a = math.radians(-66 + k * 22)
        x, z = 128 + math.sin(a) * 63, math.cos(a) * 61
        dx, dz = math.cos(a) * 10, -math.sin(a) * 10
        m.raw([(x - dx, 193, z - dz), (x + dx, 193, z + dz), (x * 1.0, 211, z), (x - math.sin(a) * 4, 198, z - math.cos(a) * 4)], [(0, 1, 2), (0, 3, 1), (1, 3, 2), (2, 3, 0)], CLUB if k % 2 else PINK)
    cross_eyes(m, on, 94, 28, 17, tilt=22)
    grin(m, on, 128, 163, 38, 15, 6, 1.6, -0.1)
    m.part('lid')
    m.lathe(128, [(28, 0), (30, 20), (36, 38), (46, 52), (54, 56), (57, 54), (58, 0)], lambda i, j: TIN_LT if i < 2 else TIN, 16, 0, 0.96)
    m.ball((128, 20, 0), (11, 11, 11), KNOB, 9, 6)
    m.part('tap')
    m.tube([(128, 124, 50, 11), (128, 122, 72, 10), (128, 125, 86, 10), (128, 134, 91, 8.5)], BRASS, 9)
    m.tube([(128, 134, 91, 10.5), (128, 139, 91, 10.5)], BRASS, 9)
    m.ball((128, 141, 91), (7, 2, 7), TEA, 7, 3)
    m.part('lever')
    m.tube([(128, 116, 72, 4), (128, 106, 72, 4)], BRASS, 6)
    m.tube([(117, 105, 72, 5.5), (139, 105, 72, 5.5)], KNOB, 7)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        X = lambda d: 128 + s * d
        m.part(n)
        m.ball((X(62), 114, 0), (9, 12, 12), BRASS, 7, 4)
        m.tube([(X(64), 116, 0, 7), (X(88), 118, 8, 7), (X(100), 140, 18, 7)], TIN_DK, 7)
        m.ball((X(101), 149, 21), (12, 11.5, 12), PAD, 8, 5)
    m.part('cup')
    m.lathe(229, [(116, 0), (117, 19), (120, 20), (134, 16), (142, 9), (144, 0)], lambda i, j: CLUB if i == 2 and j % 2 else PAD, 12, 30)
    m.lathe(229, [(114.5, 0), (115, 16), (118, 16), (118.5, 0)], TEA, 10, 30)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.tube([(128 + s * 27, 210, 0, 12), (128 + s * 32, 232, 6, 9)], BRASS, 7)
        m.ball((128 + s * 33, 240, 12), (16, 10, 20), KNOB, 8, 4)
    return m


def clips():
    def boil(clip, p):
        k = {'idle': 1, 'walk': 1.4, 'run': 2.2, 'dizzy': 1.6}[clip]
        return dict(lid=(-abs(sw(2 * p, 7 * k)), sw(3 * p, 3 * k), 0, 0, 0, abs(sw(2 * p, 1.6 * k))), tap=(sw(p, 5 * k), 0, sw(p, 5 * k, .2)), lever=(0, 0, sw(p, 30 * k)), cup=(sw(p, 8 * k), sw(p, 8 * k, .2), 0))
    kin = {'lid': (0, 0, 0, 0), 'tap': (0, 0, 0, 0)}
    c = walkers(kin, lean=5, stride=34, rise=3, swing=20, arms=8, roll=8, head=False, extra=boil, strike=once(18, [
        (0, {}),
        (5, dict(body=(-14, 0, 0, 0, 2, -2), lid=(-24, 0, 0, 0, 0, 4), tap=(-22, 0, 0), lever=(0, 0, 80), arm_l=(0, 60, 0), arm_r=(0, -30, 0))),
        (8, dict(body=(-18, 0, 0, 0, 3, 1), lid=(-34, 0, 0, 0, 0, 7), tap=(-30, 0, 0), lever=(0, 0, 90), arm_l=(0, 80, 0), arm_r=(0, -40, 0))),
        (10, dict(body=(22, 0, 0, 0, -5, 0), lid=(4, 0, 0), tap=(14, 0, 0), lever=(0, 0, 90), arm_l=(20, 40, 0), arm_r=(20, -20, 0))),
        (18, {}),
    ]))
    for clip, at in (('hit', ((2, -44, 9), (5, 0, 2))), ('defeat', ((3, -60, 16), (8, -20, 24), (15, 40, 14), (24, -20, 1)))):
        for f, a, up in at:  # his lid blows
            c[clip][1][f]['lid'] = ((a, a * 0.5, 0), (0, 0, up))
            c[clip][1][f]['tap'] = ((a * 0.4, 0, 0), (0, 0, 0))
            c[clip][1][f]['cup'] = ((a, a * 2, 0), (up * 0.6, 0, up * 0.8))
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
