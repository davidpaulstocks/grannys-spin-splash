"""Grabby Glove, the thief: a bowler's wrist glove with nobody in it, walking on its own finger tips, its thumb a hook for your coins. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bowlkit import *  # noqa: E402,F403

HIDE, HIDE_DK, TIP = '#8d5bb0', '#5f3a80', '#f0b48a'
X = (76, 110, 146, 180)
BONES = {
    'body': bone((128, 160, 0), (128, 70, -10)),
    'cuff': bone((128, 84, -8), (128, 24, -20), 'body'),
    'thumb': bone((82, 128, 10), (36, 118, 40), 'body'),
    **{f'fing_{i}': bone((x, 164, 16), (x, 244, 26), 'body') for i, x in enumerate(X)},
}


def build():
    m = BossModel('grabby_glove')
    m.part('body')
    palm = m.egg((128, 134, 4), (68, 48, 36), HIDE, 14, 7)
    m.box((128, 108, 0), (86, 40, 48), HIDE, 12)
    eyes(m, palm, 122, 24, 18, thick=1.1)
    sneer(m, palm, 128, 152, 20, 7, 4)
    for s in (-1, 1):  # stitching
        m.lie(palm, [(128 + s * 50, 116, 1.6), (128 + s * 54, 134, 1.6), (128 + s * 48, 152, 1.6)], CREAM, 1.6, 3)
    m.part('cuff')  # laced wrist brace, a rust strap and buckle
    m.lathe(128, [(28, 44), (34, 48), (64, 42), (90, 40)], CREAM, 14, -10, .72)
    m.lathe(128, [(26, 38), (30, 43)], INK, 14, -10, .72)
    m.lathe(128, [(56, 47), (74, 45)], RUST, 14, -10, .74)
    m.box((128, 65, 25), (22, 24, 5), GOLD, 1.5)
    m.box((128, 65, 28), (12, 13, 3), RUST_DK, 0)
    bow(m, 128, 88, 30, 1.2)
    m.part('thumb')
    m.tube([(86, 130, 12, 15), (60, 124, 28, 14), (44, 106, 42, 12.5)], HIDE_DK, 8)
    m.tube([(46, 108, 41, 11), (40, 90, 46, 9.5)], TIP, 8)
    m.ball((37, 84, 54), (6, 7, 3), '#ffe6d2', 6, 3)
    for i, x in enumerate(X):
        m.part(f'fing_{i}')
        out_ = (i - 1.5) * 5
        m.tube([(x, 160, 14, 15), (x + out_, 190, 32, 14), (x + out_ * 1.2, 218, 28, 13)], HIDE if i % 2 else HIDE_DK, 8)
        m.tube([(x + out_ * 1.2, 214, 28, 11.5), (x + out_ * 1.2, 238, 22, 10.5)], TIP, 7)
        m.ball((x + out_ * 1.2, 240, 32), (6.5, 6, 3), '#ffe6d2', 6, 3)
    return m


def clips():
    def idle(p):  # drums its fingers
        d = {f'fing_{i}': (-18 * max(0., sw(p * 2, 1, -i * .14)), 0, 0) for i in range(4)}
        d.update(body=(sw(p, 3), sw(p, 4), sw(p, 5, .3), 0, 0, sw(p, 1)), cuff=(sw(p, 8, .3), sw(p, 8), 0), thumb=(0, sw(p * 2, 14), sw(p, 14)))
        return d

    def creep(k, lean):
        def f(p):  # a spider's ripple along four fingers
            d = {}
            for i in range(4):
                s = sw(p, 1, (i * .5) % 1 + i * .06)
                d[f'fing_{i}'] = (s * 40 * k, 0, 0, 0, 0, 5 * k * max(0., sw(p, 1, (i * .5) % 1 + i * .06 + .25)))
            d.update(body=(lean, sw(p, 7 * k), sw(p, 9 * k, .2), 0, 0, 2 * k * abs(sw(p, 1))), cuff=(-lean * 1.4 + sw(p * 2, 9), sw(p, 12, .3), 0), thumb=(0, sw(p * 2, 24 * k), sw(p * 2, 22 * k, .2)))
            return d
        return f

    def dizzy(p):
        d = {f'fing_{i}': (sw(p, 16, i * .25), sw(p, 10, i * .2), 0) for i in range(4)}
        d.update(body=(sw(p, 14), sw(p, 16, .25), sw(p, 16, .5), 0, 0, -1), cuff=(sw(p, 26, .4), sw(p, 28, .15), 0), thumb=(sw(p, 20), 30, 0))
        return d
    limbs = dict(cuff=(-46, 10, 0), thumb=(0, 60, -40), fing_0=(-60, 34, 0), fing_1=(-84, 10, 0), fing_2=(-78, -10, 0), fing_3=(-56, -34, 0))
    attack = once(18, [  # rears up and snatches
        (0, dict(body=(0, 0, 0))),
        (6, dict(body=(-44, 0, 0, 0, 4, 6), cuff=(20, 0, 0), thumb=(0, 50, -30), fing_0=(-20, 24, 0), fing_1=(-34, 8, 0), fing_2=(-34, -8, 0), fing_3=(-20, -24, 0))),
        (9, dict(body=(26, 0, 0, 0, -7, 3), cuff=(-20, 0, 0), thumb=(0, -30, 50), fing_0=(56, -10, 0), fing_1=(66, 0, 0), fing_2=(66, 0, 0), fing_3=(56, 10, 0))),
        (13, dict(body=(8, 0, 0, 0, 0, 1), thumb=(0, -24, 40), fing_0=(40, -6, 0), fing_1=(44, 0, 0), fing_2=(44, 0, 0), fing_3=(40, 6, 0))),
        (18, dict(body=(0, 0, 0))),
    ])
    return {'idle': cycle(32, 2, idle), 'walk': cycle(14, 1, creep(.8, 5)), 'run': cycle(10, 1, creep(1.25, 16)), 'hit': recoil(limbs), 'dizzy': cycle(28, 2, dizzy), 'defeat': blown(limbs, turn=-1), 'attack': attack}


if __name__ == '__main__':
    build().export_rig(out(), BONES, clips())
