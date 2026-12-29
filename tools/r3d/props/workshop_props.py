"""The Workshop's hand-modelled props, rendered to flat sprites (run inside Blender:
`blender -b -P workshop_props.py -- <outdir> [name ...]`; then `pack_workshop.py`).

Pegboard with its tools, a shelf, a workbench, crates, a barrel, a stack of tyres, an anvil, a toolbox, a pair of cogs, a pendant lamp,
a sawhorse, paint cans, a ladder and a window: every one built from primitives by code, shaded as the Garden's three-tone toon in the
painted Workshop's own colours (cream pegboard, pastel tools, warm wood) and inked by a swollen back-face shell. Hand-made: no scan, no AI,
no download. Licence: ours.
"""
import math
import os
import random
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import props_kit as K  # noqa: E402

K.set_ink((0.17, 0.10, 0.13))
# The sun travels toward the back, down and to the right: the front of a flat prop is lit (the Garden's picture lights its tops instead).
K.LIGHT_DIR = K.Vector((0.45, 0.8, -0.6))
K.set_out(sys.argv[sys.argv.index('--') + 1])
ONLY = sys.argv[sys.argv.index('--') + 2:]
R = math.radians

WOOD = [(0.84, 0.62, 0.40), (0.66, 0.46, 0.30)]
DARK = [(0.64, 0.44, 0.31), (0.46, 0.30, 0.24)]
PEG = [(0.97, 0.92, 0.80), (0.82, 0.74, 0.62)]
STEEL = [(0.72, 0.76, 0.80), (0.50, 0.55, 0.61)]
RUST = [(0.80, 0.45, 0.26), (0.60, 0.32, 0.22)]
PINK = [(0.97, 0.52, 0.64), (0.82, 0.38, 0.52)]
BLUE = [(0.42, 0.72, 0.92), (0.30, 0.55, 0.78)]
GREEN = [(0.52, 0.84, 0.68), (0.38, 0.68, 0.55)]
ORANGE = [(0.97, 0.62, 0.28), (0.84, 0.46, 0.22)]
YELLOW = [(0.99, 0.84, 0.36), (0.90, 0.68, 0.26)]
RED = [(0.88, 0.38, 0.32), (0.70, 0.27, 0.27)]
BLACK = [(0.36, 0.35, 0.42), (0.24, 0.23, 0.30)]
GLASS = [(1.0, 0.95, 0.72), (0.98, 0.86, 0.55)]
CREAM = PEG


def torus(p, at, major, minor, pal, tone, rot=(0, 0, 0), segs=22):
    bpy.ops.mesh.primitive_torus_add(location=at, rotation=rot, major_radius=major, minor_radius=minor,
                                     major_segments=segs, minor_segments=9)
    o = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    p._mat(o, pal, tone)
    p.objs.append(o)
    return o


def gear(p, at, r, teeth, thick, pal, tone=0, hole=0.3, turn=0.0):
    """A cog facing the eye: a disc, a ring of teeth, a hub."""
    p.cyl(at, r, r, thick, pal, tone, segs=26, rot=(R(90), 0, 0))
    for i in range(teeth):
        a = turn + i * math.tau / teeth
        p.box((at[0] + math.sin(a) * r * 1.05, at[1], at[2] + math.cos(a) * r * 1.05),
              (r * 0.34, thick, r * 0.3), pal, 1 - tone if i % 2 else tone, rot=(0, -a, 0), bevel=0.01)
    p.cyl((at[0], at[1] - thick * 0.55, at[2]), r * hole, r * hole, thick * 0.3, pal, 1, segs=14, rot=(R(90), 0, 0))


