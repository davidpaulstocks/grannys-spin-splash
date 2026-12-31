"""Flapjack, a flyer: a patched sail that slipped its ropes and took the yard along. Run: blender -b --python sh_sail.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ship_plan import *  # noqa: E402,F403

CLOTH, CLOTH_DK, CLOTH_LT = '#f4e2bc', '#d9b98a', '#fff6de'
BONES = {
    'body': ((128, 140, 0), (128, 90, 0), None),
    'top': ((128, 46, 0), (128, 20, 0), 'body'),
    'tail': ((128, 186, 14), (128, 230, 6), 'body'),
    'arm_l': ((36, 184, 6), (14, 226, 14), 'tail'),
    'arm_r': ((220, 184, 6), (242, 226, 14), 'tail'),
}
#: Half the sail's width by height, and how far the wind bellies it.
half = lambda y: 78 + 20 * ((y - 44) / 156)


def belly(x, y):
    u = (x - 128) / half(y)
    return 40 * math.sqrt(max(0, 1 - u * u * 0.94)) * math.sin(math.pi * min(1, max(0.04, (y - 40) / 178)) ** 0.9)


class Cloth:
    def front(self, x, y, out=0.0):
        return (x, y, belly(x, y) + out)


def sheet(m, ys, colour, thick=6.0):
    n = 9
    rows = []
    for y in ys:
        xs = [128 + half(y) * (2 * j / (n - 1) - 1) for j in range(n)]
        rows.append([(x, y, belly(x, y)) for x in xs] + [(x, y, belly(x, y) - thick) for x in reversed(xs)])
    m.rings(rows, lambda i, j: colour(i, j) if j < n - 1 else CLOTH_DK)


def patch(m, x, y, w, h, colour, a):
    """A cloth patch with stitches at its corners."""
    c, s = math.cos(a), math.sin(a)
    q = lambda u, v, out=1.6: Cloth().front(x + u * w * c - v * h * s, y + u * w * s + v * h * c, out)
    g = [[q(u, v) for u in (-1, 0, 1)] for v in (-1, 0, 1)]
    m.raw([p for r in g for p in r], [(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in (0, 1) for j in (0, 1)], colour)
    for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        m.tube([(*q(u * .75, v * .75, 2.4), 1.8), (*q(u * 1.25, v * 1.25, 2.4), 1.8)], '#6b3d2c', 3)


def build():
    m = BossModel('sh_sail')
    m.part('body')
    sheet(m, [44, 66, 92, 118, 144, 170, 190], lambda i, j: CLOTH_LT if j in (3, 4) else CLOTH if j in (2, 5, 1, 6) else '#ead2a4')
    on = Cloth()
    eyes(m, 128, 106, 41, 27, 21, tilt=26)
    grin(m, on, 128, 150, 42, 24, 6, 1.6, 0.14)
    patch(m, 66, 146, 14, 12, '#ff6ba8', 0.2)
    patch(m, 190, 84, 13, 14, '#2fb7a8', -0.25)
    bandana(m, 128, 70, 6, 58, 34, 8, 40, 1)
    m.part('top')  # the yard
    m.tube([(20, 40, -4, 5), (40, 40, -4, 7), (128, 38, -4, 9), (216, 40, -4, 7), (236, 40, -4, 5)], WOOD_, 7)
    for x in (20, 236):
        m.ball((x, 40, -4), (7, 7, 7), GOLD_, 6, 4)
    for k in range(7):
        x = 50 + k * 26
        m.tube([(x + math.sin(a) * 2, 40 + math.cos(a) * 10, -4 + math.sin(a) * 10, 2.6) for a in (TAU * j / 7 for j in range(7))], ROPE_, 4, 1.0, True)
    m.part('tail')
    sheet(m, [186, 200, 208], lambda i, j: CLOTH_DK if i else CLOTH)
    for k in range(7):  # the torn hem
        x = 128 + half(206) * ((k + 0.5) / 7 * 2 - 1)
        z = belly(x, 206) - 3
        w = 13.4
        d = (26, 14, 32, 18, 30, 12, 24)[k]
        m.raw([(x - w, 205, z + 3), (x + w, 205, z + 3), (x + w, 205, z - 3), (x - w, 205, z - 3), (x + (k % 3 - 1) * 4, 208 + d, z)], [(0, 1, 2, 3), (0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)], CLOTH_DK if k % 2 else CLOTH)
    for s, n in ((-1, 'l'), (1, 'r')):  # the sheets, a monkey's fist on each end
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube(spline([(X(94), 190, 8, 4), (X(108), 200, 14, 4), (X(104), 218, 20, 4), (X(112), 232, 20, 4)], 4), lambda i, j: ROPE_ if i % 2 else ROPE_DK, 5)
        m.ball((X(113), 236, 20), (12, 12, 12), ROPE_, 7, 5)
        for t in (0, 1.05, 2.1):
            m.tube([(X(113) + math.cos(a) * math.cos(t) * 12, 236 + math.sin(a) * 12, 20 + math.cos(a) * math.sin(t) * 12, 1.8) for a in (TAU * j / 8 for j in range(8))], ROPE_DK, 3, 1.0, True)
    return m


def billow(p, busy):
    k = (1, 1.5, 1.7)[busy]
    return dict(top=(bend(p, 5 * k, .2), bend(p, 4 * k), 0), tail=(bend(p, 15 * k), bend(p, 4), bend(p, 6, .2)), arm_l=(bend(2 * p, 14 * k), bend(p, 24 * k), 0), arm_r=(bend(2 * p, 14 * k, .3), bend(p, 24 * k, .3), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=6, tail=0, own=billow, over_the_top=0.8, throw=(
        dict(body=(-24, 0, 0, 0, 3, 2), tail=(-30, 0, 0), arm_l=(0, 70, 0), arm_r=(0, -70, 0)),
        dict(body=(26, 0, 0, 0, -7, 0), tail=(34, 0, 0), arm_l=(60, 0, 0), arm_r=(60, 0, 0)))))
