"""Ticket Tout: a long thin weasel in a big coat and a flat cap, a fan of tickets in one hand, creeping on tiptoe. 9 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403

COAT, COAT_DK, LINING = '#5b6bb0', '#414e88', '#ffc93c'
FUR, FUR_DK, BIB, CAP, CAP_DK = '#a8714a~fur', '#7d4f32~fur', '#f6e6cd~fur', '#7a8a5c', '#5a6a42'
BONES = {
    'body': ((128, 206, 0), (128, 130, 0), None),
    'head': ((128, 106, 4), (128, 50, 26), 'body'),
    'cap': ((128, 48, 0), (128, 18, 6), 'head'),
    'arm_l': ((98, 128, 6), (62, 168, 26), 'body'),
    'arm_r': ((158, 128, 6), (198, 122, 30), 'body'),
    'leg_l': ((112, 208, 0), (106, 246, 12), 'body'),
    'leg_r': ((144, 208, 0), (150, 246, 12), 'body'),
    'coat': ((128, 176, -14), (128, 226, -26), 'body'),
    'tail': ((128, 204, -26), (188, 226, -54), 'body'),
}


def build():
    m = BossModel('st_tout')
    m.part('body')
    # A long body in a long coat, open down the front on a yellow lining.
    m.lathe(128, [(104, 0), (106, 22), (122, 34), (150, 37), (184, 42), (206, 46), (208, 0)], COAT, 12, 0, 0.8)
    m.tube([(128, 112, 20, 13), (128, 150, 25, 15), (128, 196, 27, 17)], BIB, 7, 0.55)
    for s in (-1, 1):
        m.tube([(128 + s * 8, 110, 25, 6), (128 + s * 21, 146, 30, 9), (128 + s * 24, 204, 32, 8)], LINING, 6, 0.4)
        for y in (150, 172):  # the watches he sells on the side
            m.ball((128 + s * 30, y, 32), (6.5, 6.5, 3), GOLD, 7, 3)
    neck(m, 110, 24, 8, knot=False)
    m.part('coat')
    m.tube([(128, 176, -24, 32), (128, 200, -30, 37), (128, 216, -35, 37)], COAT_DK, 9, 0.2)
    m.part('head')
    on = m.egg((128, 76, 12), (33, 34, 32), FUR, 12, 7)
    m.tube([(128, 84, 34, 18), (128, 88, 58, 12.5), (128, 88, 72, 7)], FUR, 9, 0.85)
    m.tube([(128, 95, 36, 15), (128, 98, 58, 9.5), (128, 96, 68, 5)], BIB, 8, 0.75)
    m.ball((128, 82, 77), (8, 6.6, 6), '#ef6f86', 7, 4)
    m.tube([(108, 98, 46, 1.8), (118, 105, 58, 2.2), (130, 107, 62, 2.4), (144, 102, 56, 2.2), (151, 92, 46, 1.6)], MOUTH, 4)
    m.box((136, 107, 63), (8, 9, 3), GOLD, 0.5)  # a gold tooth
    for s in (-1, 1):
        for k in (-1, 1):
            m.tube([(128 + s * 9, 91 + k * 2, 68, 1.5), (128 + s * 36, 90 + k * 8, 62, 0.8)], '#3b2a2a', 3)
        m.ball((128 + s * 31, 62, 2), (11, 12, 6), FUR_DK, 7, 4)
    cross_eyes(m, on, 70, 15, 9.5, lid=FUR_DK, brow='#3f2a22', tilt=20)
    m.part('cap')
    m.ball((128, 44, 6), (43, 15, 41), CAP, 12, 6)
    m.ball((128, 33, 4), (7, 4, 7), CAP_DK, 6, 3)
    m.tube([(128, 52, 40, 30), (128, 56, 56, 25)], CAP_DK, 9, 0.2)
    m.part('arm_l')
    m.tube([(100, 130, 8, 13), (78, 150, 18, 13), (66, 164, 24, 14)], COAT_DK, 7)
    m.ball((60, 173, 27), (11, 11, 10), FUR, 7, 5)
    m.tube([(58, 178, 30, 4), (50, 192, 36, 3.6)], FUR, 4)
    m.part('arm_r')
    m.tube([(156, 130, 8, 13), (182, 138, 20, 13), (196, 128, 28, 14)], COAT_DK, 7)
    m.ball((202, 119, 32), (11, 11, 10), FUR, 7, 5)
    for i, col in enumerate((PINK, CREAM, LINING, SKY, CREAM)):  # the fan of tickets
        a = math.radians(-52 + i * 24)
        x, y = 202 + math.sin(a) * 33, 114 - math.cos(a) * 33
        m.box((x, y, 33 - i * 2.6), (19, 46, 2.6), col, 0, (0, 0, math.degrees(a)))
        m.box((x + math.sin(a) * 9, y - math.cos(a) * 9, 35 - i * 2.6), (10, 3.4, 1.6), INK, 0, (0, 0, math.degrees(a)))
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        x = 128 + s * 17
        m.tube([(x, 202, 0, 10), (x + s * 3, 232, 8, 9)], '#3b3550', 6)
        m.ball((x + s * 4, 241, 18), (11, 8, 22), '#8a3f3a~leather', 8, 4)
    m.part('tail')
    m.tube(spline([(134, 202, -24, 10), (166, 224, -38, 11), (196, 214, -46, 10), (212, 190, -48, 3)], 5), lambda i, j: FUR_DK if i > 2 else FUR, 6)
    return m


def clips():
    kin = {'coat': (5, 3, 0, .2), 'cap': (5, 4, 0, .3), 'tail': (0, 14, 12, .1)}

    def creep(clip, p):  # bent low with his knees up, tickets held high
        if clip in ('walk', 'run'):
            return dict(body=(10, 0, 0, 0, 0, -1), head=(-14, 0, 14 * sw(p, 1, .5)), arm_r=(-10 * sw(p), -18, 0))
        return dict(arm_r=(sw(p, 8), 8 * sw(p, 2), 0))
    return walkers(kin, lean=11, stride=52, rise=6, swing=18, arms=6, roll=9, extra=creep)


if __name__ == '__main__':
    done(build, BONES, clips())