def wrench(p, at, s, pal):
    x, y, z = at
    p.box((x, y, z), (0.30 * s, 0.14, 1.5 * s), pal, 0, bevel=0.03)
    p.cyl((x, y, z + 0.8 * s), 0.34 * s, 0.34 * s, 0.14, pal, 0, segs=18, rot=(R(90), 0, 0))
    p.box((x - 0.19 * s, y, z + 1.12 * s), (0.14 * s, 0.14, 0.4 * s), pal, 1, bevel=0.02)
    p.box((x + 0.19 * s, y, z + 1.12 * s), (0.14 * s, 0.14, 0.4 * s), pal, 1, bevel=0.02)
    p.cyl((x, y, z - 0.78 * s), 0.2 * s, 0.2 * s, 0.14, pal, 0, segs=14, rot=(R(90), 0, 0))


def hammer(p, at, s, rot=0):
    x, y, z = at
    p.box((x, y, z), (0.2 * s, 0.14, 1.5 * s), WOOD_I, 0, bevel=0.03, rot=(0, R(rot), 0))
    p.box((x, y, z + 0.8 * s), (0.95 * s, 0.24, 0.4 * s), BLUE_I, 0, bevel=0.04, rot=(0, R(rot), 0))
    p.box((x - 0.55 * s, y, z + 0.8 * s), (0.2 * s, 0.22, 0.46 * s), BLUE_I, 1, bevel=0.03, rot=(0, R(rot), 0))


WOOD_I = 0
BLUE_I = 0


def build_pegboard(name):
    global WOOD_I, BLUE_I
    p = K.Prop(name, [PEG, WOOD, PINK, BLUE, GREEN, ORANGE, STEEL, DARK, YELLOW])
    WOOD_I, BLUE_I = 1, 3
    W, H = 7.2, 4.4
    p.box((0, 0, H / 2), (W, 0.16, H), 0, 0, bevel=0.05)
    for sx in (-1, 1):
        p.box((sx * (W / 2 + 0.08), -0.02, H / 2), (0.26, 0.3, H + 0.3), 1, 0, bevel=0.05)
    for z in (-0.08, H + 0.08):
        p.box((0, -0.02, z), (W + 0.6, 0.3, 0.26), 1, 1, bevel=0.05)
    for ix in range(17):
        for iz in range(10):
            p.cyl((-W / 2 + 0.42 + ix * 0.4, -0.085, 0.4 + iz * 0.4), 0.05, 0.05, 0.03, 7, 1, segs=6, rot=(R(90), 0, 0))
    y = -0.24
    wrench(p, (-2.9, y, 2.75), 1.25, 2)
    hammer(p, (-1.7, y, 2.6), 1.2)
    gear(p, (0.35, y, 3.25), 0.68, 11, 0.22, 4, 0)
    gear(p, (1.2, y, 2.35), 0.5, 9, 0.22, 5, 0, turn=0.2)
    gear(p, (-0.2, y, 2.05), 0.44, 8, 0.22, 4, 1, turn=0.1)
    torus(p, (2.7, y, 3.15), 0.62, 0.11, 5, 0, rot=(R(90), 0, 0))
    torus(p, (2.7, y - 0.02, 3.15), 0.42, 0.1, 5, 1, rot=(R(90), 0, 0))
    # A saw hung low, with a row of teeth.
    p.box((-1.2, y, 0.95), (3.0, 0.05, 0.5), 6, 0, bevel=0.01)
    p.box((-2.9, y - 0.03, 0.98), (0.7, 0.14, 0.55), 5, 0, bevel=0.05)
    for i in range(18):
        p.box((-2.55 + i * 0.17, y, 0.66), (0.12, 0.05, 0.16), 6, 1, rot=(0, R(45), 0), bevel=0)
    # A tape measure, a pair of pliers and some hooks.
    p.cyl((1.5, y, 1.1), 0.38, 0.38, 0.2, 8, 0, segs=16, rot=(R(90), 0, 0))
    p.cyl((1.5, y - 0.12, 1.1), 0.14, 0.14, 0.1, 6, 1, segs=10, rot=(R(90), 0, 0))
    p.box((2.5, y, 1.15), (0.22, 0.12, 1.1), 2, 0, bevel=0.03, rot=(0, R(8), 0))
    p.box((2.78, y, 1.15), (0.22, 0.12, 1.1), 2, 1, bevel=0.03, rot=(0, R(-8), 0))
    for hx, hz in ((-2.9, 3.6), (-1.7, 3.5), (0.35, 3.95), (2.7, 3.8), (-1.2, 1.25), (1.5, 1.5)):
        p.cyl((hx, y + 0.02, hz), 0.05, 0.05, 0.2, 6, 0, segs=6, rot=(R(90), 0, 0))
    return p.finish(0.05)


