"""The slug body plan (Slug Thug, Snail Tank): a fat body lying along the depth axis, head raised toward the eye, three body bones that inch in a wave, two eye stalks. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403

BONES = {
    'tail': ((128, 214, -76), (128, 202, -34), None),
    'mid': ((128, 202, -34), (128, 186, 16), 'tail'),
    'front': ((128, 186, 16), (128, 152, 44), 'mid'),
    'head': ((128, 152, 44), (128, 102, 56), 'front'),
    'eye_l': ((112, 100, 52), (104, 58, 54), 'head'),
    'eye_r': ((144, 100, 52), (152, 58, 54), 'head'),
    'shell': ((128, 160, -20), (128, 100, -30), 'mid'),
}
SCARF, PATCH = '#7b3fa0', '#ff8a2b'


def build(v):
    snail = v == 'snail'
    m = RigModel(v)
    skin, belly, spot = ('#9bb26b', '#c9d89a', '#6f8a46') if snail else ('#7fbf6a', '#cfe8a8', '#4f9a45')
    m.part('tail')
    m.egg((128, 214, -66), (34, 22, 40), skin, 10, 5)
    m.egg((128, 224, -40), (36, 8, 50), belly, 10, 3)
    m.part('mid')
    m.egg((128, 196, -12), (46, 38, 50), skin, 11, 6)
    m.egg((128, 228, 0), (40, 9, 56), belly, 10, 3)
    for x, y, z in ((110, 176, -26), (150, 182, -8), (122, 178, 6)):
        m.ball((x, y, z), (8, 6, 8), spot, 6, 3)
    m.tube([(128 + math.sin(a) * 44, 178 + 2 * math.cos(a), 4 + math.cos(a) * 36, 8) for a in (2 * math.pi * j / 10 for j in range(10))], SCARF, 4, 1.0, True)
    m.ball((128, 196, 40), (12, 16, 6), SCARF, 6, 3)
    m.ball((128, 202, 45), (6, 7, 2.5), PATCH, 5, 3)
    m.part('front')
    m.egg((128, 168, 34), (38, 42, 34), skin, 11, 6)
    m.part('head')
    head = m.egg((128, 122, 52), (36, 34, 32), skin, 11, 6)
    for s in (-1, 1):
        p = head.front(128 + s * 17, 118, 0)
        m.ball(p, (11, 12, 6), WHITE, 7, 4)
        m.ball((p[0] - s * 1.5, p[1] + 2, p[2] + 4), (5, 6, 3), INK, 5, 3)
        m.box((p[0] + s * 1, p[1] - 12, p[2] + 6), (31, 10, 9), INK, 0, (0, 0, -s * 25))
    m.tube([(116, 142, 74, 3), (128, 146, 78, 3.4), (140, 142, 74, 3)], '#c44a5a', 4)
    if snail:
        pass
    else:  # flat cap and a toothpick
        m.lathe(128, [(94, 30), (88, 38), (80, 36), (74, 20)], '#6b5a48', 11, 52, 0.9)
        m.box((128, 96, 78), (60, 8, 28), '#4f4234', 2)
        m.tube([(146, 142, 76, 2), (176, 126, 92, 1.8)], '#d9b27c', 4)
    for s, n in ((-1, 'eye_l'), (1, 'eye_r')):
        m.part(n)
        m.tube([(128 + s * 16, 104, 52, 6), (128 + s * 22, 76, 54, 5)], skin, 6)
        m.ball((128 + s * 24, 66, 56), (13, 13, 12), WHITE, 8, 5)
        m.ball((128 + s * 24, 68, 66), (5.5, 6, 3.5), INK, 6, 3)
    m.part('shell')
    if snail:  # a saucepan for a helmet, dented, with a handle
        m.lathe(128, [(96, 14), (104, 36), (140, 54), (176, 58), (188, 52)], '#8e9aa8', 14, -26, 1.0)
        m.lathe(128, [(176, 58), (184, 62)], '#5d6975', 14, -26, 1.0)
        m.ball((140, 120, 26), (18, 14, 8), '#6f7b88', 7, 4)
        m.box((128, 150, -86), (16, 10, 40), '#4a4a52', 2)
        m.ball((118, 136, 12), (7, 7, 5), '#c9d2db', 6, 3)
    else:
        m.ball((128, 150, -34), (4, 4, 4), skin, 4, 3)
    return m


def clips(snail):
    amp = 1.0 if not snail else 0.7

    def inch(k, hop):
        def f(p):
            w = sw(p, 1)
            return dict(tail=(sw(p, 8 * k, .5), 0, 0, 0, sw(p, 3 * k, .5), 0), mid=(sw(p, 10 * k, .25), sw(p, 3 * k), 0, 0, 0, abs(w) * hop),
                        front=(sw(p, 14 * k), sw(p, 4 * k, .5), sw(p, 4 * k), 0, sw(p, 2 * k), abs(sw(p, hop, .25))), head=(sw(p, 10 * k, -.2), sw(p, 6 * k), sw(p, 8 * k, .3)),
                        eye_l=(0, sw(p, 14, .2) + 8, 0), eye_r=(0, sw(p, 14, .6) - 8, 0), shell=(sw(p, 4 * k, .25), 0, 0))
        return f

    def idle(p):
        return dict(tail=(sw(p, 3, .5), 0, 0), mid=(sw(p, 2), 0, 0, 0, 0, -0.5 - 0.4 * sw(p, 1, .25)), front=(sw(p, 5, .1), 0, 0), head=(sw(p, 6, -.1), sw(p, 4), sw(p, 5, .3)),
                    eye_l=(sw(p, 8, .3), sw(p, 22, .2) + 6, 0), eye_r=(sw(p, 8, .5), sw(p, 22, .8) - 6, 0))
    hit = once(10, [
        (0, dict(mid=(0, 0, 0))),
        (2, dict(tail=(30, 0, 0), mid=(-20, 0, 0, 0, 0, 3), front=(-30, 0, 0), head=(-40, 0, 14), eye_l=(0, -50, 0), eye_r=(0, 50, 0))),
        (5, dict(tail=(-14, 0, 0), mid=(10, 0, 0), front=(18, 0, 0), head=(20, 0, -8), eye_l=(0, 30, 0), eye_r=(0, -30, 0))),
        (10, dict(mid=(0, 0, 0))),
    ])

    def dizzy(p):
        return dict(tail=(sw(p, 8, .5), sw(p, 10), 0), mid=(sw(p, 10), sw(p, 14, .25), sw(p, 10, .5)), front=(sw(p, 16, .25), sw(p, 16), 0), head=(sw(p, 24), sw(p, 24, .25), sw(p, 30, .5)),
                    eye_l=(sw(p, 20), sw(p, 50, .0) + 10, sw(p, 40, .25)), eye_r=(sw(p, 20, .5), sw(p, 50, .5) - 10, sw(p, 40, .75)))
    # Soaked: it curls into a ball and rolls off (the stage rolls it): all its parts curl in.
    defeat = once(24, [
        (0, dict(mid=(0, 0, 0))),
        (4, dict(tail=(60, 0, 0), mid=(-40, 0, 0, 0, 0, 4), front=(-60, 0, 0), head=(-60, 0, 20), eye_l=(0, 70, 0), eye_r=(0, -70, 0))),
        (12, dict(tail=(110, 0, 20), mid=(-50, 20, 0, 0, 0, 2), front=(-90, 0, 0), head=(-80, 0, -30), eye_l=(0, 100, 0), eye_r=(0, -100, 0))),
        (24, dict(tail=(130, 0, 0), mid=(-50, 0, 0), front=(-100, 0, 0), head=(-90, 0, 0), eye_l=(0, 120, 0), eye_r=(0, -120, 0))),
    ])
    attack = once(18, [
        (0, dict(mid=(0, 0, 0))),
        (6, dict(tail=(-18, 0, 0), mid=(14, 0, 0), front=(24, 0, 0, 0, 0, 0), head=(26, 0, 0), eye_l=(0, 40, 0), eye_r=(0, -40, 0))),
        (10, dict(tail=(24, 0, 0), mid=(-20, 0, 0, 0, 0, 4), front=(-40, 0, 0), head=(-50, 0, 0), eye_l=(0, -30, 0), eye_r=(0, 30, 0))),
        (18, dict(mid=(0, 0, 0))),
    ])
    return {'idle': cycle(36, 3, idle), 'walk': cycle(24, 2, inch(amp, 2.0)), 'run': cycle(14, 2, inch(amp * 1.4, 3.0)), 'hit': hit,
            'dizzy': cycle(28, 2, dizzy), 'defeat': defeat, 'attack': attack}
