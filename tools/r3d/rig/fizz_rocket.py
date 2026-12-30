"""Fizz Rocket, the gang's gunner: a shaken milkshake that flies on its own fizz and spits through its straw. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bowlkit import *  # noqa: E402,F403

SHAKE, SHAKE_DK, FROTH, GLASS_C, CHERRY = '#f58cb4', '#d65f90', '#fff4e6', '#c9ecf4', '#e0283f'
BONES = {
    'body': bone((128, 190, 0), (128, 120, 0)),
    'froth': bone((128, 92, 0), (128, 50, 0), 'body'),
    'cherry': bone((116, 56, 6), (110, 26, 8), 'froth'),
    'straw': bone((152, 84, 14), (186, 36, 60), 'body'),
    'arm_l': bone((92, 140, 10), (54, 166, 24), 'body'),
    'arm_r': bone((164, 140, 10), (202, 166, 24), 'body'),
    'fizz': bone((128, 214, 0), (128, 250, 0), 'body'),
}


def build():
    m = BossModel('fizz_rocket')
    m.part('body')
    m.lathe(128, [(90, 48), (98, 50), (140, 44), (186, 33), (200, 28)], SHAKE, 13, 0, 0.95)
    m.lathe(128, [(86, 53), (92, 55), (98, 51)], GLASS_C, 13, 0, 0.95)
    m.lathe(128, [(198, 26), (208, 35), (217, 30)], GLASS_C, 12, 0, 0.95)
    for i in range(4):  # the ribs of a soda glass
        a = (i + .5) / 4 * 2 * math.pi
        m.tube([(128 + math.sin(a) * 47, 104, math.cos(a) * 45, 3), (128 + math.sin(a) * 33, 190, math.cos(a) * 32, 2.4)], SHAKE_DK, 4)
    face = m.egg((128, 136, 0), (47, 40, 46), SHAKE, 11, 5)
    eyes(m, face, 124, 17, 14.5)
    sneer(m, face, 124, 152, 19, 10, 4)
    bow(m, 128, 180, 37, 1.15)
    m.part('froth')
    m.egg((128, 80, 0), (46, 17, 43), FROTH, 10, 4)
    for x, y, z, r in ((104, 70, 14, 19), (146, 68, 18, 20), (126, 64, 28, 18), (126, 68, -18, 22), (124, 50, 2, 19)):
        m.ball((x, y, z), (r, r * .85, r), FROTH, 7, 4)
    m.tube([(90, 92, 26, 5), (86, 108, 27, 5), (87, 118, 26, 3.4)], FROTH, 6)  # a drip
    for x, y, z, c in ((108, 60, 30, MINT_S), (142, 56, 34, GOLD), (126, 58, 44, '#5bb7ee'), (152, 66, 32, MINT_S)):
        m.box((x, y, z), (8, 3, 3), c, 0, (0, 0, x * 7))
    m.part('cherry')
    m.ball((116, 38, 6), (14, 13, 14), CHERRY, 9, 6)
    m.tube([(116, 28, 6, 2), (110, 14, 6, 1.6), (98, 6, 4, 2.2)], '#3f7a3a', 4)
    m.ball((111, 33, 17), (3, 3, 2), WHITE, 5, 3)
    m.part('straw')  # its gun
    m.tube([(150, 92, 10, 7), (160, 48, 16, 7), (164, 34, 22, 7), (170, 26, 44, 7.4), (174, 26, 72, 8)], CREAM, 6)
    for (a, b, c) in ((152, 80, 12), (157, 60, 15), (167, 29, 34), (172, 26, 56)):
        m.ball((a, b, c), (8.6, 5, 8.6) if c < 20 else (8.8, 8.8, 5), RUST, 6, 3)
    m.ball((174, 26, 74), (6, 6, 2), INK, 7, 3)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 40, 138, 14, 5), (128 + s * 58, 154, 22, 4.6), (128 + s * 68, 166, 26, 4.6)], INK, 5)
        hand(m, 128 + s * 72, 170, 27, 1.0, s, True)
    m.part('fizz')
    for i in range(8):
        a = i * 2.4
        k = i / 7
        r = (13 - k * 8)
        m.ball((128 + math.sin(a) * 17 * (1 - k * .5), 220 + k * 34, math.cos(a) * 15 * (1 - k * .5)), (r, r * 1.1, r), (FROTH, GLASS_C, '#ffd0e0')[i % 3], 6, 3)
    return m


MINT_S = '#6fd9b4'


def clips():
    def jet(p, k):
        return (sw(p * 4, 9 * k), sw(p * 4, 9 * k, .25), 0, 0, 0, 2 * k * sw(p * 4, 1, .4))

    def idle(p):
        return dict(body=(sw(p, 4), sw(p, 6, .2), sw(p, 9, .4), 0, 0, 2.4 * sw(p, 1, .25)), froth=(sw(p, 6, .4), sw(p, 7, .1), 0), cherry=(sw(p, 12, .3), sw(p, 14), 0),
                    straw=(sw(p, 5), sw(p, 5, .3), 0), arm_l=(sw(p, 10), 6 + sw(p, 8), 0), arm_r=(sw(p, 10, .5), -6 + sw(p, 8), 0), fizz=jet(p, 1))

    def fly(p):  # leans hard into it, the froth streaming back
        return dict(body=(24 + sw(p, 4), sw(p, 10), 0, 0, 0, 3 * sw(p, 1, .25)), froth=(-16 + sw(p * 2, 6), sw(p, 10, .3), 0), cherry=(-24 + sw(p * 2, 10, .2), 0, 0), straw=(-20, 0, 0),
                    arm_l=(-46 + sw(p, 8), 26, 0), arm_r=(-46 + sw(p, 8, .5), -26, 0), fizz=jet(p, 1.8))

    def dizzy(p):
        return dict(body=(sw(p, 16), sw(p, 20, .25), sw(p, 30, .5)), froth=(sw(p, 20, .8), sw(p, 22, .1), 0), cherry=(sw(p, 40), sw(p, 40, .25), 0), straw=(30, 40 + sw(p, 16), 0),
                    arm_l=(sw(p, 20), 30, 0), arm_r=(sw(p, 20, .5), -30, 0), fizz=jet(p, .5))
    limbs = dict(froth=(-26, 10, 0, 0, 0, 4), cherry=(-50, 20, 0, 0, 0, 9), straw=(-40, 24, 0), arm_l=(20, 110, 0), arm_r=(20, -110, 0), fizz=(34, 0, 0))
    attack = once(18, [  # sucks in, swells back, spits
        (0, dict(body=(0, 0, 0))),
        (6, dict(body=(-24, 0, 14, 0, 3, 2), froth=(-10, 0, 0, 0, 0, -3), cherry=(-20, 0, 0), straw=(-36, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -60, 0), fizz=(20, 0, 0))),
        (9, dict(body=(30, 0, -14, 0, -4, 0), froth=(14, 0, 0, 0, 0, 4), cherry=(30, 0, 0, 0, 0, 3), straw=(26, 0, 0), arm_l=(-60, 20, 0), arm_r=(-60, -20, 0), fizz=(-30, 0, 0, 0, 0, -3))),
        (12, dict(body=(8, 0, -6, 0, 2, 1), straw=(-16, 0, 0), fizz=(-10, 0, 0))),
        (18, dict(body=(0, 0, 0))),
    ])
    # A shaken bottle let go: corkscrews round and round on its last fizz.
    defeat = once(24, [(0, dict(body=(0, 0, 0)))] + [
        (f, dict(body=(-30 + sw(f / 24, 30), 40 * (-1 if i % 2 else 1), 0 if f == 0 else 150 * (i + 1), 0, 0, 12 - i * 2.2),
                 froth=(-20, 16 * (-1 if i % 2 else 1), 0, 0, 0, 2 + i), cherry=(40 * i, 30, 0, 0, 0, 5 + i * 5), straw=(-30, 40, 0), arm_l=(20, 90 + 20 * (i % 2), 0), arm_r=(20, -90 - 20 * (i % 2), 0), fizz=(sw(i / 3, 30), 0, 0)))
        for i, f in enumerate((3, 7, 11, 15, 19, 24))])
    return {'idle': cycle(24, 2, idle), 'fly': cycle(16, 1, fly), 'hit': recoil(limbs), 'dizzy': cycle(24, 2, dizzy), 'defeat': defeat, 'attack': attack}


if __name__ == '__main__':
    build().export_rig(out(), BONES, clips())
