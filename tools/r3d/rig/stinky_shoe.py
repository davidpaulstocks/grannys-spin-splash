"""Stinky Shoe: a hired bowling shoe that has had enough of feet. Its sole hangs open like a jaw, its tongue flaps, its laces are arms, and it gallops heel and toe. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bowlkit import *  # noqa: E402,F403

TEAL, TEAL_DK, SOLE, STINK = '#2aa198', '#1b726f', '#d59a5c', '#9fd64a'
BONES = {
    'body': bone((128, 214, -40), (128, 150, -20)),
    'toe': bone((128, 180, 4), (128, 180, 74), 'body'),
    'sole': bone((128, 226, -34), (128, 232, 70), 'body'),
    'tongue': bone((128, 116, 6), (128, 50, 24), 'body'),
    'lace_l': bone((98, 128, 14), (40, 108, 26), 'body'),
    'lace_r': bone((158, 128, 14), (216, 108, 26), 'body'),
    'stink': bone((128, 90, -20), (128, 30, -24), 'body'),
}


def build():
    m = BossModel('stinky_shoe')
    m.part('body')
    m.egg((128, 178, -18), (50, 46, 50), TEAL, 14, 7)
    m.lathe(128, [(96, 34), (100, 42), (126, 44), (160, 48)], TEAL, 14, -16, 0.95)
    ring(128, 98, 38, 6, CREAM, m, 14, 0.95, -16)
    m.lathe(128, [(94, 30), (97, 34)], '#14343a', 12, -16, 0.95)
    m.box((128, 176, -62), (40, 62, 12), RUST, 4)  # the heel's number patch
    m.ball((128, 172, -69), (13, 14, 3), CREAM, 9, 3)
    for y, z in ((136, 30), (150, 38)):
        m.tube([(100, y, z - 12, 3.4), (128, y + 3, z, 3.4), (156, y, z - 12, 3.4)], WHITE, 5)
    m.part('toe')
    cap = m.egg((128, 188, 34), (53, 34, 46), CREAM, 14, 7)
    m.tube([(78, 178, 18, 4), (92, 162, 40, 4), (128, 155, 52, 4), (164, 162, 40, 4), (178, 178, 18, 4)], RUST, 5)
    for s in (-1, 1):  # its eyes ride the cap
        x = 128 + s * 21
        m.ball((x, 156, 54), (17, 19, 13), WHITE, 9, 6)
        m.ball((x - s * 3, 160, 65), (7.5, 9, 4), INK, 7, 4)
        m.ball((x - s * 3 - 3, 156, 68.5), 2.4, WHITE, 4, 3)
        m.box((x + s * 2, 138, 62), (46, 13, 13), INK, 1.4, (0, 0, -s * 22))
    m.ball((128, 208, 40), (47, 9, 38), MOUTH, 12, 3)
    for i in range(6):
        a = (i - 2.5) * 0.4
        m.box((128 + math.sin(a) * 45, 212, 36 + math.cos(a) * 38), (12, 13, 5), TOOTH, 1, (0, math.degrees(a), 0))
    m.part('sole')
    m.box((128, 230, 14), (98, 11, 122), SOLE, 4)
    m.box((128, 223, 12), (86, 6, 110), TEAL_DK, 2)
    m.ball((128, 221, 50), (24, 5, 26), '#ef6f80', 9, 3)
    for i in range(4):
        a = (i - 1.5) * 0.46
        m.box((128 + math.sin(a) * 40, 216, 42 + math.cos(a) * 30), (10, 9, 5), TOOTH, 1, (0, math.degrees(a), 0))
    m.box((128, 238, -32), (82, 9, 30), RUST_DK, 2)
    m.part('tongue')
    m.tube([(128, 128, 14, 17), (128, 100, 12, 20), (128, 72, 18, 21), (128, 52, 32, 17)], RUST, 8, 0.34)
    bow(m, 128, 92, 23, 1.2)
    for s, n in ((-1, 'lace_l'), (1, 'lace_r')):
        m.part(n)
        m.tube([(128 + s * 30, 128, 16, 4.4), (128 + s * 52, 104, 24, 4), (128 + s * 76, 116, 28, 4), (128 + s * 92, 98, 26, 4)], WHITE, 5)
        m.tube([(128 + s * 92, 99, 26, 5), (128 + s * 100, 84, 25, 3)], RUST_DK, 5)
    m.part('stink')
    for x, k in ((106, 0), (150, 1)):
        m.tube([(x + 7 * math.sin(i * 1.5 + k * 2), 82 - i * 11, -22, 4.6 - i * 0.6) for i in range(6)], STINK, 5, 0.6)
    return m


def clips():
    def idle(p):
        return dict(body=(sw(p, 2), sw(p, 3), sw(p, 6, .2)), toe=(-6 - 5 * sw(p, 1), 0, 0), sole=(3 + 3 * sw(p, 1), 0, 0), tongue=(sw(p, 16, .2), sw(p, 8), 0),
                    lace_l=(sw(p, 14), sw(p, 16, .2), 0), lace_r=(sw(p, 14, .4), sw(p, 16, .6), 0), stink=(sw(p, 10, .4), sw(p, 14), 0, 0, 0, 2 + 2 * sw(p, 1, .3)))

    def gallop(k):
        def f(p):  # heel up, toe up: an inchworm in a hurry
            s = sw(p, 1)
            return dict(body=(s * 22 * k, 0, sw(p, 5, .5), 0, 0, 7 * k * max(0., sw(p, 1, .15))), toe=(-s * 12 - 10, 0, 0), sole=(14 * max(0., -s) + 2, 0, 0),
                        tongue=(-sw(p, 40 * k, -.12), 0, 0), lace_l=(sw(p, 50 * k, -.1), 20, 0), lace_r=(sw(p, 50 * k, -.1), -20, 0), stink=(-26 * k, sw(p, 12), 0))
        return f

    def dizzy(p):
        return dict(body=(sw(p, 9), sw(p, 15, .25), sw(p, 16, .5)), toe=(-16 + sw(p, 8), sw(p, 8, .3), 0), sole=(16, 0, 0), tongue=(sw(p, 40), sw(p, 40, .25), 0),
                    lace_l=(sw(p, 30), -30, 0), lace_r=(sw(p, 30, .5), 30, 0), stink=(0, sw(p, 30), 0))
    limbs = dict(toe=(-40, 0, 0), sole=(34, 0, 0), tongue=(-60, 20, 0), lace_l=(30, 70, 0), lace_r=(30, -70, 0), stink=(-40, 0, 0))
    attack = once(18, [
        (0, dict(body=(0, 0, 0))),
        (6, dict(body=(-30, 0, 0, 0, 2, 3), toe=(-34, 0, 0), sole=(12, 0, 0), tongue=(-30, 0, 0), lace_l=(0, 40, 0), lace_r=(0, -40, 0))),
        (9, dict(body=(18, 0, 0, 0, -6, 4), toe=(-40, 0, 0), sole=(20, 0, 0), tongue=(50, 0, 0), lace_l=(60, 0, 0), lace_r=(60, 0, 0))),
        (11, dict(body=(16, 0, 0, 0, -6, 1), toe=(6, 0, 0), sole=(-2, 0, 0), tongue=(20, 0, 0))),
        (18, dict(body=(0, 0, 0))),
    ])
    return {'idle': cycle(36, 3, idle), 'walk': cycle(16, 2, gallop(.8)), 'run': cycle(10, 1, gallop(1.3)), 'hit': recoil(limbs), 'dizzy': cycle(28, 2, dizzy), 'defeat': blown(limbs, side=20), 'attack': attack}


if __name__ == '__main__':
    build().export_rig(out(), BONES, clips())