def build_shelf(name):
    p = K.Prop(name, [WOOD, DARK, RED, BLUE, YELLOW, GLASS, STEEL, GREEN, PEG])
    W, H = 3.6, 4.0
    for sx in (-1, 1):
        p.box((sx * W / 2, 0.0, H / 2), (0.24, 0.7, H), 1, 0, bevel=0.04)
    for z in (0.5, 1.7, 2.9, 4.0):
        p.box((0, 0, z), (W, 0.74, 0.18), 0, 0, bevel=0.04)
    p.box((0, 0.3, 2.0), (W, 0.06, 3.8), 1, 1, bevel=0.01)
    # Paint tins, jars, and a box on each shelf.
    for i, (x, c) in enumerate(((-1.2, 2), (-0.55, 3), (0.1, 4), (0.75, 7))):
        p.cyl((x, -0.1, 0.59 + 0.28), 0.27, 0.27, 0.56, c, 0, segs=14)
        p.cyl((x, -0.1, 0.9), 0.29, 0.29, 0.06, 6, 0, segs=14)
    p.box((1.35, -0.05, 0.85), (0.6, 0.5, 0.52), 8, 0, bevel=0.04)
    for i, x in enumerate((-1.3, -0.7, -0.1)):
        p.cyl((x, -0.1, 1.82 + 0.38), 0.24, 0.24, 0.76, 5, 0, segs=12)
        p.cyl((x, -0.1, 2.26), 0.2, 0.2, 0.1, 6, 1, segs=10)
        p.blob((x, -0.1, 1.95), 0.17, 4, i % 2, squash=(1, 1, 1.1))
    p.box((0.7, -0.05, 2.1), (1.0, 0.5, 0.58), 0, 1, bevel=0.05)
    p.box((1.1, -0.05, 2.5), (0.6, 0.45, 0.32), 2, 0, bevel=0.04, rot=(0, 0, R(8)))
    for i, x in enumerate((-1.2, -0.4, 0.4)):
        p.cyl((x, -0.1, 3.14 + 0.2), 0.3, 0.3, 0.4, (2, 3, 7)[i], 0, segs=14)
        p.cyl((x, -0.1, 3.38), 0.32, 0.32, 0.05, 6, 0, segs=14)
    p.box((1.2, -0.05, 3.3), (0.8, 0.5, 0.45), 8, 1, bevel=0.04)
    return p.finish(0.05)


