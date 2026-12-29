"""The Baron's two crows share this body: a dark bird, wings up."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from singer import *  # noqa: E402,F403

COAL, COAL_DK, SHEEN, BILL = '#4a5070', '#353a57', '#6a7298', '#8b93ad'


def crow(ident, y=0.0, k=1.0, open_=True):
    m = Singer(ident).part('body')
    P = lambda x, py, z: (128 + (x - 128) * k, y + py * k, z * k)
    m.egg(P(128, 150, -8), (38 * k, 38 * k, 56 * k), COAL, 14, 6)
    head = m.egg(P(128, 118, 40), (32 * k, 30 * k, 32 * k), COAL, 12, 6)
    m.plate([P(112, 150, -56), P(144, 150, -56), P(166, 160, -108), P(128, 168, -112), P(90, 160, -108)], 9 * k, COAL_DK, 0)
    top = [P(128, 122, 62), P(128, 122, 90), P(128, 134, 112)]
    m.tube([(*p, r * k) for p, r in zip(top, (15, 11, 3))], BILL, 7)
    if open_:
        m.tube([(*p, r * k) for p, r in zip((P(128, 136, 60), P(128, 146, 82), P(128, 158, 96)), (11, 8, 3))], BILL, 6)
        m.ball(P(128, 136, 74), (8 * k, 5 * k, 14 * k), '#e0504c', 6, 4)
    for s in (-1, 1):
        p = head.front(128 + s * 15 * k, y + 110 * k, -2 * k)
        m.ball(p, (10 * k, 10 * k, 5 * k), '#ffe35c', 8, 4)
        m.ball((p[0] - s * 1.5 * k, p[1] + k, p[2] + 4 * k), (4 * k, 5 * k, 3 * k), INK, 6, 3)
        m.box((p[0], p[1] - 9 * k, p[2] + 3 * k), (25 * k, 7 * k, 9 * k), COAL_DK, 0, (0, 0, s * -24))
        m.tube([P(128 + s * 10, 96, 34) + (6 * k,), P(128 + s * 5, 82, 20) + (2 * k,)], COAL_DK, 4)
        for t in (-1, 0, 1):
            m.tube([P(128 + s * 18, 184, 6) + (5 * k,), P(128 + s * 18 + t * 9, 200, 22 - abs(t) * 6) + (2.6 * k,)], BILL, 4)
    for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
        m.limb(n, *P(128 + s * 26, 136, -8))
        m.tube([(*P(128 + s * a, b, c), r * k) for a, b, c, r in spline([(22, 138, -6, 19), (62, 96, -16, 25), (92, 60, -24, 20)], 4)], SHEEN, 8, 0.4)
        for i in range(5):
            a, b = 64 + i * 9, 92 - i * 12
            m.tube([P(128 + s * a, b, -20) + (10 * k,), P(128 + s * (a + 32 - i * 5), b + 32 - i * 21, -28) + (4.2 * k,)],
                   COAL_DK if i % 2 else COAL, 5, 0.5)
    m.part('body')
    return m, P
