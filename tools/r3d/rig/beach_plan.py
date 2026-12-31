"""What the Beach's gang share (docs/WORLD_BEACH_2026-12-30.md): Baron Fin's striped beach towel worn at the neck, the V brow, flippers, sand.
Eyes, teeth, limbs and the bending clips are the Office's plan (office_plan.py); the open grin is the Stadium's. Drawn in picture pixels (256 box,
x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403
from bosskit_b import BossModel  # noqa: E402,F401
from a_stadium import grin, spike  # noqa: E402,F401

CORAL, CORAL_DK, CREAM, TEAL, SUN = '#ff7148', '#d24f32', '#fff3dc', '#16a79c', '#ffc93c'
SAND_, SAND_DK, SAND_LT = '#ecc67d', '#c9974f', '#fbe0a6'
FLIP, FLIP_DK = '#ff8a2e~rubber', '#cf5f18~rubber'
GUM = '#7a2440'
TAU = 2 * math.pi


def towel(m, x, y, z, r, depth=0.85, thick=8.0, drop=40.0, side=1):
    """The crew's mark: a rolled cream towel with coral and teal stripes round the neck, knotted to one side, two fringed ends hanging."""
    n = 12
    m.tube([(x + math.sin(a) * r, y + 3 * math.cos(a), z + math.cos(a) * r * depth, thick) for a in (TAU * j / n for j in range(n))],
           lambda i, j: (CORAL, CREAM, TEAL, CREAM)[i % 4], 5, 1.0, True)
    a = side * 0.55
    kx, kz = x + math.sin(a) * r, z + math.cos(a) * r * depth + thick * 0.5
    m.ball((kx, y + 6, kz), (thick * 1.1, thick, thick * 0.9), CORAL, 6, 4)
    for k in (-1, 1):
        w = thick * 0.95
        at = lambda t: (kx + k * (3 + 9 * t), y + 8 + drop * t * (1 if k > 0 else 0.8), kz + 3 - 3 * t)
        m.tube([(*at(t), w * (0.7 + 0.5 * t)) for t in (0, 0.35, 0.55, 0.75, 1)], lambda i, j: (CREAM, CREAM, CORAL if k > 0 else TEAL, CREAM, CREAM)[min(i, 4)], 6, 0.36)


def flipper(m, x, y, z, s, k=1.0):
    """A swimmer's rubber flipper: a heel cup and a broad ribbed blade toward the eye."""
    m.ball((x, y - 3 * k, z), (9 * k, 8 * k, 10 * k), FLIP_DK, 7, 4)
    m.rings([[(x - 7 * k, y - 4 * k, z + 4 * k), (x + 7 * k, y - 4 * k, z + 4 * k), (x + 7 * k, y + 3 * k, z + 4 * k), (x - 7 * k, y + 3 * k, z + 4 * k)],
             [(x + s * 6 * k - 17 * k, y - 1 * k, z + 34 * k), (x + s * 6 * k + 17 * k, y - 1 * k, z + 34 * k), (x + s * 6 * k + 17 * k, y + 3 * k, z + 34 * k), (x + s * 6 * k - 17 * k, y + 3 * k, z + 34 * k)]], FLIP)
    for d in (-1, 0, 1):
        m.tube([(x + d * 4 * k, y - 4.5 * k, z + 8 * k, 1.7 * k), (x + s * 6 * k + d * 12 * k, y - 1.5 * k, z + 34 * k, 1.9 * k)], FLIP_DK, 4)


def stub(m, s, x0, x1, top, foot, colour, r=9.0, k=1.0, z=0.0):
    """A leg ending in a flipper."""
    m.tube([(x0, top, z, r), (x1, foot - 8 * k, z + 4, r * 0.8)], colour, 6)
    flipper(m, x1, foot - 3 * k, z + 4, s, k)


def paw(m, a, b, c, r, colour, hand=None):
    """An arm of two bends with a round fist."""
    m.tube([(*a, r), (*b, r * 0.92), (*c, r * 0.86)], colour, 6)
    m.ball(c, (r * 1.45, r * 1.4, r * 1.3), hand or colour, 7, 4)
