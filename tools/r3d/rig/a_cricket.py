"""What the Cricket Pitch's gang shares (docs/WORLD_CRICKET_2026-12-30.md): the club's quartered cap, white batting pads on
their shins, and the clips of the ones with neither arms nor legs. The walk, the hop and the flight are the Stadium's (a_stadium.py)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403
from bosskit_b import Face  # noqa: E402,F401

CLUB, CLUB_DK, CLUB_LT = '#3b78c2', '#2a5796', '#f8ebc8'
CHERRY, CHERRY_DK, STITCH = '#c93a34~leather', '#98242c~leather', '#f6e2b4'
WILLOW, WILLOW_DK, WILLOW_LT = '#e8c587~wood', '#bd8f52~wood', '#f6deae~wood'
PAD, PAD_DK, SHOE = '#fbf6e6', '#d8cfb8', '#f3ecda'


def cap(m, cx, y, z, r, tall=0.72, peak=True):
    """The club's cap, sitting with its rim at `y`: panels of blue and cream, a button, a peak toward the eye."""
    m.lathe(cx, [(y - r * tall, 0), (y - r * tall * 0.94, r * 0.4), (y - r * tall * 0.6, r * 0.84), (y - r * 0.16, r), (y, r * 0.97)],
            lambda i, j: CLUB if (j // 2) % 2 else CLUB_LT, 12, z, 0.96)
    m.ball((cx, y - r * tall, z), (r * 0.16, r * 0.12, r * 0.16), PATCH, 6, 3)
    if peak:
        m.tube([(cx, y - 1, z + r * 0.62, r * 0.86), (cx, y + r * 0.07, z + r * 1.1, r * 0.78), (cx, y + r * 0.2, z + r * 1.42, r * 0.5)], CLUB_DK, 10, 0.13)


def pad_leg(m, s, x0, x1, top, foot, colour, size=1.0, z=0.0, r=9.0):
    """A leg in a cricket pad: three quilted ribs, a knee roll, a strap, a white shoe."""
    m.tube([(x0, top, z, r), (x1, foot - 10 * size, z + 4, r * 0.85)], colour, 6)
    mid = (top + foot) / 2
    h = (foot - top) * 0.72
    for k in (-1, 0, 1):
        m.tube([(x1 + k * 8 * size, mid - h * 0.4, z + 12 - abs(k) * 3, 5.6 * size), (x1 + k * 8 * size, mid + h * 0.45, z + 14 - abs(k) * 3, 5.4 * size)], PAD if k else PAD_DK, 5)
    m.ball((x1, mid - h * 0.42, z + 12), (14 * size, 7 * size, 8 * size), PAD, 7, 3)
    m.box((x1, mid + h * 0.12, z + 9), (28 * size, 4 * size, 21 * size), CLUB, 0)
    m.ball((x1 + s, foot - 6 * size, z + 13), (12 * size, 8 * size, 18 * size), SHOE, 7, 4)
    m.box((x1 + s, foot - 1.5 * size, z + 13), (21 * size, 4 * size, 32 * size), CLUB_DK, 0)


def limbs(m, s, n, x, y, z, reach, colour, hand, r=7.0, fist=11.5):
    """An arm of two bends and a round mitten."""
    m.part(n)
    m.tube([(x, y, z, r), (x + s * reach * 0.6, y + 14, z + 9, r * 0.95), (x + s * reach, y + 29, z + 15, r * 0.9)], colour, 6)
    m.ball((x + s * (reach + 2), y + 37, z + 17), (fist, fist * 0.96, fist), hand, 7, 5)


def without(clips, *bones):
    """A body that has none of these bones."""
    for _, keys in clips.values():
        for pose in keys.values():
            for b in bones:
                pose.pop(b, None)
    return clips
