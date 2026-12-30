"""King Pin, the mini-boss: a vast pin in a crown and cape, balanced on a rolling marbled ball that floats, a pin sceptre in his fist. 8 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bowlkit import *  # noqa: E402,F403

CAPE, CAPE_DK, ERMINE, ORB, ORB_L = '#a8324a', '#6f1f3c', '#fff6ea', '#5b3fa8', '#a88cf0'
BONES = {
    'body': bone((128, 192, 0), (128, 130, 0)),
    'head': bone((128, 76, 0), (128, 30, 0), 'body'),
    'crown': bone((128, 34, 0), (128, 4, 0), 'head'),
    'cape_l': bone((100, 106, -22), (52, 206, -40), 'body'),
    'cape_r': bone((156, 106, -22), (204, 206, -40), 'body'),
    'arm_l': bone((92, 122, 8), (48, 146, 24), 'body'),
    'arm_r': bone((164, 122, 8), (212, 130, 24), 'body'),
    'orb': bone((128, 220, 0), (128, 190, 0)),
}


def build():
    m = BossModel('king_pin')
    m.part('body')
    m.lathe(128, [(74, 14), (86, 21), (100, 27), (120, 40), (144, 50), (168, 48), (188, 36), (198, 28)], PIN, 12, 0, 0.94)
    face = m.egg((128, 146, 0), (51, 40, 48), PIN, 11, 5)
    eyes(m, face, 130, 18, 14, thick=1.2, lite=True)
    for s in (-1, 1):  # a waxed moustache
        m.tube([(128, 151, 49, 6), (128 + s * 15, 154, 50, 7), (128 + s * 32, 146, 42, 5), (128 + s * 42, 132, 38, 2)], INK, 6)
    m.ball((128, 168, 46), (13, 6, 4), MOUTH, 8, 3)
    m.box((128, 165, 49), (15, 4.5, 3), TOOTH, 0)
    ring(128, 84, 23, 4, BAND, m)
    for i in range(8):  # the ermine collar
        a = 2 * math.pi * i / 8
        m.ball((128 + math.sin(a) * 33, 106 + 3 * math.cos(a), math.cos(a) * 30 - 2), (15, 9, 13), ERMINE, 5, 3)
    bow(m, 128, 112, 40, 1.35)
    m.part('head')
    m.lathe(128, [(22, 0), (26, 14), (38, 22), (54, 22), (70, 17), (84, 17)], PIN, 10, 0, 0.95)
    ring(128, 68, 18.5, 3.6, BAND, m)
    m.part('crown')
    m.lathe(128, [(22, 25), (34, 23), (38, 24)], GOLD, 12, 0, 1)
    for i in range(5):
        a = 2 * math.pi * i / 5
        x, z = 128 + math.sin(a) * 23, math.cos(a) * 23
        m.tube([(x, 26, z, 7), (128 + math.sin(a) * 28, 6, math.cos(a) * 28, 1.6)], GOLD, 4)
        m.ball((128 + math.sin(a) * 28, 5, math.cos(a) * 28), (3.8, 3.8, 3.8), '#ff5f8d' if i % 2 else '#5fd9c0', 4, 2)
    for s, n in ((-1, 'cape_l'), (1, 'cape_r')):
        m.part(n)
        m.tube([(128 + s * 24, 104, -26, 16), (128 + s * 38, 140, -36, 26), (128 + s * 52, 184, -42, 34), (128 + s * 60, 206, -40, 33)], CAPE, 6, 0.24)
        m.tube([(128 + s * 28, 210, -34, 6), (128 + s * 60, 214, -30, 7), (128 + s * 92, 206, -34, 6)], ERMINE, 4)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 40, 122, 8, 7), (128 + s * 60, 134, 18, 6), (128 + s * 76, 128 if s > 0 else 144, 26, 6)], INK, 5)
        hand(m, 128 + s * 80, 128 if s > 0 else 148, 28, 1.3, s, True)
    m.tube([(210, 172, 30, 4), (210, 74, 32, 4)], GOLD, 5)  # the sceptre, a golden pin on it
    m.lathe(210, [(30, 0), (33, 6), (42, 7), (50, 5), (62, 10), (72, 11), (82, 7)], GOLD_DK, 6, 32, 1)
    m.part('orb')
    m.ball((128, 220, 0), (32, 32, 32), ORB, 11, 6)
    for a0, k in ((0.3, 1), (3.2, -1)):
        pts = []
        for i in range(6):
            a = a0 + i * .34
            y = 220 + k * (6 + 9 * math.sin(i))
            r = 32.5 * math.sqrt(1 - ((y - 220) / 32) ** 2)
            pts.append((128 + math.sin(a) * r, y, math.cos(a) * r, 1 + 2.6 * math.sin(i / 5 * math.pi)))
        m.tube(pts, ORB_L, 3, .5)
    return m


def clips():
    def float_(k, lean, spin):
        def f(p):  # he balances: the ball turns under him, his body corrects, cape and crown trail
            s = sw(p, 1)
            up = 2.2 * sw(p, 1, .3)
            return dict(orb=(360 * p * spin if spin else sw(p, 24), 0, sw(p, 20), 1.6 * k * sw(p, 1, .1), 0, up), body=(lean, s * 9 * k, sw(p, 8, .2), 1.6 * k * sw(p, 1, .1), 0, up + .8 * sw(p * 2, 1)),
                        head=(-lean * .6, -s * 12 * k, 0), crown=(sw(p, 6, .3), sw(p, 10 * k, .4), 0), cape_l=(-10 - lean + sw(p, 9, .1), 8 + sw(p, 7), 0), cape_r=(-10 - lean + sw(p, 9, .3), -8 + sw(p, 7, .4), 0),
                        arm_l=(sw(p, 12), 16 + sw(p, 16, .3), 0), arm_r=(sw(p, 8, .4), sw(p, 9, .2), 0))
        return f

    def dizzy(p):
        return dict(orb=(sw(p, 60), 0, 0, 4 * sw(p, 1), 0, 0), body=(sw(p, 15), sw(p, 19, .25), 0, 3 * sw(p, 1), 0, 0), head=(sw(p, 24), sw(p, 28, .1), 0), crown=(20, sw(p, 34, -.1), 0), cape_l=(sw(p, 14), 20, 0), cape_r=(sw(p, 14, .4), -20, 0),
                    arm_l=(sw(p, 26), 50, 0), arm_r=(sw(p, 26, .5), -46, 0))
    limbs = dict(head=(-40, 10, 0), crown=(-20, 20, 0, 0, 2, 9), cape_l=(40, 30, 0), cape_r=(40, -30, 0), arm_l=(20, 100, 0), arm_r=(20, -90, 0), orb=(40, 0, 0, 0, -4, -1))
    attack = once(20, [  # raises the sceptre, brings it down
        (0, dict(body=(0, 0, 0))),
        (7, dict(body=(-20, 0, 20, 0, 2, 3), head=(-10, 0, 0), arm_r=(-30, -100, 0), arm_l=(0, 50, 0), cape_l=(-20, 20, 0), cape_r=(-20, -20, 0), orb=(-40, 0, 0, 0, 2, 3))),
        (10, dict(body=(32, 0, -22, 0, -4, 0), head=(20, 0, 0), crown=(24, 0, 0), arm_r=(94, 10, 0), arm_l=(-30, 30, 0), cape_l=(40, 24, 0), cape_r=(40, -24, 0), orb=(60, 0, 0, 0, -4, 0))),
        (14, dict(body=(18, 0, -10), arm_r=(60, 0, 0))),
        (20, dict(body=(0, 0, 0))),
    ])
    # The ball shoots out from under him and he topples like the pin he is.
    defeat = once(28, [
        (0, dict(body=(0, 0, 0))),
        (4, dict(body=(-14, 30, 0, 4, 0, 2), head=(0, 20, 0), crown=(0, 20, 0, 0, 0, 5), orb=(0, -120, 0, -14, 0, 0), arm_l=(0, 120, 0), arm_r=(0, -110, 0), cape_l=(20, 40, 0), cape_r=(20, -10, 0))),
        (9, dict(body=(-10, -30, 0, -4, 0, 5), head=(0, -24, 0), crown=(-30, -30, 0, 2, 0, 18), orb=(0, -300, 0, -40, 0, 2), arm_l=(30, 100, 0), arm_r=(-30, -130, 0), cape_l=(40, 30, 0), cape_r=(40, -40, 0))),
        (15, dict(body=(0, 50, 0, 2, 0, -4), head=(0, 26, 0), crown=(-160, 60, 0, 8, 0, 30), orb=(0, -460, 0, -64, 0, 0), arm_l=(0, 130, 0), arm_r=(0, -40, 0))),
        (21, dict(body=(0, 96, 0, 2, 0, -5), head=(0, -14, 0), crown=(-300, 90, 0, 20, 0, 26), orb=(0, -560, 0, -84, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -20, 0))),
        (24, dict(body=(0, 86, 0, 2, 0, -2), crown=(-360, 100, 0, 26, 0, 12), orb=(0, -600, 0, -92, 0, 0), arm_l=(0, 70, 0))),
        (28, dict(body=(0, 92, 0, 2, 0, -5), crown=(-380, 110, 0, 28, 0, 4), orb=(0, -620, 0, -96, 0, 0), arm_l=(0, 50, 0))),
    ])
    fly = cycle(24, 2, float_(1.4, 10, 1))
    fly[1][24] = key(**float_(1.4, 10, 1)(0.9999))
    return {'idle': cycle(36, 3, float_(1, 0, 0)), 'fly': fly, 'hit': recoil(limbs), 'dizzy': cycle(30, 2, dizzy), 'defeat': defeat, 'attack': attack}


if __name__ == '__main__':
    build().export_rig(out(), BONES, clips())
