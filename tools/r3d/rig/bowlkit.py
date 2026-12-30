"""What the Gutter Gang shares (the Bowling Alley, docs/WORLD_BOWLING_2026-12-30.md) on top of the rig kit: the gang's
mark (a rust bow tie with a cream button, as Sir Gutterball wears), a heavy V brow, mean eyes, a toothy sneer, a
bowling shoe, a white glove, a pin's outline, and the two clips every body needs in its own words (`recoil`, `blown`)."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403

RUST, RUST_DK, CREAM = '#b5442f', '#7f2c26', '#f8edd4'
PIN, PIN_SH, BAND = '#fff8ea', '#e8d6c6', '#dc3d52'


def ring(cx, y, r, thick, colour, m, n=12, flat=0.9, cz=0.0):
    m.tube([(cx + math.sin(a) * r, y, cz + math.cos(a) * r * flat, thick) for a in (2 * math.pi * j / n for j in range(n))], colour, 4, 1.0, True)


def bow(m, x, y, z, k=1.0, n=5):
    """The gang's bow tie: two rust wings and a cream button."""
    for s in (-1, 1):
        m.tube([(x + s * 3 * k, y, z, 4 * k), (x + s * 13 * k, y, z + 1, 9 * k), (x + s * 19 * k, y, z, 8 * k)], RUST, n, 0.5)
    m.ball((x, y, z + 3 * k), (5.5 * k, 5.5 * k, 4 * k), CREAM, 7, 4)


def eyes(m, on, y, gap, r, lift=0.0, brow=True, look=(0, 2), white=WHITE, tilt=22, thick=1.0, cx=128, lite=False):
    """Mean eyes on an egg, and the gang's heavy V over them."""
    for s in (-1, 1):
        p = on.front(cx + s * gap, y, lift)
        m.ball(p, (r, r * 1.1, r * 0.55), white, 7 if lite else 9, 3 if lite else 5)
        m.ball((p[0] - s * r * 0.2 + look[0], p[1] + look[1], p[2] + r * 0.42), (r * 0.46, r * 0.55, r * 0.26), INK, 5 if lite else 7, 3 if lite else 4)
        if not lite:
            m.ball((p[0] - s * r * 0.2 + look[0] - r * 0.16, p[1] + look[1] - r * 0.22, p[2] + r * 0.62), r * 0.15, WHITE, 4, 3)
        if brow:
            m.box((p[0] + s * 1.5, p[1] - r * 0.98, p[2] + r * 0.4), (r * 2.7, r * 0.8 * thick, r * 0.9), INK, 0 if lite else 1.2, (0, 0, -s * tilt))


def sneer(m, on, x, y, w, h, teeth=4, out=0.6, lite=False):
    """A crooked open grin: a dark hollow and a row of teeth along its top."""
    z = on.front(x, y, out)[2]
    m.ball((x, y, z - 1), (w, h, 4), MOUTH, 10, 4)
    for i in range(teeth):
        k = (i + 0.5) / teeth * 2 - 1
        tx = x + k * w * 0.72
        p = on.front(tx, y - h * 0.42 * math.sqrt(1 - k * k * 0.6), out + 3)
        m.box(p, (w * 1.3 / teeth, h * 0.62, 3.4), TOOTH, 0 if lite else 0.8, (0, 0, k * 9))


def shoe(m, x, y, z, s=1, k=1.0, top=RUST, toe=CREAM, n=8):
    """A bowling shoe, its toe to the eye: two colours, a pale sole, laces."""
    m.ball((x, y, z + 2 * k), (11 * k, 9 * k, 14 * k), top, n, 4)
    m.ball((x + s, y + 1.5 * k, z + 14 * k), (10.5 * k, 7.5 * k, 9 * k), toe, n, 3 if n < 8 else 4)
    m.box((x, y + 8 * k, z + 5 * k), (21 * k, 4 * k, 35 * k), '#c98c55', 1.4)
    for i in (0, 1):
        m.box((x, y - (6.5 - i * 2.6) * k, z + (7 + i * 5) * k), (10 * k, 2 * k, 2 * k), WHITE, 0, (24, 0, 0))


def hand(m, x, y, z, k=1.0, s=1, lite=False):
    """A chunky glove: a cuff, a mitten and a thumb."""
    ring(x - s * 1.5 * k, y - 6 * k, 7 * k, 3 * k, GLOVE, m, 7, 0.9, z)
    m.ball((x, y + 4 * k, z), (10 * k, 10.5 * k, 8 * k), GLOVE, 7 if lite else 8, 4 if lite else 5)
    m.tube([(x - s * 6 * k, y + 1 * k, z + 4 * k, 4 * k), (x - s * 12 * k, y + 5 * k, z + 9 * k, 3.4 * k)], GLOVE, 5)
    for i in () if lite else (-1, 1):
        m.tube([(x + i * 3 * k, y + 6 * k, z + 7 * k, 0.9 * k), (x + i * 3 * k, y + 13 * k, z + 4 * k, 0.9 * k)], GLOVE_DK, 3)


def pin(m, cx, top, foot, r, cz=0.0, segs=12, bands=True, look=''):
    """A bowling pin turned about its own line; returns the egg its belly's face sits on."""
    h = foot - top
    at = lambda t: top + h * t  # noqa: E731
    rows = [(at(0), 0), (at(.03), r * .32), (at(.12), r * .52), (at(.3), r * .4), (at(.46), r * .64),
            (at(.62), r * .98), (at(.76), r * .97), (at(1), r * .56)]
    m.lathe(cx, rows, PIN + look, segs, cz, 0.94)
    if bands:
        for t in (.245, .325):
            ring(cx, at(t), r * .425, r * .075, BAND, m, max(7, segs - 1), 0.94, cz)
    return Egg((cx, at(.68), cz), (r, h * .3, r * .94))


def bone(a, b, parent=None):
    return (a, b, parent)


def recoil(parts, core='body', back=-28, hop=3, spin=8):
    """A hard hit: thrown back, a rebound, and rest. `parts`: how far each limb flies, (rx, ry, rz)."""
    zero = {core: (0, 0, 0)}
    far = {core: (back, 0, spin, 0, 2, hop)}
    near = {core: (-back * .5, 0, -spin * .5, 0, -1, 0)}
    for n, v in parts.items():
        far[n] = v
        near[n] = tuple(-a * .35 for a in v)
    return once(10, [(0, zero), (2, far), (5, near), (7, {n: tuple(-a * .3 for a in v) for n, v in near.items()}), (10, zero)])


def blown(parts, core='body', turn=1, side=0):
    """Beaten: flung into the air, head over heels, every limb trailing, ending on its back, limp."""
    def at(k, j):
        return {n: tuple(a * k * (1 if (i + j) % 2 else .5) for a in v) for i, (n, v) in enumerate(parts.items())}
    return once(24, [
        (0, {core: (0, 0, 0)}),
        (2, {core: (12, 0, 0, 0, 0, -3), **at(-.3, 0)}),
        (5, {core: (-70 * turn, side, 20, 0, 2, 9), **at(1.2, 0)}),
        (10, {core: (-190 * turn, -side, -16, 0, 2, 12), **at(-.7, 1)}),
        (15, {core: (-300 * turn, side, 12, 0, 1, 8), **at(1, 1)}),
        (20, {core: (-405 * turn, 0, -6, 0, 0, 1), **at(-.5, 0)}),
        (24, {core: (-398 * turn, 0, 0, 0, 0, 1), **at(.8, 1)}),
    ])


def out():
    return os.path.abspath(sys.argv[sys.argv.index('--') + 1])
