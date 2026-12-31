"""What Mad Mine's Wake Wreckers share (docs/WORLD_SPEEDBOAT_2026-12-30.md): his red detonator lamp worn on the head, an orange life jacket,
deck shoes with a rope sole. Eyes, teeth, limbs and the bending clips are the Office's plan (office_plan.py); the open grin is the Stadium's.
Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403
from bosskit_b import BossModel, Face  # noqa: E402,F401
from a_stadium import grin, spike  # noqa: E402,F401

VEST, VEST_DK, VEST_LT, WEBBING = '#ff8126', '#d25a12', '#fff4c4', '#2b3357'
LAMP, LAMP_LT, BRASS, BRASS_DK = '#ff3b3b~wet', '#ffd0b8~wet', '#e2a33a~gold', '#a86f26~gold'
DECK, ROPE = '#f7f2e6', '#d8b477'
MAW_, TONGUE_ = '#5a1830', '#ff8296'
TAU = 2 * math.pi


def lamp(m, x, y, z, k=1.0, tilt=0.0, strap=None):
    """The crew's mark: the red lamp off a naval mine, lit, in a brass foot. (x, y) is where its foot stands; `tilt` degrees to the right."""
    t = math.radians(tilt)
    ax = (math.sin(t), -math.cos(t), 0.002)
    m.turned((x, y, z), ax, [(-3 * k, 0), (-3 * k, 12 * k), (5 * k, 12 * k), (8 * k, 9 * k), (8 * k, 0)], lambda i, j: BRASS if i == 2 else BRASS_DK, 8)
    m.turned((x, y, z), ax, [(8 * k, 0), (8 * k, 9 * k), (22 * k, 9 * k), (29 * k, 6 * k), (32 * k, 0)], LAMP, 8)
    m.ball((x + ax[0] * 20 * k - 3.4 * k, y + ax[1] * 20 * k, z + 8 * k), (2.4 * k, 5 * k, 1.8 * k), LAMP_LT, 5, 3)
    if strap:
        m.tube([(x - strap, y + 12 * k, z - 6, 3), (x - strap * .5, y + 2, z + 3, 3), (x + strap * .5, y + 2, z + 3, 3), (x + strap, y + 12 * k, z - 6, 3)], WEBBING, 4)


def jacket(m, x, y, z, r, depth=0.85, drop=44.0, k=1.0):
    """The orange life jacket: a fat collar round the neck and two foam panels down the front, held by a belt with a pale clip."""
    n = 11
    m.tube([(x + math.sin(a) * r, y + 4 * math.cos(a), z + math.cos(a) * r * depth, 8.5 * k) for a in (TAU * j / n for j in range(n))], VEST, 6, 1.0, True)
    f = z + r * depth
    for s in (-1, 1):
        m.box((x + s * 12 * k, y + drop * .5, f + 3), (21 * k, drop, 13 * k), VEST, 4 * k)
        m.strip((x + s * 12 * k - 9 * k, y + drop * .34, f + 3 + 6.6 * k), (x + s * 12 * k + 9 * k, y + drop * .34, f + 3 + 6.6 * k), 6 * k, VEST_LT, 0.7)
    m.box((x, y + drop * .68, f + 4), (50 * k, 7 * k, 14.6 * k), WEBBING, 0)
    m.box((x, y + drop * .68, f + 9 * k), (12 * k, 10 * k, 8 * k), VEST_LT, 1.5)


def pump(m, x, y, z, s, colour, k=1.0):
    """A deck shoe: canvas, a white toe, a rope sole."""
    m.ball((x + s * 2, y - 1 * k, z + 9 * k), (13 * k, 10 * k, 19 * k), colour, 8, 4)
    m.ball((x + s * 2, y, z + 21 * k), (10.5 * k, 8 * k, 9 * k), DECK, 6, 3)
    m.box((x + s * 2, y + 7 * k, z + 10 * k), (24 * k, 5 * k, 39 * k), ROPE, 1.5)


def stand(m, s, x0, x1, top, colour, shoe_, r=9.0, k=1.0, z=0.0, foot=232):
    m.tube([(x0, top, z, r), (x1, foot - 6 * k, z + 3, r * 0.86)], colour, 6)
    m.tube([(x1, foot - 16 * k, z + 3, r * 1.1), (x1, foot - 9 * k, z + 3, r * 1.1)], DECK, 6)
    pump(m, x1, foot, z + 2, s, shoe_, k)


def arm(m, a, b, c, r, colour, hand=DECK):
    """An arm of two bends with a round gloved fist and a thumb."""
    m.tube([(*a, r), (*b, r * 0.92), (*c, r * 0.86)], colour, 6)
    s = 1 if c[0] > 128 else -1
    m.ball(c, (r * 1.55, r * 1.5, r * 1.4), hand, 7, 4)
    m.ball((c[0] - s * r * 1.2, c[1] - r * 0.5, c[2] + r * 0.8), (r * 0.62, r * 0.75, r * 0.62), hand, 5, 3)


def mouth(m, x, y, z, w, h, n=5, low=True):
    """An open mouth lying on a flat front: dark, a tongue, teeth above (and below)."""
    m.ball((x, y, z), (w, h, 5), MAW_, 12, 4)
    m.ball((x, y + h * 0.5, z + 3), (w * 0.55, h * 0.42, 4.5), TONGUE_, 8, 3)
    fangs(m, x, y - h * 0.84, z + 4.5, w * 1.65, n, h * 0.85, -h * 0.4)
    if low:
        fangs(m, x, y + h * 0.9, z + 4.5, w * 1.2, max(2, n - 2), -h * 0.55, h * 0.35)


def spun(z, x, y, rows, n=14):
    """Rings turned about the line to the eye through (x, y): `rows` of (z, radius)."""
    return [[(x, y, z + d)] if r <= 0 else [(x + math.sin(a) * r, y - math.cos(a) * r, z + d) for a in (TAU * j / n for j in range(n))] for d, r in rows]
