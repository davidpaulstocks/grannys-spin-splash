"""The rodent body plan (Mole Miner, Loot Rat): hunched, on its hind legs, snout toward the eye. 7 bones; the mole also has a `pop` clip (up out of its hole)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403

SCARF, PATCH = '#7b3fa0', '#ff8a2b'
BONES = {
    'body': ((128, 196, 0), (128, 136, 4), None),
    'head': ((128, 140, 10), (128, 96, 30), 'body'),
    'arm_l': ((88, 152, 6), (60, 202, 22), 'body'),
    'arm_r': ((168, 152, 6), (196, 202, 22), 'body'),
    'leg_l': ((108, 200, 0), (104, 240, 16), 'body'),
    'leg_r': ((148, 200, 0), (152, 240, 16), 'body'),
    'tail': ((128, 196, -26), (128, 236, -90), 'body'),
}


def build(v):
    mole = v == 'mole'
    m = RigModel(v)
    fur, fur_dk, belly = ('#5b4636', '#3f2f24', '#7a6350') if mole else ('#8d8478', '#6a6258', '#c2b8a8')
    pink = '#f2a0a8'
    m.part('body')
    wide = 50 if mole else 40
    m.egg((128, 168, 0), (wide, 46, 38), fur, 12, 6)
    m.ball((128, 176, 26), (wide * .62, 34, 20), belly, 9, 5)
    m.tube([(128 + math.sin(a) * (wide - 6), 142 + 2 * math.cos(a), math.cos(a) * 32, 8) for a in (2 * math.pi * j / 10 for j in range(10))], SCARF, 4, 1.0, True)
    m.ball((128, 160, 36), (11, 15, 6), SCARF, 6, 3)
    m.ball((128, 165, 41), (6, 7, 2.5), PATCH, 5, 3)
    if not mole:  # the loot chest strapped on the back
        m.box((128, 160, -42), (60, 44, 36), '#8a5a30', 3)
        m.box((128, 144, -42), (62, 14, 38), '#a56e3a', 3)
        m.box((128, 160, -24), (12, 14, 4), GOLD, 0)
        m.tube([(96, 150, -22, 3), (128, 140, 8, 3), (160, 150, -22, 3)], '#4a3526', 4)
    m.part('head')
    head = m.egg((128, 106, 20), (32 if mole else 28, 30, 32), fur, 11, 6)
    if mole:
        m.ball((128, 116, 52), (17, 14, 14), pink, 9, 5)  # the big pink nose
        for i in range(8):
            a = i * math.pi / 4
            m.ball((128 + math.cos(a) * 12, 116 + math.sin(a) * 10, 60), (3.4, 3.4, 5), '#e07888', 4, 3)
        m.lathe(128, [(70, 30), (76, 36), (88, 38)], '#f4c542', 12, 14, 0.95)  # miner's helmet
        m.ball((128, 74, 46), (12, 11, 8), '#fff2a8', 7, 4)  # lamp
        m.ball((128, 74, 52), (7, 6, 4), WHITE, 6, 3)
    else:
        m.ball((128, 112, 48), (13, 11, 12), '#f2a0a8', 8, 4)
        m.ball((128, 124, 50), (7, 9, 4), WHITE, 6, 3)  # buck teeth
        m.box((128, 128, 50), (12, 10, 4), WHITE, 1)
        for s in (-1, 1):
            m.ball((128 + s * 30, 78, 12), (18, 22, 6), '#c7a9a0', 8, 4)
            m.ball((128 + s * 30, 80, 15), (12, 15, 3), pink, 7, 3)
    for s in (-1, 1):
        p = head.front(128 + s * 14, 98, 0)
        r = 7 if mole else 10
        m.ball(p, (r, r + 1, 5), WHITE, 7, 4)
        m.ball((p[0] - s * 1, p[1] + 1, p[2] + 3), (3.4, 4.6, 2.6), INK, 5, 3)
        m.box((p[0] + s * 2, p[1] - 9, p[2] + 4), (26, 8, 8), INK, 0, (0, 0, -s * 24))
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        big = 1.4 if mole else 1.0
        m.tube([(128 + s * 42, 156, 8, 12 * big), (128 + s * 58, 182, 14, 10 * big), (128 + s * 66, 204, 20, 9 * big)], fur_dk, 6)
        m.ball((128 + s * 68, 210, 22), (11 * big, 10 * big, 10), fur_dk, 7, 4)
        for t in (-1, 0, 1):
            m.tube([(128 + s * 68 + t * 5, 212, 26, 3.4), (128 + s * 70 + t * 8, 226, 34, 1.6)], '#e8dcc4', 4)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        x = 128 + s * 20
        m.tube([(x, 200, 4, 12), (x, 226, 12, 10)], fur_dk, 6)
        m.ball((x + s, 238, 22), (14, 9, 20), pink if not mole else fur_dk, 7, 4)
    m.part('tail')
    m.tube([(128, 196, -26, 8), (128, 216, -62, 6), (128 + (14 if mole else 22), 232, -96, 3)] if not mole else [(128, 196, -26, 7), (128, 212, -50, 5), (128, 222, -66, 2.6)], pink, 5)
    return m


def clips(mole):
    def idle(p):
        return dict(body=(sw(p, 2), sw(p, 2, .2), 0, 0, 0, -0.5 - 0.5 * sw(p, 1, .25)), head=(sw(p, 5, .1), sw(p, 3), sw(p, 12)),
                    arm_l=(sw(p, 6, .2), sw(p, 5, .2), 0), arm_r=(sw(p, 6, .7), sw(p, 5, .7), 0), tail=(0, 0, sw(p, 16, .3)))

    def scuttle(k, lean):
        def f(p):
            s = sw(p, 1)
            return dict(body=(lean, sw(p, 5 * k), sw(p, 7 * k), 0, 0, 2.5 * k * abs(sw(p, 1, .25))), head=(-lean * .6, -sw(p, 3 * k), -sw(p, 6 * k)),
                        leg_l=(s * 46 * k, 0, 0, 0, 0, max(0.0, s) * 3), leg_r=(-s * 46 * k, 0, 0, 0, 0, max(0.0, -s) * 3),
                        arm_l=(-s * 44 * k, 14, 0), arm_r=(s * 44 * k, -14, 0), tail=(0, 0, sw(p, 28, .25) * k))
        return f
    hit = once(10, [
        (0, dict(body=(0, 0, 0))),
        (2, dict(body=(-26, 0, 8, 0, 0, 3), head=(-38, 0, 12), arm_l=(0, 100, 0), arm_r=(0, -100, 0), leg_l=(-20, 0, 0), leg_r=(-20, 0, 0), tail=(0, 0, 40))),
        (5, dict(body=(14, 0, -4), head=(20, 0, -8), arm_l=(0, 36, 0), arm_r=(0, -36, 0), tail=(0, 0, -20))),
        (10, dict(body=(0, 0, 0))),
    ])

    def dizzy(p):
        return dict(body=(sw(p, 10), sw(p, 12, .25), sw(p, 9, .5), 0, 0, -1), head=(sw(p, 22), sw(p, 22, .25), sw(p, 30, .5)),
                    arm_l=(sw(p, 24), 20 + sw(p, 14, .3), 0), arm_r=(sw(p, 24, .5), -20 + sw(p, 14, .8), 0), leg_l=(sw(p, 14), 0, 0), leg_r=(sw(p, 14, .5), 0, 0), tail=(0, 0, sw(p, 40)))
    defeat = once(24, [
        (0, dict(body=(0, 0, 0))),
        (3, dict(body=(-34, 0, 14, 0, 0, 6), head=(-34, 0, 20), arm_l=(30, 130, 0), arm_r=(30, -120, 0), leg_l=(-50, 0, 0), leg_r=(-26, 0, 0), tail=(0, 0, 60))),
        (9, dict(body=(-14, 16, -20, 0, 0, 3), head=(-10, 0, -24), arm_l=(-30, 80, 0), arm_r=(-30, -90, 0), leg_l=(-20, 0, 0), leg_r=(-55, 0, 0), tail=(0, 0, -50))),
        (16, dict(body=(-20, -10, 14, 0, 0, 3), head=(10, 0, 14), arm_l=(20, 110, 0), arm_r=(20, -100, 0), leg_l=(-45, 0, 0), leg_r=(-30, 0, 0), tail=(0, 0, 40))),
        (24, dict(body=(-22, 0, 0, 0, 0, 1), head=(24, 0, 6), arm_l=(10, 54, 0), arm_r=(10, -54, 0), leg_l=(-36, 0, 0), leg_r=(-34, 0, 0), tail=(0, 0, 0))),
    ])
    attack = once(18, [
        (0, dict(body=(0, 0, 0))),
        (5, dict(body=(-14, 0, 14), head=(-14, 0, 0), arm_l=(-40, 60, 0), arm_r=(-60, -150, 0), leg_l=(10, 0, 0), leg_r=(-10, 0, 0), tail=(0, 0, 30))),
        (9, dict(body=(26, 0, -18, 0, 0, 2), head=(20, 0, 8), arm_r=(70, -30, 0), arm_l=(40, 30, 0), tail=(0, 0, -30))),
        (18, dict(body=(0, 0, 0))),
    ])
    out = {'idle': cycle(36, 3, idle), 'walk': cycle(14, 2, scuttle(1.0, 6)), 'run': cycle(10, 2, scuttle(1.4, 16)), 'hit': hit,
           'dizzy': cycle(28, 2, dizzy), 'defeat': defeat, 'attack': attack}
    # Up out of its hole: starts far down with its arms up, overshoots, settles. (Squash and the hole's soil are the stage's.)
    out['pop'] = once(14, [
        (0, dict(body=(0, 0, 0, 0, 0, -60), head=(-20, 0, 0), arm_l=(0, 120, 0), arm_r=(0, -120, 0))),
        (5, dict(body=(-10, 0, 0, 0, 0, 7), head=(-8, 0, 0), arm_l=(0, 90, 0), arm_r=(0, -90, 0))),
        (8, dict(body=(8, 0, 0, 0, 0, -2), head=(6, 0, 0), arm_l=(0, 40, 0), arm_r=(0, -40, 0))),
        (14, dict(body=(0, 0, 0))),
    ])
    return out