def build_workbench(name):
    p = K.Prop(name, [WOOD, DARK, STEEL, RED, YELLOW, BLUE, GLASS, PEG])
    W = 5.0
    p.box((0, 0, 1.78), (W, 1.5, 0.26), 0, 0, bevel=0.05)
    p.box((0, -0.76, 1.55), (W, 0.1, 0.22), 1, 0, bevel=0.03)
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.box((sx * (W / 2 - 0.2), sy * 0.55, 0.84), (0.22, 0.22, 1.7), 1, 0, bevel=0.04)
    p.box((0, 0, 0.55), (W - 0.2, 1.3, 0.14), 0, 1, bevel=0.03)
    p.box((0, 0.6, 1.0), (W - 0.2, 0.08, 1.0), 1, 1, bevel=0.01)
    # Vice on the left: a block, a jaw, a screw and a handle.
    p.box((-1.8, -0.1, 2.12), (0.9, 0.7, 0.4), 2, 0, bevel=0.06)
    p.box((-1.8, -0.55, 2.2), (0.9, 0.3, 0.55), 2, 1, bevel=0.05)
    p.cyl((-1.8, -0.95, 2.14), 0.09, 0.09, 0.9, 2, 0, segs=8, rot=(R(90), 0, 0))
    p.cyl((-1.8, -1.35, 2.14), 0.07, 0.07, 0.9, 2, 1, segs=8, rot=(0, R(90), 0))
    # A tin, a jar, a toolbox and a hammer lying down.
    p.cyl((0.1, -0.1, 2.15), 0.3, 0.3, 0.5, 3, 0, segs=14)
    p.cyl((0.1, -0.1, 2.42), 0.32, 0.32, 0.06, 2, 0, segs=14)
    p.cyl((0.85, -0.2, 2.1), 0.25, 0.25, 0.4, 6, 0, segs=12)
    p.cyl((0.85, -0.2, 2.34), 0.2, 0.2, 0.08, 4, 1, segs=10)
    p.box((1.8, -0.1, 2.15), (1.2, 0.6, 0.5), 3, 0, bevel=0.07)
    p.box((1.8, -0.1, 2.45), (1.15, 0.55, 0.1), 3, 1, bevel=0.03)
    p.box((1.8, -0.12, 2.6), (0.6, 0.08, 0.14), 2, 0, bevel=0.03)
    p.box((-0.7, -0.4, 1.99), (1.0, 0.18, 0.16), 0, 1, bevel=0.03, rot=(0, 0, R(14)))
    p.box((-0.15, -0.3, 2.02), (0.38, 0.28, 0.2), 5, 0, bevel=0.04, rot=(0, 0, R(14)))
    # Rolls of paper and a bin underneath.
    p.cyl((1.6, 0.1, 0.35), 0.4, 0.34, 0.6, 3, 0, segs=14)
    return p.finish(0.05)


def build_crate(p, at, turn, big=1.0):
    x, y, z = at
    s = big
    p.box((x, y, z + 0.55 * s), (1.4 * s, 1.4 * s, 1.1 * s), 0, 0, rot=(0, 0, R(turn)), bevel=0.05)
    c, n = math.cos(R(turn)), math.sin(R(turn))
    for dz in (0.2, 0.55, 0.9):
        p.box((x + n * 0.72 * s, y - c * 0.72 * s, z + dz * s), (1.5 * s, 0.08, 0.2 * s), 1, 0, rot=(0, 0, R(turn)), bevel=0.02)
    p.box((x + n * 0.74 * s, y - c * 0.74 * s, z + 0.55 * s), (1.9 * s, 0.07, 0.15 * s), 1, 1, rot=(0, R(38), R(turn)), bevel=0.02)
    for sx in (-1, 1):
        p.box((x + c * sx * 0.68 * s + n * 0.7 * s, y + n * sx * 0.68 * s - c * 0.7 * s, z + 0.55 * s), (0.14 * s, 0.14, 1.15 * s), 1, 1, rot=(0, 0, R(turn)), bevel=0.02)


def build_crates(name):
    p = K.Prop(name, [WOOD, DARK])
    build_crate(p, (-0.75, 0.0, 0.0), -4)
    build_crate(p, (0.78, 0.05, 0.0), 3, 0.92)
    build_crate(p, (-0.2, 0.0, 1.1), 11, 0.88)
    return p.finish(0.04)


def build_barrel(name):
    p = K.Prop(name, [WOOD, STEEL, DARK, RUST])
    p.cyl((0, 0, 0.42), 0.66, 0.82, 0.84, 0, 0, segs=20)
    p.cyl((0, 0, 1.2), 0.82, 0.66, 0.72, 0, 0, segs=20)
    for z, r in ((0.22, 0.72), (0.64, 0.82), (1.04, 0.83), (1.4, 0.72)):
        p.cyl((0, 0, z), r + 0.03, r + 0.03, 0.12, 1 if z < 1 else 3, 0, segs=20)
    p.cyl((0, 0, 1.58), 0.66, 0.66, 0.06, 2, 0, segs=20)
    return p.finish(0.04)


