"""The Empty Umpire: Sir Howzat's spare coat, buttoned up round a pale blue nobody, one glove up: OUT! It drifts and flaps. 8 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_cricket import *  # noqa: E402,F403

COAT, COAT_DK, COAT_LT, GHOST, GLOVE_W = '#f1e4c4', '#c9b78f', '#fdf6e0', '#a5dcec', '#fdfbf4'
BONES = {
    'body': ((128, 140, 0), (128, 90, 0), None),
    'hat': ((128, 56, 0), (128, 20, 0), 'body'),
    'arm_l': ((82, 118, 0), (40, 146, 14), 'body'),
    'arm_r': ((174, 118, 0), (212, 92, 14), 'body'),
    'hand_r': ((212, 86, 16), (212, 40, 20), 'arm_r'),
    'skirt': ((128, 174, 0), (128, 216, 0), 'body'),
    'tail_l': ((104, 212, 0), (96, 250, -6), 'skirt'),
    'tail_r': ((152, 212, 0), (160, 250, -6), 'skirt'),
}


def build():
    m = BossModel('cr_coat')
    m.part('body')
    m.lathe(128, [(96, 0), (97, 30), (106, 46), (120, 50), (148, 44), (178, 46), (180, 0)], lambda i, j: COAT_LT if j in (0, 13) else COAT, 14, 0, 0.8)
    # Nobody inside: only a chilly blue haunt, cross at being woken.
    on = m.egg((128, 78, 2), (37, 34, 31), GHOST, 12, 7)
    cross_eyes(m, on, 73, 15.5, 12.5, tilt=23)
    grin(m, on, 128, 96, 19, 10, 3, 1.4)
    for s in (-1, 1):  # the great turned-up collar and the lapels
        X = lambda d: 128 + s * d
        m.plate([(X(0), 122, 41), (X(12), 104, 39), (X(42), 84, 22), (X(50), 104, 16), (X(30), 132, 38)][::s], 7, COAT_LT, 0)
    for y in (138, 156, 172):
        m.ball((128, y, 37), (5.4, 5.4, 4), INK, 7, 3)
    m.tube([(128 + math.sin(a) * 48, 170 + 3 * math.cos(a), math.cos(a) * 39, 7) for a in (TURN * j / 14 for j in range(12))], lambda i, j: CLUB if i % 2 else CLUB_LT, 5, 1.0, True)
    for d in (-1, 1):  # the bowlers' jumpers, tied round his middle
        m.tube([(146 + d * 3, 172, 40, 6), (146 + d * 10, 190, 43, 8), (146 + d * 13, 206, 40, 7)], CLUB if d > 0 else CLUB_LT, 5, 0.5)
    m.part('hat')
    cap(m, 128, 54, 0, 37, 0.7)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        X = lambda d: 128 + s * d
        m.part(n)
        if s < 0:
            m.tube([(X(44), 116, 0, 15), (X(68), 136, 10, 16), (X(86), 152, 18, 18)], COAT, 7)
            m.ball((X(90), 158, 21), (13, 12, 13), GLOVE_W, 8, 5)
            for k in range(3):
                m.tube([(X(92 + k * 3), 162 + k * 1, 26 - k * 9, 5), (X(96 + k * 3), 174, 30 - k * 10, 4)], GLOVE_W, 5)
        else:
            m.tube([(X(44), 116, 0, 15), (X(70), 122, 10, 16), (X(83), 106, 14, 16.5), (X(84), 94, 15, 18)], COAT, 7)
            m.tube([(X(84), 96, 15, 19.5), (X(84), 91, 15, 19.5)], COAT_DK, 7)
    m.part('hand_r')
    m.ball((212, 74, 17), (18, 17, 14), GLOVE_W, 10, 6)
    m.tube([(203, 68, 18, 7.6), (202, 48, 19, 7.4), (202, 28, 21, 7)], GLOVE_W, 7)
    for k in range(3):
        m.ball((214 + k * 7, 66 + k * 3, 27), (5.4, 8, 6), GLOVE_W, 6, 4)
    m.tube([(200, 82, 28, 6), (214, 81, 33, 5.6), (222, 78, 32, 5)], GLOVE_W, 6)
    for k in range(3):  # stitching on the back of a glove
        m.tube([(206 + k * 6, 88, 28, 1.3), (207 + k * 5, 78, 32, 1.3)], INK, 3)
    m.part('skirt')
    m.lathe(128, [(172, 0), (174, 44), (190, 50), (214, 54), (218, 0)], lambda i, j: COAT_DK if j in (6, 7) else COAT, 14, 0, 0.8)
    for s, n in ((-1, 'tail_l'), (1, 'tail_r')):
        m.part(n)
        for k, a in enumerate((18, 52, 90, 140)):
            t = math.radians(a) * s
            x, z = 128 + math.sin(t) * 40, math.cos(t) * 31
            m.tube([(x, 206, z, 15), (x + s * 3, 228, z - 2, 12), (x + s * (8 - k), 250 - (k % 2) * 8, z - 8, 2)], COAT if k % 2 else COAT_LT, 5, 0.6)
    return m


def clips():
    def drift(p, k):
        return dict(arm_l=(sw(p, 8 * k, .1), 8 + sw(p, 14 * k), 0), arm_r=(sw(p, 5 * k), -4 + sw(p, 7 * k, .3), 0), hand_r=(sw(p, 5 * k), sw(p, 15 * k, .1), 0),
                    hat=(sw(p, 5 * k, .2), sw(p, 5 * k, .3), 0, 0, 0, 0.8 + sw(p, 1.2 * k, .2)),
                    skirt=(7 + sw(p, 8 * k, -.1), sw(p, 6 * k, -.1), sw(p, 7 * k)), tail_l=(9 + sw(p, 17 * k, -.25), sw(p, 10 * k, -.2), 0), tail_r=(9 + sw(p, 17 * k, -.45), sw(p, 10 * k, -.4), 0))
    point = once(18, [
        (0, drift(0, 1)),
        (6, over(drift(0, 1), dict(body=(-20, 0, 26, 0, 3, 2), arm_r=(-60, -20, 0), hand_r=(-20, 0, 0), arm_l=(0, 50, 0), hat=(-8, 0, 0, 0, 0, 2)))),
        (9, over(drift(0, 1), dict(body=(20, 0, -24, 0, -7, 0), arm_r=(80, 20, 0), hand_r=(24, 0, 0), arm_l=(-40, 20, 0), hat=(-14, 0, 0, 0, 0, 6), skirt=(26, 0, 0), tail_l=(30, 0, 0), tail_r=(30, 0, 0)))),
        (13, over(drift(0, 1), dict(body=(8, 0, -8, 0, -3, 0), arm_r=(36, 8, 0)))),
        (18, drift(0, 1)),
    ])
    c = flyers({}, drift, length=20, step=2, lean=14, bob=2.6, strike=point, slow=32)
    for f, up, spin in ((3, 8, 60), (8, 18, 190), (16, 14, 330), (24, 4, 400)):  # the hat goes one way, the coat crumples
        c['defeat'][1][f]['hat'] = ((0, spin * 0.5, spin), (spin * 0.03, 0, up))
        c['defeat'][1][f]['skirt'] = ((min(70, f * 4), 0, 0), (0, 0, 0))
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
