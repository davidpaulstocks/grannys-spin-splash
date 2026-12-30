"""Neon Moth: it chewed through the alley's sign and wears the tubes for wings. A plump plum body, bent neon wings (pink, gold, mint) that beat in every clip, bulbs for feelers. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bowlkit import *  # noqa: E402,F403

FUR, FUR_DK, RUFF = '#9068b4', '#6a4790', '#f3dfc8'
PINK_N, GOLD_N, MINT_N, PANE = '#ff86bd', '#ffdc5e', '#86ffd6', '#6a63b8'
BONES = {
    'body': bone((128, 148, 0), (128, 110, 0)),
    'head': bone((128, 116, 8), (128, 76, 18), 'body'),
    'tail': bone((128, 164, -6), (128, 222, -26), 'body'),
    'wing_l': bone((108, 130, -10), (24, 70, -16), 'body'),
    'wing_r': bone((148, 130, -10), (232, 70, -16), 'body'),
    'hind_l': bone((110, 150, -12), (52, 206, -18), 'body'),
    'hind_r': bone((146, 150, -12), (204, 206, -18), 'body'),
}


def tube_wing(m, s, pts, col, inner, spot):
    """A pane edged with a lit tube, a second tube inside it and a round bulb."""
    cx = sum(p[0] for p in pts) / len(pts)
    cy = sum(p[1] for p in pts) / len(pts)
    x = lambda v: 128 + s * v  # noqa: E731
    m.ball((x(cx), cy, -15), (max(abs(p[0] - cx) for p in pts) * .84, max(abs(p[1] - cy) for p in pts) * .84, 3), PANE, 9, 3)
    m.tube([(x(a), b, -12, 7) for a, b in pts], col, 5, 1.0, True)
    m.tube([(x(cx + (a - cx) * .52), cy + (b - cy) * .52, -10, 4.2) for a, b in pts], inner, 4, 1.0, True)
    m.ball((x(cx), cy, -8), (spot, spot, 5), CREAM, 7, 4)


def build():
    m = BossModel('neon_moth')
    m.part('body')
    m.egg((128, 146, 0), (28, 30, 26), FUR, 11, 6)
    for i in range(9):  # a ruff of fur
        a = 2 * math.pi * i / 9
        m.ball((128 + math.sin(a) * 25, 124 + 3 * math.cos(a), math.cos(a) * 22 + 2), (11, 11, 10), RUFF, 6, 3)
    bow(m, 128, 140, 28, 1.05)
    for s in (-1, 1):
        for k in (0, 1):
            m.tube([(128 + s * 16, 156 + k * 8, 20, 3), (128 + s * (30 - k * 8), 170 + k * 8, 30, 2.6), (128 + s * (24 - k * 8), 184 + k * 6, 28, 2)], INK, 4)
    m.part('head')
    head = m.egg((128, 96, 14), (34, 31, 30), FUR, 12, 7)
    eyes(m, head, 92, 17, 15, white='#fff3b8', look=(0, 3))
    sneer(m, head, 128, 114, 14, 7, 3)
    for s in (-1, 1):
        m.tube([(128 + s * 10, 70, 16, 3), (128 + s * 20, 46, 20, 2.6), (128 + s * 38, 34, 22, 2.6)], INK, 4)
        m.ball((128 + s * 42, 32, 22), (8.5, 8.5, 8.5), GOLD_N, 8, 5)
    m.part('tail')
    for i, (y, r) in enumerate(((174, 24), (192, 20), (208, 14), (220, 8))):
        m.egg((128, y, -10 - i * 5), (r, 13, r * .95), RUFF if i % 2 else FUR_DK, 10, 4)
    for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
        m.part(n)
        tube_wing(m, s, [(24, 126), (34, 92), (66, 52), (100, 44), (112, 66), (100, 104), (68, 132)], PINK_N, GOLD_N, 9)
    for s, n in ((-1, 'hind_l'), (1, 'hind_r')):
        m.part(n)
        tube_wing(m, s, [(20, 146), (54, 142), (82, 160), (86, 192), (68, 212), (42, 196)], MINT_N, PINK_N, 7)
    return m


def clips():
    def beat(p, times, a, sweep=0):
        w = sw(p * times, a)
        h = sw(p * times, a * .8, -.12)
        return dict(wing_l=(sweep, 0, w), wing_r=(sweep, 0, -w), hind_l=(sweep, 0, h), hind_r=(sweep, 0, -h))

    def idle(p):  # it hangs and dips, wings opening and closing like a slow sign
        d = beat(p, 2, 42)
        d.update(body=(sw(p, 4), sw(p, 7), 0, 0, 0, 3 * sw(p * 2, 1, .25)), head=(sw(p, 5, .3), sw(p, 8, .2), sw(p, 12)), tail=(sw(p * 2, 12, .3), sw(p, 10), 0))
        return d

    def fly(p):  # a moth's flight: jerky, tipping side to side
        d = beat(p, 3, 52, 6)
        d.update(body=(14, sw(p, 16), sw(p, 8, .25), 2.5 * sw(p, 1, .25), 0, 5 * sw(p * 3, .5, .3) + 3 * sw(p, 1, .1)), head=(-10, -sw(p, 9), 0), tail=(-24 + sw(p * 3, 10), sw(p, 14, .4), 0))
        return d

    def dizzy(p):
        d = beat(p, 2, 26)
        d.update(body=(sw(p, 16), sw(p, 24, .25), sw(p, 24, .5), 0, 0, 2 * sw(p, 1)), head=(sw(p, 24), sw(p, 26, .25), 0), tail=(sw(p, 30), sw(p, 30, .25), 0))
        return d
    limbs = dict(head=(-40, 14, 0), tail=(54, 0, 0), wing_l=(0, 34, 60), wing_r=(0, -34, -60), hind_l=(0, -30, 50), hind_r=(0, 30, -50))
    attack = once(18, [
        (0, dict(body=(0, 0, 0))),
        (6, dict(body=(-28, 0, 0, 0, 3, 5), head=(-10, 0, 0), wing_l=(0, 20, 70), wing_r=(0, -20, -70), hind_l=(0, 0, 50), hind_r=(0, 0, -50), tail=(-30, 0, 0))),
        (9, dict(body=(40, 0, 0, 0, -6, -2), head=(10, 0, 0), wing_l=(0, -10, -40), wing_r=(0, 10, 40), hind_l=(0, 0, -30), hind_r=(0, 0, 30), tail=(50, 0, 0))),
        (18, dict(body=(0, 0, 0))),
    ])
    # Its tubes short out: it drops in a flat spin, wings shut.
    defeat = once(24, [
        (0, dict(body=(0, 0, 0))),
        (3, dict(body=(-50, 0, 40, 0, 0, 8), **limbs)),
        (8, dict(body=(60, 20, 190, 0, 0, 5), head=(30, 0, 0), wing_l=(0, 0, 84), wing_r=(0, 0, -84), hind_l=(0, 0, 80), hind_r=(0, 0, -80), tail=(-40, 0, 0))),
        (14, dict(body=(80, -20, 340, 0, 0, 0), head=(-20, 0, 0), wing_l=(0, 30, 50), wing_r=(0, -30, -84), hind_l=(0, 0, 60), hind_r=(0, 0, -80), tail=(30, 0, 0))),
        (24, dict(body=(86, 0, 480, 0, 0, -3), head=(20, 0, 0), wing_l=(0, 0, 80), wing_r=(0, 0, -80), hind_l=(0, 0, 80), hind_r=(0, 0, -80), tail=(-20, 0, 0))),
    ])
    return {'idle': cycle(24, 1, idle), 'fly': cycle(18, 1, fly), 'hit': recoil(limbs), 'dizzy': cycle(24, 2, dizzy), 'defeat': defeat, 'attack': attack}


if __name__ == '__main__':
    build().export_rig(out(), BONES, clips())
