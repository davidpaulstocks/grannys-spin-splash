"""What Admiral Fang's Cold Shoulders share (docs/WORLD_ANTARCTICA_2026-12-30.md): his navy officer's cap with a gold band and badge, a knotted navy
neckerchief, webbed feet and flippers. Eyes, teeth, limbs and the bending clips are the Office's plan (office_plan.py); the open grin is the Stadium's.
The floor here is white and pale blue, so every body is darker or warmer than it. Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403
from bosskit_b import BossModel, Face  # noqa: E402,F401
from a_stadium import grin, spike  # noqa: E402,F401

NAVY, NAVY_DK, NAVY_LT, PEAK = '#2c4a9e', '#1d2f6e', '#4a72cf', '#1b2142~wet'
GOLD_, GOLD_DK, BEAK, BEAK_DK = '#ffce4f~gold', '#cf8f2c~gold', '#ff9a2e', '#d96a18'
ICE, ICE_DK, ICE_LT, SNOW_ = '#58bdea~wet', '#2c86c6~wet', '#a4e4fa~wet', '#f4fbff'
MAW_, TONGUE_ = '#3d1238', '#ff7d92'
TAU = 2 * math.pi


def cap(m, x, y, z, k=1.0, tilt=0.0, back=0.16):
    """The crew's mark: the Admiral's cap, its gold band's middle at (x, y, z); `tilt` degrees to the right, `back` how far it leans off the brow."""
    t = math.radians(tilt)
    ax = Vector((math.sin(t), -math.cos(t), -back)).normalized()
    m.turned((x, y, z), tuple(ax), [(-6 * k, 0), (-6 * k, 21 * k), (5 * k, 22 * k), (13 * k, 33 * k), (21 * k, 34 * k), (27 * k, 25 * k), (29 * k, 0)],
             lambda i, j: GOLD_ if i == 1 else (NAVY_LT if i >= 4 else (NAVY if i > 1 else NAVY_DK)), 12)
    m.ball((x + math.sin(t) * 2 * k, y + 5 * k, z + 21 * k), (20 * k, 3.6 * k, 13 * k), PEAK, 10, 4, math.degrees(t))
    f = Vector((x, y, z)) + ax * 13 * k + Vector((0, 0, 29 * k))
    m.ball(tuple(f), (8 * k, 8 * k, 4 * k), GOLD_, 8, 3)
    m.ball((f.x, f.y, f.z + 3.4 * k), (4 * k, 4 * k, 2 * k), '#ff4d5e~wet', 6, 3)


def scarf(m, x, y, z, r, k=1.0, depth=0.85, ends=True, out=0.0):
    """A navy neckerchief: a rolled collar, a knot, two tails with a white hem. `out`: how much further to the eye the tails end (a belly under them)."""
    m.tube([(x + math.sin(a) * r, y + 3 * math.cos(a), z + math.cos(a) * r * depth, 7 * k) for a in (TAU * j / 11 for j in range(11))], NAVY, 5, 1.0, True)
    f = z + r * depth + 5 * k
    m.ball((x, y + 4, f), (8 * k, 7 * k, 6 * k), NAVY_LT, 6, 4)
    if ends:
        for s in (-1, 1):
            m.plate([(x + s * 2 * k, y + 5 * k, f + 2), (x + s * 9 * k, y + 8 * k, f + 1), (x + s * 22 * k, y + 34 * k, f + 2 + out), (x + s * 6 * k, y + 32 * k, f + 3 + out)][::s], 5, NAVY, 0)
            m.strip((x + s * 7 * k, y + 28 * k, f + 3 + out * .85), (x + s * 19 * k, y + 29.5 * k, f + 2 + out * .85), 4 * k, SNOW_, 0.8)


def web(m, x, y, z, s, colour=BEAK, k=1.0):
    """A webbed foot: three fat toes."""
    for d in (-1, 0, 1):
        m.tube([(x, y - 3 * k, z, 6 * k), (x + (d * 10 + s * 3) * k, y + 1 * k, z + (22 - abs(d) * 4) * k, 6.4 * k)], colour, 5, 0.7)


def flipper(m, s, pts, colour, tip=None, flat=0.4, sides=8):
    """A paddle of an arm through `pts` of (how far out, y, z, radius)."""
    m.tube([(128 + s * d, y, z, r) for d, y, z, r in pts], (lambda i, j: tip if tip and i >= len(pts) - 2 else colour), sides, flat)


def coin(m, at, r=16):
    """A gold coin facing the eye."""
    m.turned(at, (0.05, 0.12, 1), [(-3.5, 0), (-3.5, r), (3.5, r), (3.5, r * .74), (2, r * .7), (2, 0)], lambda i, j: GOLD_DK if i in (1, 3) else GOLD_, 12)


def mouth(m, x, y, z, w, h, n=5, low=True):
    """An open mouth on a flat front: dark, a tongue, icicle teeth above (and below)."""
    m.ball((x, y, z), (w, h, 5), MAW_, 12, 4)
    m.ball((x, y + h * 0.5, z + 3), (w * 0.55, h * 0.42, 4.5), TONGUE_, 8, 3)
    fangs(m, x, y - h * 0.84, z + 4.5, w * 1.65, n, h * 0.9, -h * 0.4)
    if low:
        fangs(m, x, y + h * 0.9, z + 4.5, w * 1.2, max(2, n - 2), -h * 0.55, h * 0.35)


def legs(gap, top=206, foot=236, z=6):
    return {'leg_l': ((128 - gap, top, z), (128 - gap - 4, foot, z + 6), 'body'), 'leg_r': ((128 + gap, top, z), (128 + gap + 4, foot, z + 6), 'body')}
