"""Scarf Snake: a long striped supporter's scarf that has learned to fly, with fringed jaws and a woolly tail. 8 bones in a chain."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403

WOOL_A, WOOL_B, LINING = '#ef5f96~fur', '#4aa6de~fur', '#b43c70'
N = 6
#: Its rest is a lazy S lying across the picture, the head at the left and nearest the eye.
LINE = spline([(74, 92, 26, 27), (108, 124, 8, 26), (142, 156, -4, 25), (176, 140, -12, 24), (200, 104, -18, 22), (226, 84, -22, 19)], 18)
AT = [LINE[2 + i * 3][:3] for i in range(N)]
BONES = {
    'body': (AT[0], AT[1], None),
    'head': ((82, 98, 22), (40, 66, 34), 'body'),
    'jaw': ((74, 104, 26), (36, 112, 40), 'head'),
    **{f't{i}': (AT[i], AT[i + 1] if i < N - 1 else LINE[-1][:3], 'body' if i == 1 else f't{i - 1}') for i in range(1, N)},
}


def ribbon(m, pts, colour):
    """A thick flat length of knitting."""
    m.tube(pts, colour, 8, 0.36)


def build():
    m = BossModel('st_scarf')
    col = lambda i, j: WOOL_B if i % 2 else WOOL_A
    m.part('body')
    ribbon(m, LINE[1:6], col)
    for i in range(1, N):
        m.part(f't{i}')
        a = 2 + i * 3
        ribbon(m, LINE[a:min(len(LINE), a + 4)], col if i % 2 else (lambda i, j: WOOL_A if i % 2 else WOOL_B))
        if i == N - 1:  # the fringe
            for k in range(5):
                x, y, z, _ = LINE[-1]
                m.tube([(x, y + (k - 2) * 7, z, 4), (x + 10, y + (k - 2) * 9 - 4, z + 1, 4.2), (x + 21, y + (k - 2) * 10 - 2, z, 2)], CREAM, 5)
    m.part('head')
    on = m.egg((64, 78, 34), (42, 34, 34), WOOL_A, 13, 8)
    for k, (y, r) in enumerate(((60, 38), (96, 38))):
        m.lathe(64, [(y - 4, r - 5), (y + 4, r - 5)], WOOL_B, 13, 34, 0.82)
    cross_eyes(m, on, 72, 19, 11.5, 64)
    m.tube([(30, 92, 50, 4), (44, 100, 66, 5), (64, 103, 71, 5.4), (84, 100, 66, 5), (98, 92, 50, 4)], CREAM, 6)
    for k in range(5):  # fringed teeth
        x = 40 + k * 12
        z = 66 - abs(k - 2) * 4
        m.tube([(x, 102, z, 4.4), (x, 115, z + 1, 1)], TOOTH, 4)
    for s in (-1, 1):  # a bobble each side for ears
        m.ball((64 + s * 30, 48, 26), (12, 12, 12), CREAM, 8, 5)
    m.part('jaw')
    m.ball((64, 112, 38), (33, 14, 30), WOOL_B, 11, 6)
    m.ball((64, 105, 46), (27, 9, 24), LINING, 9, 4)
    m.tube([(64, 104, 52, 6), (64, 108, 74, 6), (58, 114, 88, 4)], '#ff9ab0', 6, 0.5)
    return m


def clips():
    def wave(p, k):
        out = {'jaw': (8 + sw(p, 8 * k, .2), 0, 0)}
        for i in range(1, N):
            out[f't{i}'] = (sw(p, 9 * k, -i * .14), sw(p, 15 * k, -i * .16), sw(p, 10 * k, -i * .14 + .2))
        return out
    snap = once(18, [
        (0, wave(0, 1)),
        (6, over(wave(.2, 1.7), dict(body=(-20, -8, 0, 4, 6, 3), head=(-24, 0, 0), jaw=(46, 0, 0)))),
        (9, over(wave(.6, 1.2), dict(body=(20, 6, 0, -3, -12, -2), head=(18, 0, 0), jaw=(-6, 0, 0)))),
        (18, wave(0, 1)),
    ])
    return flyers({}, wave, length=16, step=1, lean=8, bob=2.4, head=True, strike=snap, slow=24)


if __name__ == '__main__':
    done(build, BONES, clips())
