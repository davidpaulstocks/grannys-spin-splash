"""Pea Whistle: the referee's own whistle gone wild, flapping its cord like wings, its pea rattling in its throat until it spits. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403

TIN, TIN_DK, TIN_LT, CORD = '#c3ccdc', '#8a96b4', '#e8eef7', '#ef5f96'
BONES = {
    'body': ((128, 146, 0), (128, 90, 0), None),
    'pea': ((128, 78, 10), (128, 60, 10), 'body'),
    'snout': ((128, 152, 40), (128, 156, 100), 'body'),
    'wing_l': ((72, 106, -10), (14, 60, -20), 'body'),
    'tipw_l': ((40, 74, -16), (6, 104, -20), 'wing_l'),
    'wing_r': ((184, 106, -10), (242, 60, -20), 'body'),
    'tipw_r': ((216, 74, -16), (250, 104, -20), 'wing_r'),
}


def build():
    m = BossModel('st_whistle')
    m.part('body')
    # The barrel lies across him: a drum on its side, with round cheeks each end.
    m.side_lathe(134, [(66, 0), (69, 36), (76, 50), (92, 57), (164, 57), (180, 50), (187, 36), (190, 0)], TIN, 14)
    for x in (92, 164):
        m.side_lathe(134, [(x - 4, 55), (x - 3, 60), (x + 3, 60), (x + 4, 55)], TIN_DK, 14)
    on = Barrel(134, 57)
    m.box((128, 82, 4), (52, 10, 40), INK, 2)  # the slot his pea shows through
    m.box((128, 79, 26), (62, 9, 8), TIN_LT, 1.5)
    cross_eyes(m, on, 112, 21, 14.5, tilt=22)
    for s in (-1, 1):
        m.ball((128 + s * 46, 146, 44), (13, 11, 7), '#ff9fb4', 8, 4)
        m.ball((128 + s * 62, 104, -8), (9, 9, 9), GOLD, 7, 5)
    m.part('pea')
    m.ball((128, 74, 8), (18, 18, 18), '#ff8a3d', 10, 7)
    m.ball((122, 67, 21), (4, 3, 2), '#ffd8b0', 5, 3)
    m.part('snout')
    # The mouthpiece is his mouth: a square trumpet toward the eye, dark inside.
    rows = []
    for z, w, h in ((40, 27, 20), (74, 25, 17), (92, 30, 21), (100, 30, 21), (100, 22, 13), (72, 18, 9)):
        c = 5
        ring = [(-w + c, -h), (w - c, -h), (w, -h + c), (w, h - c), (w - c, h), (-w + c, h), (-w, h - c), (-w, -h + c)]
        rows.append([(128 + x, 156 + y, z) for x, y in ring])
    m.rings(rows, lambda i, j: MOUTH if i >= 4 else (TIN_LT if j == 0 else (TIN_DK if j in (3, 4, 5) else TIN)))
    for x in (114, 128, 142):
        m.box((x, 146, 97), (10, 8, 5), TOOTH, 0)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda x: 128 + s * x
        m.part(f'wing_{n}')
        m.tube([(X(62), 104, -8, 5), (X(78), 84, -12, 5.4), (X(96), 70, -16, 5.4)], CORD, 6)
        m.tube([(X(64), 112, -10, 4.6), (X(82), 114, -14, 5), (X(100), 106, -17, 5)], CREAM, 6)
        m.part(f'tipw_{n}')
        m.tube(spline([(X(94), 71, -16, 5.4), (X(114), 74, -18, 5.4), (X(119), 98, -20, 5.4), (X(98), 107, -17, 5)], 5), lambda i, j: CREAM if i % 2 else CORD, 6)
        for k in range(3):  # ragged feathers of cord
            m.tube([(X(98 + k * 8), 105 - k * 3, -18, 4), (X(100 + k * 10), 126 - k * 6, -20, 1.6)], CORD, 4)
    m.part('body')
    for i in range(5):  # what is left of the cord hangs below
        m.tube([(128, 188 + i * 9, -4 + (i % 2) * 6, 6), (128 + (8 if i % 2 else -8), 193 + i * 9, 0, 6)], CREAM if i % 2 else CORD, 5)
    m.ball((128, 238, 0), (10, 10, 10), GOLD, 8, 5)
    return m


class Barrel:
    """The front of the lying drum, read as a face is."""

    def __init__(self, cy, r):
        self.cy, self.r = cy, r

    def front(self, x, y, out=0.0):
        d = min(self.r, abs(y - self.cy))
        return (x, y, math.sqrt(self.r ** 2 - d * d) + out)


def clips():
    def beat(p, k):
        w = sw(p, 34 * k)
        t = sw(p, 34 * k, -.18)
        return dict(wing_l=(0, w, 0), tipw_l=(0, t, 0), wing_r=(0, -w, 0), tipw_r=(0, -t, 0),
                    pea=(0, 0, 0, sw(p, 3.4 * k), 0, abs(sw(p, 2.6 * k, .1))))
    spit = once(18, [
        (0, beat(0, 1)),
        (4, over(beat(.2, 1.4), dict(body=(-20, 0, 0, 0, 2, 2), snout=(-10, 0, 0, 0, 6, 0)))),
        (7, over(beat(.3, 1.8), dict(body=(-26, 0, 0, 0, 4, 3), snout=(-14, 0, 0, 0, 9, 0), pea=(0, 0, 0, 0, 0, 7)))),
        (9, over(beat(.75, 1.6), dict(body=(20, 0, 0, 0, -6, -1), snout=(4, 0, 0, 0, -5, 0), pea=(0, 0, 0, 0, 0, -5)))),
        (12, over(beat(.4, 1), dict(body=(8, 0, 0)))),
        (18, beat(0, 1)),
    ])
    c = flyers({}, beat, length=8, step=1, lean=9, bob=1.8, strike=spit, slow=16)
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
