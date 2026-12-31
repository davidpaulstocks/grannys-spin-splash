"""What Grizzle's Rope Party share (docs/WORLD_MOUNTAINS_2026-12-30.md): a scrap torn off his red scarf, striped with cream and stiff with frost, worn at
the neck; the V brow; snow, fur, timber and climber's red. Eyes, teeth, limbs and the bending clips are the Office's plan (office_plan.py); the open grin is
the Stadium's. Drawn in picture pixels (256 box, x right, y down, z to the eye)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403
from bosskit_b import BossModel, Face  # noqa: E402,F401
from a_stadium import grin, spike  # noqa: E402,F401

RED, RED_DK, RED_LT, CREAM_, FROST = '#d23a48', '#8f2238', '#ee6a68', '#fbeed6', '#dcefff'
SNOW, SNOW_DK, ICE = '#fbfdff', '#c5daf0', '#a9d6f2~wet'
ROCK, ROCK_DK, ROCK_LT = '#8d90ad', '#62658a', '#b6b9d0'
WOOD, WOOD_DK, WOOD_LT = '#b8753c~wood', '#85502a~wood', '#dca05e~wood'
HORN_, HORN_DK, HOOF = '#e6cfa0', '#b99a68', '#4a4058'
BRASS, BRASS_DK = '#ffce4f~gold', '#d1912c~gold'
DARK, GUM = '#38204a', '#7a2440'
TAU = 2 * math.pi


def scrap(m, x, y, z, r, drop, depth=0.85, side=0.35, k=1.0, band=True):
    """The crew's mark: a rolled red scarf, and off it one torn tail striped with cream, its fringe frozen into points. `side`: where the tail hangs."""
    if band:
        n = 12
        m.tube([(x + math.sin(a) * r, y + 2.4 * math.cos(a), z + math.cos(a) * r * depth, (6.6 if j % 2 else 7.8) * k) for j, a in ((j, TAU * j / n) for j in range(n))],
               lambda i, j: CREAM_ if i % 4 == 2 else (RED if i % 2 else RED_DK), 6, 1.0, True)
    a = side
    cx, cz = x + math.sin(a) * r, z + math.cos(a) * r * depth
    m.ball((cx, y + 2, cz + 5 * k), (11 * k, 10 * k, 8 * k), RED_DK, 7, 4)
    w = 11.5 * k
    rows = (0.0, 0.3, 0.5, 0.72, 1.0)
    ragged = (1.12, 0.86, 1.18, 0.9)

    def at(i, v):
        q = i / 3 * 2 - 1
        long = drop * v * (ragged[i] if v == 1.0 else 1)
        return (cx + side * 10 * v + q * w * (0.8 + 0.35 * v), y + 6 + long, cz + 8 * k + 4 * math.sin(v * 3.2) - 1.5 * q * q)
    front = [at(i, v) for v in rows for i in range(4)]
    verts = front + [(p, q, s - 5 * k) for p, q, s in front]
    h, f, col = len(front), [], []
    for j in range(4):
        for i in range(3):
            b = j * 4 + i
            f += [(b, b + 4, b + 5, b + 1), (h + b, h + b + 1, h + b + 5, h + b + 4)]
            c = (RED, CREAM_, RED, RED_LT)[j]
            col += [c, RED_DK]
        b, e = j * 4, j * 4 + 3
        f += [(b, h + b, h + b + 4, b + 4), (e, e + 4, h + e + 4, h + e)]
        col += [RED_DK, RED_DK]
    for i in range(3):
        b, e = i, h - 4 + i
        f += [(b, b + 1, h + b + 1, h + b), (e, h + e, h + e + 1, e + 1)]
        col += [RED_DK, RED_DK]
    m._add(verts, f, col)
    for i in (0, 2):  # frost on the ends
        px, py, pz = at(i, 1.0)
        m.ball((px, py, pz - 2), (3.6 * k, 4.4 * k, 3 * k), FROST, 5, 3)


def snowcap(m, x, y, z, r, h, colour=SNOW, segs=9, depth=1.0, drips=0.35):
    """Snow settled on a round top: a dome whose edge runs down in drips."""
    ring = lambda up, rr, d: [(x + math.sin(TAU * j / segs) * rr, y - up + (d if j % 2 else 0), z + math.cos(TAU * j / segs) * rr * depth) for j in range(segs)]
    m.rings([[(x, y - h, z)], ring(h * 0.8, r * 0.55, 0), ring(h * 0.35, r * 0.95, h * 0.1), ring(0, r * 1.06, h * drips), ring(-h * 0.1, r * 0.9, h * drips), [(x, y + h * 0.05, z)]],
            lambda i, j: SNOW_DK if i > 2 else colour)


def hoof(m, x, y, z, k=1.0, colour=HOOF):
    """Two cloven toes."""
    for s in (-1, 1):
        m.ball((x + s * 4.6 * k, y - 5 * k, z + 4 * k), (5.4 * k, 6.4 * k, 9 * k), colour, 6, 3)


def paw(m, x, y, z, k, colour, toe=None):
    m.ball((x, y - 6 * k, z + 6 * k), (12 * k, 8 * k, 16 * k), colour, 7, 4)
    if toe:
        for d in (-1, 0, 1):
            m.ball((x + d * 7 * k, y - 4 * k, z + (20 - abs(d) * 3) * k), (4.2 * k, 4 * k, 4 * k), toe, 5, 3)


def climber(m, x, y, z, s, k=1.0, colour='#7a4630~leather'):
    """A small climbing boot: a rolled red sock, a toe cap, a thick sole."""
    m.tube([(x + math.sin(a) * 8 * k, y - 17 * k, z + math.cos(a) * 8 * k, 3.6 * k) for a in (TAU * j / 7 for j in range(7))], RED, 4, 1.0, True)
    m.ball((x + s * k, y - 8 * k, z + 6 * k), (11 * k, 9 * k, 17 * k), colour, 7, 4)
    m.box((x + s * k, y - 1.5 * k, z + 6 * k), (21 * k, 5 * k, 35 * k), '#3c3450~rubber', 0)


def limbs(m, a, b, c, r, colour, hand=None, big=1.5):
    m.tube([(*a, r), (*b, r * 0.92), (*c, r * 0.86)], colour, 6)
    m.ball(c, (r * big, r * big, r * big * 0.9), hand or colour, 7, 4)
