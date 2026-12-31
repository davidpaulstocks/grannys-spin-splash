"""Butterfingers: the wicket-keeper's great webbed glove, running about on its own four fingers, snatching. 8 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_cricket import *  # noqa: E402,F403

HIDE, HIDE_DK, HIDE_LT, WEB, RUBBER = '#2f9c86~leather', '#1f6f66~leather', '#58c3a6~leather', '#f3a63c', '#f6dca0'
FX = (72, 110, 148, 184)
BONES = {
    'body': ((128, 150, 0), (128, 90, 0), None),
    'cuff': ((128, 66, 0), (128, 20, -6), 'body'),
    'f_a': ((FX[0], 164, 4), (FX[0] - 10, 232, 14), 'body'),
    'f_b': ((FX[1], 172, 4), (FX[1] - 2, 238, 16), 'body'),
    'f_c': ((FX[2], 172, 4), (FX[2] + 4, 238, 16), 'body'),
    'f_d': ((FX[3], 164, 4), (FX[3] + 12, 232, 14), 'body'),
    'thumb': ((196, 122, 8), (236, 100, 26), 'body'),
    'loot': ((236, 88, 30), (236, 70, 30), 'thumb'),
}


def build():
    m = BossModel('cr_glove')
    m.part('body')
    on = m.egg((128, 126, 0), (76, 58, 36), HIDE, 16, 8)
    # The rubber pimpled palm his face is on.
    m.ball((128, 128, 12), (60, 45, 29), RUBBER, 14, 6)
    face = Egg((128, 128, 12), (60, 45, 29))
    cross_eyes(m, face, 114, 23, 15, tilt=22)
    grin(m, face, 128, 146, 32, 17, 5, 1.4, 0.14)
    for k in range(9):
        a = math.radians(200 + k * 17.5)
        p = face.front(128 + math.cos(a) * 52, 128 + math.sin(a) * 38, 1)
        m.ball(p, (3.4, 3.4, 2.4), WEB, 4, 3)
    m.part('cuff')
    m.lathe(128, [(8, 0), (9, 44), (14, 50), (22, 50), (34, 44), (46, 40), (60, 42), (76, 48), (80, 0)],
            lambda i, j: PAD if i in (1, 2) else (CLUB if i == 3 else (HIDE_DK if j % 2 else HIDE)), 16, 0, 0.72)
    m.box((128, 48, 30), (54, 11, 10), WEB, 0)
    m.box((146, 48, 35), (13, 16, 6), GOLD, 0)
    for n, x, d, r in (('f_a', FX[0], -10, 17), ('f_b', FX[1], -3, 18), ('f_c', FX[2], 4, 18), ('f_d', FX[3], 12, 17)):
        m.part(n)
        y = 162 if n in ('f_a', 'f_d') else 170
        m.tube([(x, y - 6, 2, r * 0.95), (x + d * 0.5, y + 24, 6, r), (x + d, y + 50, 10, r * 0.98)], lambda i, j: HIDE_LT if i else HIDE, 9)
        m.tube([(x + d * 0.4, y + 18, 6, r * 1.06), (x + d * 0.45, y + 24, 6, r * 1.08)], HIDE_DK, 9)
        m.ball((x + d, y + 57, 15), (r * 1.02, r * 0.86, r * 1.25), RUBBER, 9, 5)
    m.part('thumb')
    m.tube(spline([(184, 136, 6, 19), (212, 124, 14, 18), (232, 104, 24, 16)], 4), lambda i, j: HIDE if i < 3 else RUBBER, 9)
    m.tube([(190, 154, 6, 5), (206, 146, 12, 5), (224, 124, 22, 5)], WEB, 5)
    m.part('loot')  # a caught ball it will not give back
    m.ball((232, 78, 30), (21, 21, 21), CHERRY, 11, 7)
    m.tube([(232 + math.sin(a) * 21.6, 78 + math.cos(a) * 8, 30 + math.cos(a) * 20, 2.2) for a in (TURN * j / 14 for j in range(14))], STITCH, 4, 1.0, True)
    return m


def clips():
    four = ('f_a', 'f_b', 'f_c', 'f_d')

    def trot(clip, p):
        k = {'idle': 5, 'walk': 30, 'run': 44, 'dizzy': 14}[clip]
        out = {}
        for i, n in enumerate(four):
            o = (0, .5, .02, .52)[i]
            out[n] = (sw(p, k, o), (i - 1.5) * 3, 0, 0, 0, max(0.0, sw(p, k * 0.12, o)))
        out['thumb'] = (sw(p, 6, .2), sw(p, 10, .1), 0)
        out['loot'] = (sw(p, 10), 0, 0, 0, 0, abs(sw(p, k * 0.06)))
        return out
    c = walkers({'cuff': (5, 5, 6, .2)}, lean=7, rise=3, roll=5, head=False, extra=trot, strike=once(18, [
        (0, {}),
        (6, dict(body=(-24, 0, 0, 0, 2, 2), cuff=(-12, 0, 0), f_a=(-30, 0, 0), f_d=(-30, 0, 0), thumb=(0, -40, 0))),
        (9, dict(body=(34, 0, 0, 0, -6, 2), cuff=(18, 0, 0), f_a=(-70, 0, 0), f_b=(-40, 0, 0), f_c=(-40, 0, 0), f_d=(-70, 0, 0), thumb=(30, 40, 0))),
        (18, {}),
    ]))
    for clip, at in (('hit', ((2, 46), (5, -20))), ('defeat', ((3, 60), (8, 20), (15, 66), (24, 50)))):
        for f, a in at:  # it splays wide with shock
            pose = c[clip][1][f]
            for i, n in enumerate(four):
                pose[n] = ((-a, (i - 1.5) * a * -0.28, 0), (0, 0, 0))
            pose['loot'] = ((0, 0, 0), (a * 0.12, 0, a * 0.2))
            pose['thumb'] = ((0, -a * 0.5, 0), (0, 0, 0))
    return without(c, 'arm_l', 'arm_r', 'leg_l', 'leg_r')


if __name__ == '__main__':
    done(build, BONES, clips())
