"""Ball Return Beast, the heavy: the machine that gives the balls back has started keeping them. A hooded cream body, a mouth it can bite with, a ball on its tongue, lamp eyes on stalks, four stumpy rubber feet. 8 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bowlkit import *  # noqa: E402,F403

HOOD, HOOD_DK, PIPE, RUBBER = '#e9dcc6', '#b7a596', '#6a7694', '#2f2f4a'
BONES = {
    'body': bone((128, 204, 0), (128, 120, 0)),
    'hood': bone((128, 150, -46), (128, 96, 40), 'body'),
    'eye_l': bone((92, 84, 0), (78, 40, 10), 'hood'),
    'eye_r': bone((164, 84, 0), (178, 40, 10), 'hood'),
    'ball': bone((128, 172, 30), (128, 172, 70), 'body'),
    'foot_l': bone((72, 206, 6), (66, 242, 14), 'body'),
    'foot_r': bone((184, 206, 6), (190, 242, 14), 'body'),
    'tail': bone((128, 170, -54), (128, 110, -96), 'body'),
}


def build():
    m = BossModel('return_beast')
    m.part('body')  # the lower jaw: a tray with teeth, a coral stripe, rivets
    m.box((128, 198, 0), (146, 42, 118), HOOD, 9)
    m.box((128, 206, 1), (150, 10, 120), RUST, 2)
    m.box((128, 176, 2), (122, 8, 104), MOUTH, 1)
    for i in range(6):
        m.tube([(76 + i * 21, 180, 55, 8), (76 + i * 21, 160, 57, 1.4)], TOOTH, 5)
    for s in (-1, 1):
        m.tube([(128 + s * 20, 171, -36, 4), (128 + s * 20, 171, 52, 4)], PIPE, 5)  # the rails
        m.ball((128 + s * 60, 192, 60), (5, 5, 3), GOLD, 6, 3)
    bow(m, 128, 200, 64, 1.5)
    m.part('hood')  # the upper jaw
    m.lathe(128, [(74, 0), (76, 34), (84, 58), (100, 70), (128, 74), (148, 74)], HOOD, 16, 0, 0.84)
    m.lathe(128, [(146, 77), (156, 77)], RUST, 16, 0, 0.84)
    m.box((128, 108, 60), (54, 22, 8), '#2f8790', 3)  # a score plate: a strike
    for t in (42, -42):
        m.box((128, 108, 65), (22, 4.5, 3), GOLD, 0, (0, 0, t))
    for i in range(5):
        a = (i - 2) * 0.42
        m.tube([(128 + math.sin(a) * 70, 152, math.cos(a) * 58, 8), (128 + math.sin(a) * 68, 172, math.cos(a) * 58, 1.4)], TOOTH, 5)
    for s, n in ((-1, 'eye_l'), (1, 'eye_r')):
        m.part(n)
        m.tube([(128 + s * 34, 88, 0, 7), (128 + s * 40, 66, 6, 6), (128 + s * 44, 50, 12, 7)], PIPE, 6)
        x = 128 + s * 46
        m.ball((x, 38, 12), (23, 23, 18), HOOD_DK, 10, 6)
        m.ball((x, 38, 24), (18, 18, 9), '#fff2b0', 9, 4)
        m.ball((x - s * 3, 41, 31), (8, 9, 4), INK, 7, 4)
        m.box((x + s, 23, 28), (48, 13, 13), INK, 1.4, (0, 0, -s * 22))
    m.part('ball')
    m.ball((128, 150, 26), (25, 25, 25), '#ef5f92', 11, 7)
    for a, b in ((-6, -8), (7, -9), (0, 3)):
        m.ball((128 + a, 150 + b, 26 + math.sqrt(625 - a * a - b * b) - .6), (4, 4, 1.6), '#5c1836', 6, 3)
    for s, n in ((-1, 'foot_l'), (1, 'foot_r')):
        m.part(n)
        for z in (-30, 28):
            m.tube([(128 + s * 56, 212, z, 13), (128 + s * 60, 232, z + 4, 12)], PIPE, 6)
            m.ball((128 + s * 61, 238, z + 8), (17, 9, 19), RUBBER, 8, 4)
    m.part('tail')  # an exhaust pipe
    m.tube([(128, 186, -52, 9), (128, 176, -82, 9), (128, 140, -92, 9), (128, 112, -90, 12)], PIPE, 7)
    m.ball((128, 110, -90), (9, 3, 9), INK, 7, 3)
    return m


def clips():
    def idle(p):  # chews
        c = max(0., sw(p * 2, 1))
        return dict(body=(0, sw(p, 2), sw(p, 3), 0, 0, 0), hood=(-14 * c, sw(p, 2), 0), ball=(0, 0, 0, 0, 0, 2.4 * c), eye_l=(sw(p, 8, .2), sw(p, 10), 0), eye_r=(sw(p, 8, .6), sw(p, 10, .4), 0), tail=(sw(p, 8), 0, sw(p, 14)),
                    foot_l=(0, -sw(p, 2), 0), foot_r=(0, -sw(p, 2), 0))

    def stomp(k, lean):
        def f(p):
            s = sw(p, 1)
            c = abs(sw(p, 1, .1))
            return dict(body=(lean, -s * 12 * k, s * 9 * k, 0, 0, 3.4 * k * abs(s)), hood=(-22 * k * c, 0, 0), ball=(0, 0, 0, 0, sw(p, 3), 5 * k * c), eye_l=(sw(p * 2, 14, .2), sw(p, 16, .2), 0), eye_r=(sw(p * 2, 14, .5), sw(p, 16, .3), 0),
                        foot_l=(s * 26 * k, s * 12 * k, 0, 0, 0, max(0., s) * 5), foot_r=(-s * 26 * k, s * 12 * k, 0, 0, 0, max(0., -s) * 5), tail=(sw(p * 2, 16), 0, sw(p, 26)))
        return f

    def dizzy(p):
        return dict(body=(sw(p, 8), sw(p, 11, .25), sw(p, 12)), hood=(-20 + sw(p, 10), sw(p, 8), 0), ball=(0, 0, 0, sw(p, 7, .25), 0, 1), eye_l=(sw(p, 30), sw(p, 34, .25), 0), eye_r=(sw(p, 30, .4), sw(p, 34, .65), 0), tail=(0, sw(p, 30), 0),
                    foot_l=(sw(p, 10), 0, 0), foot_r=(sw(p, 10, .5), 0, 0))
    limbs = dict(hood=(-48, 0, 0), ball=(-60, 0, 0, 0, -8, 12), eye_l=(-30, -40, 0), eye_r=(-30, 40, 0), foot_l=(-30, 16, 0), foot_r=(-30, -16, 0), tail=(40, 0, 0))
    attack = once(18, [  # rears, gapes, and the ball leaps out; it sucks it back
        (0, dict(body=(0, 0, 0))),
        (6, dict(body=(-22, 0, 0, 0, 3, 4), hood=(-10, 0, 0), eye_l=(-26, 0, 0), eye_r=(-26, 0, 0), ball=(0, 0, 0, 0, 8, 0), foot_l=(18, 0, 0), foot_r=(18, 0, 0))),
        (9, dict(body=(16, 0, 0, 0, -4, 1), hood=(-56, 0, 0), eye_l=(30, 0, 0), eye_r=(30, 0, 0), ball=(120, 0, 0, 0, -26, 8), foot_l=(-14, 0, 0), foot_r=(-14, 0, 0), tail=(-40, 0, 0))),
        (13, dict(body=(8, 0, 0), hood=(-44, 0, 0), ball=(40, 0, 0, 0, -10, 5))),
        (15, dict(body=(-4, 0, 0), hood=(4, 0, 0), ball=(0, 0, 0))),
        (18, dict(body=(0, 0, 0))),
    ])
    return {'idle': cycle(36, 3, idle), 'walk': cycle(20, 2, stomp(.8, 2)), 'run': cycle(12, 1, stomp(1.2, 8)), 'hit': recoil(limbs, back=-16), 'dizzy': cycle(30, 2, dizzy), 'defeat': blown(limbs, side=14), 'attack': attack}


if __name__ == '__main__':
    build().export_rig(out(), BONES, clips())
