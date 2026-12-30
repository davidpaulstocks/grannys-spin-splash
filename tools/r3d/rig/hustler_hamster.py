"""Hustler Hamster: the league's sharp. Fat cheeks, a two-tone bowling shirt, a sun visor, and somebody else's gold coin held over its head. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bowlkit import *  # noqa: E402,F403

FUR, FUR_DK, CHEEK, SHIRT, SHIRT_B = '#e0a05a', '#b67638', '#fbe7c8', '#35a7b8', '#f2759e'
BONES = {
    'body': bone((128, 212, 0), (128, 150, 0)),
    'head': bone((128, 152, 6), (128, 96, 12), 'body'),
    'arm_l': bone((90, 168, 8), (74, 104, 20), 'body'),
    'arm_r': bone((166, 168, 8), (182, 104, 20), 'body'),
    'coin': bone((128, 80, 16), (128, 10, 16), 'body'),
    'leg_l': bone((106, 214, 2), (102, 242, 14), 'body'),
    'leg_r': bone((150, 214, 2), (154, 242, 14), 'body'),
}


def build():
    m = BossModel('hustler_hamster')
    m.part('body')
    # The shirt: teal, with a pink front panel and cream piping.
    m.lathe(128, [(146, 32), (160, 44), (186, 52), (210, 50), (220, 44)], SHIRT, 13, 0, 0.92)
    belly = m.egg((128, 188, 2), (51.5, 40, 48), SHIRT, 12, 6)
    m.decal(belly, [(104, 160, 214), (116, 157, 218), (128, 156, 219), (140, 157, 218), (152, 160, 214)], SHIRT_B, 1.4, 3)
    for x in (104, 152):
        m.lie(belly, [(x, 160, 2.2), (x, 186, 2.2), (x, 212, 2.2)], CREAM, 2.2, 4, 1.2)
    for y in (178, 194, 208):
        m.ball(belly.front(128, y, 2.4), (3.4, 3.4, 2), CREAM, 6, 3)
    bow(m, 128, 163, 46, 1.2)
    m.ball((128, 208, -46), (9, 9, 9), FUR_DK, 6, 4)
    m.part('head')
    head = m.egg((128, 124, 8), (46, 38, 40), FUR, 12, 6)
    for s in (-1, 1):
        m.ball((128 + s * 26, 138, 26), (25, 21, 23), CHEEK, 8, 5)  # cheeks full of tokens
        m.ball((128 + s * 36, 90, 0), (14, 15, 7), FUR_DK, 8, 4)
        m.ball((128 + s * 36, 92, 5), (8.5, 9.5, 4), '#f7b0a8', 7, 3)
        m.tube([(128 + s * 34, 136, 46, 1.2), (128 + s * 62, 130, 46, .7)], INK, 3)
    eyes(m, head, 116, 17, 12.5)
    m.ball((128, 127, 50), (7, 5, 5), '#e2607a', 7, 4)
    m.box((128, 144, 47), (15, 15, 5), TOOTH, 0)
    m.box((128, 144, 50), (1.4, 14, 2), '#c8a878', 0)
    # A green dealer's visor.
    ring(128, 100, 41, 4.5, RUST, m, 14, .9, 6)
    m.ball((128, 99, 46), (40, 5, 26), '#5fc98a', 12, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 38, 166, 8, 14), (128 + s * 52, 148, 14, 13)], SHIRT, 7)
        m.tube([(128 + s * 52, 150, 14, 9), (128 + s * 58, 122, 20, 9), (128 + s * 52, 96, 22, 8)], FUR, 6)
        m.ball((128 + s * 48, 88, 22), (12, 12, 11), FUR_DK, 7, 4)
    m.part('coin')
    m.turned((128, 48, 4), (0, 0, 1), [(0, 0), (0, 40), (3, 43), (13, 43), (16, 40), (16, 0)], GOLD, 16)
    m.tube([(128 + math.sin(a) * 33, 48 + math.cos(a) * 33, 21, 2.6) for a in (2 * math.pi * i / 14 for i in range(14))], GOLD_DK, 4, 1.0, True)
    m.plate([(128 + math.sin(a) * r, 48 - math.cos(a) * r, 22) for a, r in ((math.pi * i / 5, 24 if i % 2 == 0 else 11) for i in range(10))], 5, GOLD_DK, 0)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        m.tube([(128 + s * 22, 214, 2, 13), (128 + s * 24, 232, 6, 11)], FUR_DK, 6)
        shoe(m, 128 + s * 25, 237, 10, s, 1.15, SHIRT_B, CREAM, 7)
    return m


def clips():
    def idle(p):  # tosses the coin up and catches it
        up = max(0., sw(p, 1))
        return dict(body=(sw(p, 2), sw(p, 3), sw(p, 6), 0, 0, -1.4 + 1.4 * sw(p, 1, .6)), head=(-8 - 12 * up, sw(p, 5), sw(p, 8, .3)), coin=(0, 0, 0, 0, 0, 15 * up),
                    arm_l=(-10 * up, 8 * up, 0), arm_r=(-10 * up, -8 * up, 0))

    def scurry(k, lean):
        def f(p):
            s = sw(p, 1)
            b = abs(sw(p, 1, .25))
            return dict(body=(lean, sw(p, 7 * k), sw(p, 10 * k), 0, 0, 3 * k * b), head=(-lean * .7, -sw(p, 6), -sw(p, 6)), coin=(-lean + sw(p, 10 * k, .2), sw(p, 14 * k, .4), 0, 0, 0, 2.5 * k * abs(sw(p, 1, .05))),
                        arm_l=(sw(p, 7), sw(p, 7 * k, .4), 0), arm_r=(sw(p, 7), sw(p, 7 * k, .4), 0), leg_l=(s * 52 * k, 0, 0, 0, 0, max(0., s) * 4), leg_r=(-s * 52 * k, 0, 0, 0, 0, max(0., -s) * 4))
        return f

    def dizzy(p):
        return dict(body=(sw(p, 11), sw(p, 14, .25), sw(p, 10)), head=(sw(p, 22), sw(p, 24, .25), 0), coin=(sw(p, 20, .5), sw(p, 34, .75), 0, 6 * sw(p, 1, .75), 0, 0), arm_l=(sw(p, 14), sw(p, 26, .75), 0), arm_r=(sw(p, 14), sw(p, 26, .75), 0),
                    leg_l=(sw(p, 12), 0, 0), leg_r=(sw(p, 12, .5), 0, 0))
    limbs = dict(head=(-38, 0, 14), arm_l=(40, -80, 0), arm_r=(40, 80, 0), coin=(-60, 24, 0, 4, 0, 12), leg_l=(-46, 0, 0), leg_r=(-26, 0, 0))
    attack = once(18, [  # brings the coin down like a cymbal
        (0, dict(body=(0, 0, 0))),
        (6, dict(body=(-22, 0, 0, 0, 0, 4), head=(-10, 0, 0), coin=(-30, 0, 0, 0, 5, 4), arm_l=(-30, 0, 0), arm_r=(-30, 0, 0), leg_l=(10, 0, 0), leg_r=(10, 0, 0))),
        (9, dict(body=(28, 0, 0, 0, -2, 0), head=(10, 0, 0), coin=(70, 0, 0, 0, -10, -12), arm_l=(76, 0, 0), arm_r=(76, 0, 0), leg_l=(-24, 0, 0), leg_r=(-24, 0, 0))),
        (18, dict(body=(0, 0, 0))),
    ])
    return {'idle': cycle(30, 2, idle), 'walk': cycle(12, 1, scurry(.8, 5)), 'run': cycle(8, 1, scurry(1.2, 15)), 'hit': recoil(limbs), 'dizzy': cycle(28, 2, dizzy), 'defeat': blown(limbs, side=-16), 'attack': attack}


if __name__ == '__main__':
    build().export_rig(out(), BONES, clips())
