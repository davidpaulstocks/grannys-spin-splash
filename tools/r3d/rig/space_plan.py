"""What Captain Zorp's Crew of No Return share (docs/WORLD_SPACE_2026-12-30.md): a violet band worn at the neck with his three-eyed medal on it, lime and
lit, the V brow, moon boots, portholes and a five-pointed star. Eyes, teeth, limbs and the bending clips are the Office's plan (office_plan.py); the open
grin is the Stadium's. Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403
from bosskit_b import BossModel, Face  # noqa: E402,F401
from a_stadium import grin, spike  # noqa: E402,F401

VIOLET, VIOLET_DK, VIOLET_LT = '#8a4fe0', '#5a2fa6', '#b88cff'
LIME, LIME_DK, LIME_LT = '#b4f23c~wet', '#6cb82a', '#e8ff9a~wet'
HULL, HULL_DK, HULL_LT = '#c9d3ea~wet', '#8492ba~wet', '#f2f6ff~wet'
BRASS, BRASS_DK = '#ffce4f~gold', '#d1912c~gold'
SUIT, SUIT_DK, TRIM = '#f6f3ea', '#c9c6d6', '#ff8a3d'
DARK, GUM = '#2a1c4a', '#7a2458'
TAU = 2 * math.pi


def medal(m, x, y, z, r):
    """The crew's mark: a lime disc rimmed in violet with three black eyes on it."""
    m.ball((x, y, z), (r * 1.22, r * 1.22, r * 0.5), VIOLET_DK, 9, 3)
    m.ball((x, y, z + r * 0.24), (r, r, r * 0.46), LIME, 9, 4)
    for dx, dy, k in ((-0.46, 0.06, 0.17), (0, -0.2, 0.21), (0.46, 0.06, 0.17)):
        m.ball((x + dx * r, y + dy * r, z + r * 0.62), (k * r, k * 1.25 * r, k * 0.7 * r), INK, 5, 3)


def band(m, x, y, z, r, depth=0.85, big=1.0, thick=6.5, tails=True):
    """The violet band about a neck, the medal hung on its front, two ends flying."""
    m.tube([(x + math.sin(a) * r, y + 3 * math.cos(a), z + math.cos(a) * r * depth, thick) for a in (TAU * j / 12 for j in range(12))], lambda i, j: VIOLET if j in (0, 1, 4) else VIOLET_DK, 5, 1.0, True)
    f = z + r * depth + thick * 0.6
    if tails:
        for s in (-1, 1):
            m.tube([(x + s * 4, y + 4, f - 3, 4), (x + s * 15 * big, y + 16 * big, f, 6.4 * big), (x + s * 19 * big, y + 30 * big, f - 2, 5 * big)], VIOLET if s < 0 else VIOLET_LT, 5, 0.45)
    medal(m, x, y + 9 * big, f + 2, 12 * big)


def moonboot(m, x, y, z, s, k=1.0, colour=SUIT, sole=TRIM):
    """A fat padded boot, its sole on the floor at `y`."""
    m.ball((x + s * 1.5 * k, y - 10 * k, z + 6 * k), (15 * k, 11 * k, 20 * k), colour, 8, 4)
    m.box((x + s * 1.5 * k, y - 2.5 * k, z + 6 * k), (28 * k, 6 * k, 40 * k), sole, 2)


def limb2(m, a, b, c, r, colour, hand=None, big=1.5):
    m.tube([(*a, r), (*b, r * 0.94), (*c, r * 0.88)], colour, 6)
    m.ball(c, (r * big, r * big, r * big * 0.9), hand or colour, 7, 4)


def star(m, at, r, thick, colour, edge=None, inner=0.52, points=5, turn=0.0):
    """A fat star standing up, domed on both faces."""
    x, y, z = at
    n = points * 2
    rim = lambda k, dz: [(x + math.sin(TAU * j / n + turn) * r * k * (1 if j % 2 == 0 else inner), y - math.cos(TAU * j / n + turn) * r * k * (1 if j % 2 == 0 else inner), z + dz) for j in range(n)]
    m.rings([[(x, y, z - thick)], rim(0.78, -thick * 0.55), rim(1, -thick * 0.18), rim(1, thick * 0.18), rim(0.78, thick * 0.55), [(x, y, z + thick)]],
            lambda i, j: (edge or colour) if i in (1, 2, 3) else colour)


def tongue_of_fire(m, pts, colour, sides=6, flat=1.0):
    m.tube(spline(pts, 5), colour, sides, flat)


def crater(m, on, x, y, r, dark, rim):
    """A dent: a pale rim and a dark floor lying on a round body."""
    p = on.front(x, y, 0)
    m.ball(p, (r, r * 0.86, r * 0.34), rim, 8, 3)
    m.ball((p[0], p[1] + r * 0.05, p[2] + r * 0.16), (r * 0.74, r * 0.6, r * 0.26), dark, 8, 3)


#: Low gravity: a clip that drifts up a little and takes its time coming down.
def float_(p, k=1.0):
    return dict(body=(0, 0, 0, 0, 0, 1.6 * k * (0.5 + 0.5 * math.sin(p * TAU))))
