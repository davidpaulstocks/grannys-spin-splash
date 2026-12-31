"""What Roadhog Rev's Back-Seat Bunch share (docs/WORLD_CAR_2026-12-30.md): a bow tied out of amber seat-belt webbing with a red-buttoned buckle for
its knot, chunky driving mitts and road shoes, on the clips and faces of the Office's plan. Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

WEB, WEB_DK, WEB_LT = '#ffb52e', '#d1822a', '#ffd97a'
BUCKLE, PRESS = '#3a3f58', '#f0483e'
CHROME, CHROME_DK, CHROME_LT = '#b9c3d2', '#8390a6', '#e4eaf2'
MAW, TONGUE = '#5a1c30', '#ef7f8d'


def bow(m, x, y, z, s=1.0):
    """The gang's mark: two loops of seat-belt webbing and the buckle that holds them, its red button shining."""
    for k in (-1, 1):
        a = [(x + k * 5 * s, y - 6 * s, z), (x + k * 31 * s, y - 16 * s, z + 2 * s), (x + k * 35 * s, y, z + 5 * s), (x + k * 31 * s, y + 16 * s, z + 2 * s), (x + k * 5 * s, y + 6 * s, z)]
        m.plate(a if k > 0 else a[::-1], 8 * s, WEB, 1.5 * s)
        m.strip((x + k * 9 * s, y, z + 5.6 * s), (x + k * 32 * s, y, z + 9 * s), 5 * s, WEB_DK, 1.4)
        end = [(x + k * 3 * s, y + 6 * s, z - 2), (x + k * 14 * s, y + 6 * s, z - 2), (x + k * 24 * s, y + 34 * s, z), (x + k * 12 * s, y + 38 * s, z)]
        m.plate(end if k > 0 else end[::-1], 5 * s, WEB_DK, 0)
    m.box((x, y, z + 5 * s), (20 * s, 24 * s, 14 * s), BUCKLE, 3 * s)
    m.box((x, y - 3 * s, z + 12 * s), (13 * s, 9 * s, 5 * s), PRESS, 1.6 * s)


def mitt(m, x, y, z, r, colour, s=1):
    """A driving mitt: a round fist, a thumb and a pale cuff."""
    m.ball((x, y, z), (r, r * 1.05, r), colour, 8, 5)
    m.ball((x - s * r * 0.75, y - r * 0.35, z + r * 0.6), (r * 0.42, r * 0.5, r * 0.42), colour, 6, 3)


def legs(m, gap, y0, z, colour, shoes, thick=11, k=1.0):
    """Two short legs in road shoes from `y0` down to the ground."""
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        limb(m, [(128 + s * gap, y0, z, thick), (128 + s * (gap + 1), 226, z + 4, thick * 0.85)], colour, 7)
        shoe(m, 128 + s * (gap + 1), 233, z + 6, s, shoes, k)


def maw(m, x, y, z, w, h, n=6, tongue=True, low=True):
    """An open mouth lying on a front: a dark hollow, teeth above and below, a tongue."""
    m.ball((x, y, z), (w, h, 6), MAW, 12, 4)
    if tongue:
        m.ball((x, y + h * 0.5, z + 4), (w * 0.55, h * 0.42, 5), TONGUE, 8, 3)
    fangs(m, x, y - h * 0.86, z + 5, w * 1.7, n, h * 0.85, -h * 0.4)
    if low:
        fangs(m, x, y + h * 0.92, z + 5, w * 1.3, max(2, n - 2), -h * 0.6, h * 0.35)


def feet(gap, y=206):
    return {'leg_l': ((128 - gap, y, 0), (128 - gap, 238, 6), 'body'), 'leg_r': ((128 + gap, y, 0), (128 + gap, 238, 6), 'body')}
