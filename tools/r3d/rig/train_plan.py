"""What the Train's gang share (docs/WORLD_TRAIN_2026-12-30.md): the porters' red cap and the V brow, brass and soot, on the clips every gang of ours
bends to its own way (`office_plan.clips`). Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

CAP, CAP_DK, PEAK = '#d9363e', '#a3222f', '#2b2f45~wet'
BRASS, BRASS_DK = '#eab84e~gold', '#c98f2e~gold'
IRON, IRON_DK, IRON_LT = '#4c5164', '#33374a', '#7b8296'
BOOT = '#4a3a3a~leather'


def cap(m, x, y, z, r=30.0, peak=1.0):
    """A porter's red cap: a band, a crown wider than it, a black peak over the eyes and a brass badge. (x, y) is the middle of the band's foot."""
    m.lathe(x, [(y - r * 0.92, 0), (y - r * 0.9, r * 0.7), (y - r * 0.74, r * 1.16), (y - r * 0.44, r * 1.04), (y - r * 0.36, r * 0.86)], CAP, 9, z)
    m.lathe(x, [(y - r * 0.42, r * 0.88), (y, r * 0.9)], CAP_DK, 9, z)
    m.ball((x, y - r * 0.02, z + r * 0.86), (r * 0.74, r * 0.13, r * 0.5 * peak), PEAK, 8, 3)
    m.ball((x, y - r * 0.36, z + r * 0.93), (r * 0.24, r * 0.24, r * 0.12), BRASS, 7, 3)


def boot(m, x, y, z, s, k=1.0, colour=BOOT):
    """A stoker's boot with a thick sole."""
    m.ball((x + s * 2, y, z + 10 * k), (14 * k, 10 * k, 20 * k), colour, 8, 4)
    m.box((x + s * 2, y + 7.5 * k, z + 10 * k), (25 * k, 5 * k, 38 * k), '#2a2230', 0)


def wheel(m, x, y, z, r, wide=7.0, colour=CAP, hub=BRASS):
    """A spoked iron wheel seen from the front as a tread and from the side as a disc."""
    m.side_lathe(y, [(x - wide / 2, 0), (x - wide / 2, r), (x + wide / 2, r), (x + wide / 2, 0)], IRON_DK, 9, z)
    for k in (-1, 1):
        m.side_lathe(y, [(x + k * wide / 2 - 0.6, 0), (x + k * wide / 2 - 0.6, r * 0.78), (x + k * wide / 2 + 0.6, r * 0.78), (x + k * wide / 2 + 0.6, 0)], colour, 6, z)
        m.ball((x + k * wide * 0.7, y, z), (r * 0.2, r * 0.26, r * 0.26), hub, 5, 2)
