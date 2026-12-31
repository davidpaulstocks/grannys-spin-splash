"""What the Desert's gang share (docs/WORLD_DESERT_2026-12-30.md): Sting Sultan's broad collar of turquoise, coral and gold beads, on the neck or as a bib.
Eyes with the V brow, teeth, limbs and the bending clips are the Office's plan (office_plan.py). Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

TURQ, TURQ_D, TURQ_L, CORAL = '#22b8b0', '#14827f', '#6fe0d2', '#ff6b4a'
SUN, SUN_D, SUN_L = '#ffc534~gold', '#c98a2a~gold', '#ffe08a~gold'
SAND, SAND_D, SAND_L = '#f2cf8c', '#d3a05c', '#ffe6b4'
STONE, STONE_D, STONE_L = '#eebc78', '#c98a4e', '#ffdc9e'
CLAY, CLAY_D, CLAY_L = '#d9704a', '#a8492f', '#f29a68'
LAPIS, LAPIS_D = '#2f62c4', '#214488'
DARK, GUM, TONGUE_ = '#4a1430', '#a82f52', '#f2637e'
TAU = 2 * math.pi


def ring_at(x, y, z, r, thick, n=10, depth=1.0, tip=0.0):
    """A hoop lying round a neck: `tip` lowers its front."""
    return [(x + math.sin(TAU * j / n) * r, y + tip * math.cos(TAU * j / n), z + math.cos(TAU * j / n) * r * depth, thick) for j in range(n)]


def collar(m, x, y, z, w, k=1.0, depth=0.85, tip=6.0, n=9):
    """The gang's collar all the way round a neck `w` wide: a gold hoop, a turquoise one, a coral one, gold drops in front."""
    m.tube(ring_at(x, y, z, w, 5 * k, n, depth, tip * 0.4), SUN, 4, 1.0, True)
    m.tube(ring_at(x, y + 7 * k, z, w + 6 * k, 6 * k, n, depth, tip * 0.8), TURQ, 4, 1.0, True)
    m.tube(ring_at(x, y + 15 * k, z, w + 11 * k, 5 * k, n, depth, tip * 1.2), CORAL, 4, 1.0, True)
    for j in range(-2, 3):
        a = j * 0.42
        r = w + 13 * k
        m.ball((x + math.sin(a) * r, y + 23 * k + tip * 1.4 * math.cos(a), z + math.cos(a) * r * depth), (4.6 * k, 6 * k, 4 * k), SUN if j % 2 == 0 else TURQ_L, 5, 3)


def bib(m, x, y, z, w, drop, bow=0.3, n=8, inner=0.4, beads=7):
    """The collar as a crescent hung on a flat front: `w` half as wide, `drop` deep, its ends wrapped back by `bow` of its half width."""
    rows = (inner, inner + (1 - inner) * 0.2, inner + (1 - inner) * 0.6, 1.0)
    at = lambda a, q, up=0.0: (x + math.sin(a) * w * q, y + max(-0.05, math.cos(a)) * drop * q, z + 6 + up - bow * w * math.sin(a) ** 2 * q)
    lo, hi = -1.5, 1.5
    grid = [[at(lo + (hi - lo) * i / n, q) for i in range(n + 1)] for q in rows]
    verts = [p for r in grid for p in r]
    verts += [(a, b, c - 5) for a, b, c in verts]
    k, half = n + 1, (n + 1) * len(rows)
    f, col, bands = [], [], (SUN, TURQ, CORAL)
    for r in range(len(rows) - 1):
        for i in range(n):
            a = r * k + i
            f += [(a, a + k, a + k + 1, a + 1), (half + a, half + a + 1, half + a + k + 1, half + a + k)]
            col += [bands[r] if r != 1 or i % 2 else TURQ_D, TURQ_D]
    for i in range(n):
        a, b = i, half - k + i
        f += [(a, a + 1, half + a + 1, half + a), (b, half + b, half + b + 1, b + 1)]
        col += [SUN_D, SUN_D]
    for r in range(len(rows) - 1):
        a, b = r * k, r * k + n
        f += [(a, half + a, half + a + k, a + k), (b, b + k, half + b + k, half + b)]
        col += [SUN_D, SUN_D]
    m._add(verts, f, col)
    for j in range(beads):
        p = at((j / (beads - 1) * 2 - 1) * 1.15, 1.06, -2)
        m.ball(p, (w * 0.085, w * 0.115, w * 0.07), SUN if j % 2 == 0 else TURQ_L, 6, 3)


def maw(m, x, y, z, w, h, n=5, tooth=0.55, colour=DARK, low=True):
    """An open mouth on a flat front: a dark hollow, a tongue, a row of fangs above and two below."""
    m.ball((x, y, z), (w, h, 5), colour, 11, 4)
    m.ball((x, y + h * 0.5, z + 2.5), (w * 0.55, h * 0.4, 4), TONGUE_, 7, 3)
    fangs(m, x, y - h * 0.72, z + 4, w * 1.5, n, h * tooth, -h * 0.3)
    if low:
        for s in (-1, 1):
            fang(m, x + s * w * 0.5, y + h * 0.8, z + 4, w * 0.24, -h * 0.5)


def foot(m, x, y, z, s, colour, k=1.0, toes=3):
    """A bare paddle of a foot with round toes, standing at y."""
    m.ball((x + s * 2 * k, y - 4 * k, z + 6 * k), (11 * k, 7 * k, 15 * k), colour, 8, 4)
    for t in range(toes):
        d = t - (toes - 1) / 2
        m.ball((x + s * 2 * k + d * 7.4 * k, y - 2.6 * k, z + (19 - abs(d) * 2) * k), (4.4 * k, 4.4 * k, 5 * k), colour, 5, 3)
