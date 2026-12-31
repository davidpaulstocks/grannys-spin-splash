"""What the Pirate Ship's gang share (docs/WORLD_SHIP_2026-12-30.md): Captain Cutlass's red spotted bandana, the V brow, sea boots, ship's wood, rope.
Eyes, teeth and the bending clips are the Office's plan (office_plan.py); the open grin is the Stadium's. Drawn in picture pixels (256 box,
x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403
from bosskit_b import BossModel  # noqa: E402,F401
from a_stadium import grin, spike  # noqa: E402,F401

RED_, RED_DK, SPOT = '#e8343c', '#a81f34', '#fff3dc'
WOOD_, WOOD_DK, WOOD_LT = '#c0793a', '#8a4c24', '#e0a058'
ROPE_, ROPE_DK = '#e9c685', '#b98c4c'
IRON, IRON_LT = '#4b5470', '#7b88a8'
GOLD_, GOLD_LT, GOLD_DK = '#ffc93c~gold', '#ffe07a~gold', '#d9952a~gold'
BOOT, BOOT_DK = '#6b3d2c~leather', '#45261f~leather'
TAU = 2 * math.pi


def bandana(m, x, y, z, rx, rz, thick=8.0, drop=34.0, side=1, tilt=3.0):
    """The crew's mark: a red bandana tied round the brow, cream spots on its front, a knot at one side and two tails in the wind."""
    n = 14
    at = lambda a, out=0.0: (x + math.sin(a) * (rx + out), y - tilt * math.sin(a) * side - 2 * math.cos(a), z + math.cos(a) * (rz + out))
    m.tube([(*at(TAU * j / n), thick) for j in range(n)], lambda i, j: RED_DK if j in (3,) else RED_, 6, 0.8, True)
    for a in (-0.95, -0.32, 0.32, 0.95):
        m.ball(at(a, thick * 0.72), (thick * 0.42, thick * 0.42, thick * 0.3), SPOT, 5, 2)
    kx, ky, kz = at(side * 1.25, thick * 0.5)
    m.ball((kx, ky, kz), (thick * 1.05, thick, thick), RED_, 6, 4)
    for k, (dx, dy) in enumerate(((0.95, 0.25), (0.6, 0.85))):
        w = thick * 0.95
        m.tube([(kx + side * dx * drop * t, ky + dy * drop * t - 5 * math.sin(t * 3), kz - 4 - 6 * t, w * (0.55 + 0.75 * t)) for t in (0, 0.4, 0.8, 1)], RED_ if k else RED_DK, 5, 0.34)


def boot(m, x, y, z, s, k=1.0):
    """A sea boot with a turned-down cuff, the toe toward the eye."""
    m.tube([(x, y - 24 * k, z, 11 * k), (x, y - 6 * k, z, 9.6 * k)], BOOT, 7)
    m.tube([(x + math.sin(a) * 9.6 * k, y - 24 * k, z + math.cos(a) * 9.6 * k, 3.6 * k) for a in (TAU * j / 8 for j in range(8))], BOOT_DK, 4, 1.0, True)
    m.ball((x + s * 2 * k, y - 4 * k, z + 10 * k), (12 * k, 9 * k, 19 * k), BOOT, 8, 4)
    m.box((x + s * 2 * k, y + 3 * k, z + 9 * k), (21 * k, 4 * k, 35 * k), BOOT_DK, 0)


def leg(m, s, x0, x1, top, foot, colour, r=8.0, k=1.0, z=0.0):
    m.tube([(x0, top, z, r), (x1, foot - 20 * k, z + 2, r * 0.85)], colour, 6)
    boot(m, x1, foot, z + 2, s, k)


def paw(m, a, b, c, r, colour, hand=None):
    """An arm of two bends with a round fist."""
    m.tube([(*a, r), (*b, r * 0.92), (*c, r * 0.86)], colour, 6)
    m.ball(c, (r * 1.5, r * 1.45, r * 1.35), hand or colour, 7, 4)


def hoop(m, x, y, z, rx, rz, thick, colour, n=14, flat=1.0):
    """A band of iron or rope round something upright."""
    m.tube([(x + math.sin(a) * rx, y, z + math.cos(a) * rz, thick) for a in (TAU * j / n for j in range(n))], colour, 4, flat, True)


def coin(m, x, y, z, r, turn=0.0, lit=GOLD_LT, rim=True):
    """A gold piece with a raised rim, its face to the eye."""
    c, s = math.cos(turn), math.sin(turn)
    m.tube([(x - s * 3, y, z - c * 3, r), (x + s * 3, y, z + c * 3, r)], GOLD_, 10 if rim else 8)
    if rim:
        m.tube([(x + s * 3 + math.sin(a) * r * 0.8 * c, y - math.cos(a) * r * 0.8, z + c * 3 - math.sin(a) * r * 0.8 * s, r * 0.12) for a in (TAU * j / 10 for j in range(10))], '#a8661c', 3, 1.0, True)
    m.ball((x + s * 3, y, z + c * 3), (r * 0.42, r * 0.42, r * 0.2 + 2), lit, 6, 2)
