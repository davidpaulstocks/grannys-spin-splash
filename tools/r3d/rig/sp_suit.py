"""Major Nobody, the sneak: a space suit that went for a walk with nobody in it, two eyes lit in the dark of its helmet. Run: blender -b --python sp_suit.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from space_plan import *  # noqa: E402,F403

VISOR, EYE_, PIPE = '#241b52~wet', '#ffe45c', '#ff8a3d'
BONES = {
    'body': ((128, 200, 0), (128, 150, 0), None),
    'top': ((128, 118, 0), (128, 60, 0), 'body'),
    'arm_l': ((82, 140, 4), (40, 160, 20), 'body'),
    'arm_r': ((174, 140, 4), (216, 160, 20), 'body'),
    'leg_l': ((106, 190, 0), (98, 230, 6), 'body'),
    'leg_r': ((150, 190, 0), (158, 230, 6), 'body'),
    'tail': ((158, 186, 30), (208, 214, 40), 'body'),
}


def build():
    m = BossModel('sp_suit')
    m.part('body')
    m.lathe(128, [(116, 0), (117, 30), (126, 46), (150, 52), (172, 48), (178, 50), (196, 46), (206, 32), (208, 0)], lambda i, j: PIPE if i == 4 else SUIT, 13, 0, 0.84)
    m.box((128, 146, -44), (72, 66, 28), SUIT_DK, 7)
    m.box((128, 162, 42), (40, 24, 10), HULL, 3)
    for k in range(3):
        m.ball((116 + k * 12, 160, 48), 4, ('#ff5a6e~wet', '#ffd23c~wet', '#4fd8ff~wet')[k], 5, 3)
    band(m, 128, 122, 0, 38, 0.86, 1.05)
    m.part('top')
    bowl = m.egg((128, 74, 0), (56, 50, 50), SUIT, 12, 8)
    m.ball((128, 76, 14), (47, 38, 41), VISOR, 12, 6)
    m.tube([(128 + math.sin(a) * 47, 76 - math.cos(a) * 39, 26 - abs(math.sin(a)) * 6, 5.4) for a in (TAU * j / 12 for j in range(12))], BRASS, 5, 1.0, True)
    for s in (-1, 1):  # what looks out: two slants of light
        X = lambda d: 128 + s * d
        m.raw([(X(6), 82, 54), (X(40), 62, 44), (X(38), 82, 47), (X(24), 92, 52), (X(22), 80, 60)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)], EYE_)
        m.ball((X(21), 81, 58), (4.4, 6.4, 3), INK, 6, 3)
        m.ball((X(56), 78, 0), (9, 16, 16), PIPE, 7, 4)
    m.tube(spline([(104, 102, 47, 2.4), (116, 98, 53, 2.6), (128, 104, 54, 2.6), (140, 98, 53, 2.6), (152, 102, 47, 2.4)], 6), EYE_, 4)
    m.tube(spline([(90, 58, 40, 2), (98, 48, 41, 4.4), (110, 43, 41, 2)], 3), '#8f86e0', 4)
    m.box((128, 26, 8), (22, 12, 20), HULL, 3)  # the lamp on its brow
    m.ball((128, 26, 19), (9, 6, 5), '#fff6b0', 7, 3)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # held up like a ghost's
        m.tube([(X(44), 136, 2, 16), (X(66), 146, 14, 15), (X(84), 134, 34, 13)], SUIT, 7)
        m.tube([(X(72), 143, 22, 15.6), (X(77), 139, 27, 15.2)], PIPE, 7)
        m.ball((X(88), 130, 40), (15, 14, 13), HULL_DK, 7, 4)
        for d in (-1, 0, 1):
            m.tube([(X(88) + d * 9, 134, 46, 5.6), (X(88) + d * 11, 148, 54, 5)], HULL_DK, 5)
        m.part(f'leg_{n}')
        m.tube([(X(22), 188, 0, 19), (X(28), 212, 3, 17), (X(30), 226, 4, 17)], SUIT, 7)
        m.tube([(X(28), 209, 3, 18.6), (X(29), 215, 3, 18.6)], PIPE, 7)
        moonboot(m, X(31), 243, 6, s, 1.1, HULL)
    m.part('tail')  # the hose it pulled out of the ship
    m.tube(spline([(152, 184, 34, 6), (180, 190, 40, 6), (190, 214, 42, 5.4), (214, 210, 40, 5.4), (222, 190, 38, 5)], 8), lambda i, j: PIPE if i % 2 else HULL, 5)
    m.ball((223, 186, 38), (8, 7, 8), BRASS, 6, 3)
    return m


def haunt(p, busy):
    k = (0.8, 1.3, 1.3)[busy]
    return dict(tail=(bend(p, 10 * k), bend(p, 16 * k, .2), bend(p, 12 * k, .4)), top=(bend(p, 5 * k, .3), bend(p, 14 * k, .1), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=8, lean=2, tail=0, own=haunt))
