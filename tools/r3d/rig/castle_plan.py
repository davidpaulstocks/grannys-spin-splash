"""What Sir Clank-a-lot's Rusty Round Table share (docs/WORLD_CASTLE_2026-12-30.md): a torn quartered tabard, crimson and gold, worn at the neck with
a brass boss, the V brow, pointed iron shoes, rivets and stone. Eyes, teeth, limbs and the bending clips are the Office's plan (office_plan.py); the
open grin is the Stadium's. Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403
from bosskit_b import BossModel, Face  # noqa: E402,F401
from a_stadium import grin, spike  # noqa: E402,F401

CRIM, CRIM_DK, CRIM_LT, TRIM, TRIM_DK = '#c8324a', '#8f1f3c', '#e25a66', '#ffc94f', '#d8932a'
STEEL, STEEL_DK, STEEL_LT = '#a9b6d2~wet', '#6b789e~wet', '#d5def0~wet'
BRASS, BRASS_DK = '#ffce4f~gold', '#d1912c~gold'
STONE, STONE_DK, STONE_LT = '#a7a0bd', '#7b7298', '#c9c3d8'
DARK, GUM = '#38204a', '#7a2440'
TAU = 2 * math.pi


def tabard(m, x, y, z, r, drop, depth=0.85, w=None, band=True):
    """The crew's mark: a rolled crimson collar and a quartered bib, crimson and gold, torn into three tails, with a brass boss."""
    if band:
        m.tube([(x + math.sin(a) * r, y + 2 * math.cos(a), z + math.cos(a) * r * depth, 5.6) for a in (TAU * j / 10 for j in range(10))], CRIM_DK, 5, 1.0, True)
        z += r * depth
    w = w or r * 0.95
    n = 6
    hem = (0.72, 1.06, 0.78, 1.14, 0.74, 1.0, 0.66)

    def at(i, v):
        k = i / n * 2 - 1
        return (x + k * w * (1 - 0.12 * v), y - 1 + drop * v * (hem[i] if v > 0.9 else 1), z + 5 - 0.3 * w * k * k + 3 * math.sin(v * 3))
    rows = (0.0, 0.42, 0.62, 1.0)
    front = [at(i, v) for v in rows for i in range(n + 1)]
    verts = front + [(a, b, c - 5) for a, b, c in front]
    q, half, f, col = n + 1, len(front), [], []
    for j in range(3):
        for i in range(n):
            a = j * q + i
            f += [(a, a + q, a + q + 1, a + 1), (half + a, half + a + 1, half + a + q + 1, half + a + q)]
            col += [CRIM if (i < 3) == (j == 0) else TRIM, CRIM_DK]
        a, b = j * q, j * q + n
        f += [(a, half + a, half + a + q, a + q), (b, b + q, half + b + q, half + b)]
        col += [TRIM_DK, TRIM_DK]
    for i in range(n):
        a, b = i, half - q + i
        f += [(a, a + 1, half + a + 1, half + a), (b, half + b, half + b + 1, b + 1)]
        col += [CRIM_DK, CRIM_DK]
    m._add(verts, f, col)
    m.ball((x, y + drop * 0.42, z + 9), (w * 0.24, w * 0.24, 4), BRASS, 7, 3)


def sabaton(m, x, y, z, s, k=1.0, colour=STEEL, tip=STEEL_LT):
    """A pointed iron shoe: a cap, two lames, a long toe turned up."""
    m.ball((x, y - 7 * k, z + 4 * k), (12 * k, 9 * k, 15 * k), colour, 7, 4)
    m.tube([(x + s * 1.5 * k, y - 5 * k, z + 12 * k, 8 * k), (x + s * 4 * k, y - 4.4 * k, z + 27 * k, 5.6 * k), (x + s * 6 * k, y - 9 * k, z + 38 * k, 1.8 * k)], tip, 6)


def leg(m, s, x0, x1, top, foot, colour, r=8.0, k=1.0, z=0.0, shoe=True):
    m.tube([(x0, top, z, r), (x1, foot - 9 * k, z + 2, r * 0.85)], colour, 6)
    if shoe:
        sabaton(m, x1, foot, z + 2, s, k)


def arm(m, a, b, c, r, colour, hand=None, big=1.5):
    m.tube([(*a, r), (*b, r * 0.92), (*c, r * 0.86)], colour, 6)
    m.ball(c, (r * big, r * big, r * big * 0.9), hand or colour, 7, 4)


def rivets(m, on, spots, r=2.6, colour=BRASS):
    for x, y in spots:
        m.ball(on.front(x, y, 0.4), (r, r, r * 0.7), colour, 5, 2)


def crown(m, at, r, h, n=5, lean=0.0, gems=True):
    """A gold crown about (x, y, z): a band, points with balls on them, a jewel between."""
    x, y, z = at
    c, s = math.cos(lean), math.sin(lean)
    turn = lambda p: (x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c, z + p[2])
    k = n * 2
    ring = lambda up, rr, tall: [turn((math.sin(TAU * j / k) * rr, -(up + (tall if j % 2 == 0 else 0)), math.cos(TAU * j / k) * rr)) for j in range(k)]
    m.rings([ring(0, r, 0), ring(h * 0.34, r * 1.05, 0), ring(h * 0.42, r * 1.12, h * 0.55), ring(h * 0.42, r * 0.98, h * 0.55), ring(h * 0.34, r * 0.9, 0), ring(0, r * 0.88, 0), ring(0, r, 0)][:6] + [ring(-0.1, r * 0.5, 0)], lambda i, j: BRASS if i != 0 else '#ffe08a~gold')
    for j in range(n):
        a = TAU * j / n
        m.ball(turn((math.sin(a) * r * 1.12, -h * 1.02, math.cos(a) * r * 1.12)), r * 0.16, BRASS, 5, 3)
        if gems:
            b = a + TAU / n / 2
            m.ball(turn((math.sin(b) * r * 1.04, -h * 0.17, math.cos(b) * r * 1.04)), (r * 0.13, r * 0.15, r * 0.13), ('#ff4f7b~wet', '#3fc0e0~wet')[j % 2], 5, 3)