def build_tyres(name):
    p = K.Prop(name, [BLACK, STEEL])
    for i, (x, dz) in enumerate(((0.0, 0.34), (0.06, 0.88), (-0.05, 1.42))):
        torus(p, (x, 0, dz), 0.78, 0.34, 0, i % 2, segs=24)
    p.cyl((-0.05, 0, 1.62), 0.5, 0.5, 0.06, 1, 0, segs=18)
    p.cyl((-0.05, 0, 1.66), 0.16, 0.16, 0.06, 1, 1, segs=10)
    return p.finish(0.04)


def build_anvil(name):
    p = K.Prop(name, [STEEL, RUST, WOOD, DARK])
    p.cyl((0, 0, 0.35), 0.78, 0.7, 0.7, 2, 0, segs=14)
    p.box((0, 0, 0.8), (1.3, 0.9, 0.2), 0, 1, bevel=0.04)
    p.box((0, 0, 1.15), (0.6, 0.6, 0.55), 0, 0, bevel=0.05)
    p.box((0, 0, 1.6), (2.0, 0.86, 0.4), 0, 0, bevel=0.07)
    p.box((0, 0, 1.78), (1.7, 0.8, 0.06), 0, 1, bevel=0.01)
    p.cyl((1.3, 0, 1.6), 0.4, 0.1, 0.9, 0, 0, segs=10, rot=(0, R(90), 0))
    p.box((-1.15, 0, 1.62), (0.4, 0.6, 0.3), 0, 1, bevel=0.04)
    return p.finish(0.04)


def build_toolbox(name):
    p = K.Prop(name, [RED, STEEL, YELLOW])
    p.box((0, 0, 0.42), (1.8, 0.8, 0.84), 0, 0, bevel=0.1)
    p.box((0, 0, 0.9), (1.86, 0.86, 0.16), 0, 1, bevel=0.06)
    for sx in (-1, 1):
        p.box((sx * 0.55, -0.43, 0.62), (0.22, 0.08, 0.2), 1, 0, bevel=0.02)
        p.box((sx * 0.55, -0.43, 0.88), (0.22, 0.08, 0.1), 1, 1, bevel=0.02)
    torus(p, (0, 0, 1.05), 0.52, 0.07, 1, 0, rot=(R(90), 0, 0), segs=16)
    p.box((0, -0.44, 0.45), (1.2, 0.05, 0.22), 2, 0, bevel=0.02)
    return p.finish(0.04)


def build_gears(name):
    p = K.Prop(name, [STEEL, RUST, ORANGE])
    gear(p, (-0.55, 0, 1.0), 1.0, 14, 0.34, 0, 0, hole=0.32)
    gear(p, (1.0, -0.06, 0.78), 0.62, 10, 0.34, 1, 0, hole=0.34, turn=0.15)
    gear(p, (0.15, -0.1, 0.38), 0.32, 8, 0.36, 2, 0, hole=0.3)
    return p.finish(0.045)


def build_lamp(name):
    p = K.Prop(name, [RUST, GLASS, DARK, YELLOW])
    p.cyl((0, 0, 3.0), 0.025, 0.025, 2.0, 2, 0, segs=6)
    p.cyl((0, 0, 2.05), 0.1, 0.1, 0.2, 2, 0, segs=8)
    p.cyl((0, 0, 1.7), 0.7, 0.2, 0.62, 0, 0, segs=20)
    p.cyl((0, 0, 1.38), 0.72, 0.72, 0.06, 0, 1, segs=20)
    p.blob((0, -0.02, 1.32), 0.3, 1, 0, squash=(1, 1, 1.1), subdiv=2)
    return p.finish(0.04)


