"""What Baron Boo-Hoo's Midnight Boo Crew share (docs/WORLD_HAUNTED_2026-12-30.md): a bat-winged bow tie in midnight purple with a slime-green knot,
the V brow, buckled boots, bone, spook-green and candlelight. Eyes, teeth, limbs and the bending clips are the Office's plan (office_plan.py); the
open grin is the Stadium's. Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403
from bosskit_b import BossModel, Face  # noqa: E402,F401
from a_stadium import grin, spike  # noqa: E402,F401

BAT, BAT_DK, BAT_LT = '#8b52d6', '#5c2f9c', '#b487f0'
SPOOK, SPOOK_DK, SPOOK_LT = '#7ff0b4~wet', '#3fb98a~wet', '#c9ffe2~wet'
GLOW, GLOW_LT = '#ffb52e~wet', '#ffe98a~wet'
BONE, BONE_DK = '#fff4da', '#d9c49a'
OAK, OAK_DK, OAK_LT = '#a8683e~wood', '#74432c~wood', '#cf8f58~wood'
BRASS, BRASS_DK = '#ffce4f~gold', '#d1912c~gold'
GUM, TONGUE = '#5a1c48', '#ff7f9c~wet'
TAU = 2 * math.pi


def batbow(m, x, y, z, s=1.0):
    """The crew's mark: a bow tie cut like a bat's two wings, a green knot between them."""
    for k in (-1, 1):
        X = lambda d: x + k * d * s
        pts = [(X(3), y - 5 * s, z + 1), (X(16), y - 15 * s, z), (X(34), y - 17 * s, z - 3), (X(29), y - 2 * s, z - 2), (X(32), y + 14 * s, z - 3), (X(22), y + 7 * s, z - 1), (X(13), y + 13 * s, z), (X(3), y + 5 * s, z + 1)]
        m.plate(pts[::-k], 6 * s, BAT, 1)
        m.strip((X(6), y, z + 1.6), (X(27), y - 11 * s, z - 0.6), 3.2 * s, BAT_LT, 1.2)
    m.ball((x, y, z + 3 * s), (7 * s, 7.6 * s, 6 * s), SPOOK, 7, 4)


def boot(m, x, y, z, s, k=1.0, colour='#4a2f6e~leather', sole='#ffb347'):
    """A buckled ankle boot with an orange sole and a curled toe."""
    m.ball((x, y - 7 * k, z + 8 * k), (12 * k, 9.5 * k, 17 * k), colour, 8, 4)
    m.tube([(x + s * 1.5 * k, y - 7 * k, z + 20 * k, 7.5 * k), (x + s * 3 * k, y - 11 * k, z + 30 * k, 4 * k), (x + s * 3.5 * k, y - 18 * k, z + 30 * k, 1.8 * k)], colour, 5)
    m.box((x + s, y - 1 * k, z + 9 * k), (21 * k, 4 * k, 32 * k), sole, 0)


def leg(m, s, x0, x1, top, foot, colour, r=8.0, k=1.0, z=0.0, shoe=True, **kw):
    m.tube([(x0, top, z, r), (x1, foot - 9 * k, z + 2, r * 0.85)], colour, 6)
    if shoe:
        boot(m, x1, foot, z + 2, s, k, **kw)


def arm(m, a, b, c, r, colour, hand=None, big=1.5):
    m.tube([(*a, r), (*b, r * 0.92), (*c, r * 0.86)], colour, 6)
    m.ball(c, (r * big, r * big, r * big * 0.9), hand or colour, 7, 4)


def flame(m, x, y, z, r, h, lean=0.0):
    """A candle's flame with its root at (x, y): orange, a yellow heart in front."""
    m.tube(spline([(x, y, z, r * .55), (x - lean * .3, y - h * .3, z, r), (x + lean * .5, y - h * .66, z, r * .62), (x + lean, y - h, z, r * .1)], 3), GLOW, 6)
    m.tube([(x, y, z + r * .5, r * .4), (x, y - h * .28, z + r * .72, r * .55), (x + lean * .3, y - h * .58, z + r * .45, r * .16)], GLOW_LT, 5)


def scrap(m, x, y, z, w, h, colour, turn=0.0, stitch=INK):
    """A sewn-on patch with two stitches at each side."""
    m.box((x, y, z), (w, h, 3), colour, 0, (0, 0, turn))
    for k in (-1, 1):
        m.box((x + k * w * .5, y, z + 1.2), (w * .3, h * .13, 3), stitch, 0, (0, 0, turn))