def build_sawhorse(name):
    p = K.Prop(name, [WOOD, DARK])
    p.box((0, 0, 1.05), (2.4, 0.22, 0.24), 0, 0, bevel=0.04)
    for sx in (-1, 1):
        for sy in (-1, 1):
            p.box((sx * 0.9 + sx * 0.12, sy * 0.28, 0.52), (0.16, 0.14, 1.1), 1, 0, rot=(R(sy * 14), R(sx * -9), 0), bevel=0.03)
    p.box((0, 0, 0.5), (1.6, 0.1, 0.12), 1, 1, bevel=0.02)
    return p.finish(0.035)


def build_paintcans(name):
    p = K.Prop(name, [STEEL, PINK, BLUE, GREEN, YELLOW])
    for x, c in ((-0.55, 1), (0.0, 2), (0.55, 3)):
        p.cyl((x, 0, 0.25), 0.28, 0.28, 0.5, c, 0, segs=14)
        p.cyl((x, 0, 0.53), 0.3, 0.3, 0.06, 0, 0, segs=14)
        p.cyl((x, 0, 0.57), 0.2, 0.2, 0.04, c, 1, segs=12)
    p.blob((-0.55, -0.3, 0.12), 0.34, 1, 0, squash=(1.4, 1, 0.3), subdiv=2)
    p.cyl((0.05, -0.33, 0.62), 0.14, 0.14, 0.04, 4, 0, segs=10)
    return p.finish(0.03)


def build_ladder(name):
    p = K.Prop(name, [WOOD, DARK])
    for sx in (-1, 1):
        p.box((sx * 0.55, 0, 1.7), (0.14, 0.12, 3.4), 0, 0, bevel=0.03)
    for i in range(7):
        p.box((0, 0, 0.35 + i * 0.5), (1.1, 0.1, 0.1), 1, 0, bevel=0.02)
    return p.finish(0.035)


def build_window(name):
    p = K.Prop(name, [WOOD, GLASS, DARK])
    W, H = 2.6, 3.0
    p.box((0, 0.05, H / 2), (W - 0.3, 0.06, H - 0.3), 1, 0, bevel=0)
    for sx in (-1, 1):
        p.box((sx * W / 2, 0, H / 2), (0.3, 0.3, H), 0, 0, bevel=0.04)
    for z in (0.0, H):
        p.box((0, 0, z), (W + 0.3, 0.34, 0.3), 0, 1, bevel=0.04)
    p.box((0, -0.04, H / 2), (0.14, 0.14, H), 0, 0, bevel=0.02)
    p.box((0, -0.04, H * 0.55), (W, 0.14, 0.14), 0, 0, bevel=0.02)
    p.box((0, -0.26, -0.22), (W + 0.5, 0.5, 0.16), 0, 1, bevel=0.03)
    return p.finish(0.045)


BUILDERS = {n: globals()['build_' + n] for n in
            ('pegboard', 'shelf', 'workbench', 'crates', 'barrel', 'tyres', 'anvil', 'toolbox', 'gears', 'lamp',
             'sawhorse', 'paintcans', 'ladder', 'window')}
SIZES = {'pegboard': 1000, 'shelf': 720, 'workbench': 800, 'crates': 560, 'barrel': 340, 'tyres': 340, 'anvil': 380,
         'toolbox': 320, 'gears': 560, 'lamp': 320, 'sawhorse': 480, 'paintcans': 300, 'ladder': 340, 'window': 520}


def main():
    os.makedirs(K.OUT, exist_ok=True)
    for name in ONLY or list(BUILDERS):
        K.reset()
        cam = K.scene_setup()
        sun = bpy.data.lights.new('sun', 'SUN')
        so = bpy.data.objects.new('sun', sun)
        bpy.context.scene.collection.objects.link(so)
        ob = BUILDERS[name](name)
        ob.rotation_euler = (0, 0, 0)
        d = K.LIGHT_DIR.normalized()
        so.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        so.location = (-4, -6, 8)
        sun.energy = 3.0
        K.render(name, ob, cam, SIZES[name])
        print('rendered', name, flush=True)


main()
