"""The Crowling: the Scare Crew's small crow minion (docs/STRATEGY_VILLAINS_2026-12-29.md). A fat round crow in
crow purple and pumpkin orange, a thick V brow, a purple neckerchief and a tiny straw hat. Modelled facing the
eye (x right, y down in pixels of a 256 box, z toward the eye), 8 bones, six clips.
Run: blender -b --python crowling.py -- out.glb   (R3D_LOOK=<folder> leaves flat stills of every key frame)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403

PURPLE, PURPLE_DK, PURPLE_LT = '#4a3475', '#33224f', '#6b4f9c'
BELLY = '#7a5fae'
ORANGE, ORANGE_DK = '#f28b25', '#d2661a'
SCARF, SCARF_DK = '#d36bff', '#a23fd6'
STRAW, STRAW_DK = '#e4c25c', '#c79a35'
EYE = '#fbfaf5'


def build(variant='crowling'):
    pie = variant == 'magpie'
    m = RigModel(variant)
    # -- body (the root) -------------------------------------------------------------------------
    m.part('body')
    m.egg((128, 150, -2), (50, 46, 44), PURPLE, 12, 6)
    m.ball((128, 160, 28), (34, 34, 22), BELLY, 10, 5)
    # The Scare Crew's neckerchief: a ring round the neck, a knot and a pumpkin patch.
    m.tube([(128 + math.sin(a) * 38, 126 + math.cos(a) * 5 + (14 if abs(a - math.pi) < 1.2 else 0) * (1 - abs(a - math.pi) / 1.2),
             -6 + math.cos(a) * 36, 10.5) for a in (2 * math.pi * j / 10 for j in range(10))], SCARF, 4, 1.0, True)  # ring
    m.ball((128, 150, 36), (22, 25, 8), SCARF, 7, 4)
    m.ball((128, 133, 42), (11, 10, 7), SCARF_DK, 6, 3)
    m.ball((128, 152, 45), (9, 10, 3), ORANGE, 5, 3)
    if pie:  # the swag sack, slung on its back
        m.ball((128, 168, -52), (34, 40, 30), '#b89a6a', 9, 5)
        m.ball((128, 140, -50), (12, 8, 10), '#8a6f48', 6, 3)
        m.ball((128, 168, -30), (10, 10, 4), GOLD, 6, 3)
    # -- head ------------------------------------------------------------------------------------
    m.part('head')
    head = m.egg((128, 96, 12), (40, 36, 36), PURPLE, 12, 6)
    for s in (-1, 1):
        p = head.front(128 + s * 16, 98, -4)
        m.ball(p, (12, 13, 7), EYE, 8, 4)
        m.ball((p[0] - s * 1.5, p[1] + 2, p[2] + 5), (5.5, 6.5, 3.5), INK, 5, 3)
        m.box((p[0] + s * 1, p[1] - 12, p[2] + 5), (36, 11, 11), INK, 0, (0, 0, -s * 26))
        m.tube([(128 + s * 8, 62, 4, 6), (128 + s * 18, 48, -2, 2.6)], PURPLE_DK, 3)
    if pie:  # a robber's eye mask and no hat
        m.box((128, 98, 26), (74, 15, 9), INK, 2)
    else:
        m.ball((128, 70, 8), (36, 5, 32), STRAW_DK, 10, 2)
        m.ball((128, 62, 8), (21, 15, 19), STRAW, 8, 4)
        m.ball((128, 68, 8), (23, 5, 21), SCARF, 8, 2)
    m.tube([(128, 106, 44, 15), (128, 108, 64, 11), (128, 110, 84, 3.4)], ORANGE, 6)
    # -- jaw -------------------------------------------------------------------------------------
    m.part('jaw')
    m.tube([(128, 120, 46, 10), (128, 123, 64, 7), (128, 124, 80, 2.6)], ORANGE_DK, 5)
    m.ball((128, 121, 60), (6, 3, 11), '#e0504c', 5, 3)
    # -- wings (hang down and out; the flap raises them) ------------------------------------------
    for s, n in ((-1, 'wing_l'), (1, 'wing_r')):
        m.part(n)
        sh = (128 + s * 30, 138, -8)
        m.tube([(*sh, 17), (128 + s * 62, 158, -12, 21), (128 + s * 88, 190, -16, 13)], PURPLE_LT, 6, 0.55)
        for i in range(3):
            a = 60 + i * 12
            m.tube([(128 + s * a, 164 + i * 3, -16, 9), (128 + s * (a + 28 - i * 5), 214 - i * 6, -22, 3.4)],
                   PURPLE_DK if i % 2 else PURPLE, 4, 0.5)
    # -- legs ------------------------------------------------------------------------------------
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        x = 128 + s * 22
        m.tube([(x, 184, 0, 6.5), (x + s * 2, 234, 6, 5)], ORANGE, 5)
        for t in (-1, 0, 1):
            m.tube([(x + s * 2, 236, 6, 4.8), (x + s * 2 + t * 11, 240, 26 - abs(t) * 5, 2.6)], ORANGE_DK, 3)
    # -- tail ------------------------------------------------------------------------------------
    m.part('tail')
    for t in (-1, 0, 1):
        m.tube([(128 + t * 4, 172, -34, 10), (128 + t * 16, 190, -56, 7), (128 + t * 28, 208, -70, 2.8)],
               PURPLE_DK if t else PURPLE, 4, 0.6)
    return m


BONES = {
    'body': ((128, 170, 0), (128, 140, 0), None),
    'head': ((128, 128, 6), (128, 90, 10), 'body'),
    'jaw': ((128, 114, 46), (128, 124, 82), 'head'),
    'wing_l': ((98, 138, -8), (40, 190, -16), 'body'),
    'wing_r': ((158, 138, -8), (216, 190, -16), 'body'),
    'leg_l': ((106, 182, 0), (104, 238, 6), 'body'),
    'leg_r': ((150, 182, 0), (152, 238, 6), 'body'),
    'tail': ((128, 176, -34), (128, 208, -70), 'body'),
}


def key(**bones):
    """One pose: bone=(rx, ry, rz[, dx, dy, dz]); degrees, and shifts in hundredths of the box (world axes)."""
    return {n: ((v[0], v[1], v[2]), (v[3], v[4], v[5]) if len(v) > 3 else (0, 0, 0)) for n, v in bones.items()}


def wings(l, r=None, extra=0):
    """Both wings raised by `l` degrees (the right one the mirror)."""
    return {'wing_l': (0, l, 0), 'wing_r': (0, -(l if r is None else r), 0)}


CLIPS = {
    'idle': (36, {
        0: key(body=(0, 0, 0), head=(0, 0, 0), tail=(0, 0, 0), **wings(0)),
        9: key(body=(0, 0, 2, 0, 0, -0.6), head=(-4, 0, 7), tail=(0, 8, 0), **wings(3)),
        18: key(body=(0, 0, 0, 0, 0, -1.2), head=(3, -16, -4), tail=(0, -6, 0), **wings(-2)),
        27: key(body=(0, 0, -2, 0, 0, -0.6), head=(-3, 4, -7), tail=(0, 6, 0), **wings(3)),
        36: key(body=(0, 0, 0), head=(0, 0, 0), tail=(0, 0, 0), **wings(0)),
    }),
    'walk': (16, {
        0: key(body=(-5, 5, 0, 0, 0, 0), head=(5, 0, 0, 0, 0, -0.5), leg_l=(-38, 0, 0, 0, 0, 3), leg_r=(34, 0, 0),
               tail=(0, 10, 0), **wings(8, 2)),
        4: key(body=(-5, 0, 0, 0, 0, 3), head=(8, 0, 0, 0, 0, 0.5), leg_l=(0, 0, 0), leg_r=(0, 0, 0, 0, 0, 1),
               tail=(0, 0, 0), **wings(2, 8)),
        8: key(body=(-5, -5, 0, 0, 0, 0), head=(5, 0, 0, 0, 0, -0.5), leg_l=(34, 0, 0), leg_r=(-38, 0, 0, 0, 0, 3),
               tail=(0, -10, 0), **wings(2, 8)),
        12: key(body=(-5, 0, 0, 0, 0, 3), head=(8, 0, 0, 0, 0, 0.5), leg_l=(0, 0, 0, 0, 0, 1), leg_r=(0, 0, 0),
                tail=(0, 0, 0), **wings(8, 2)),
        16: key(body=(-5, 5, 0, 0, 0, 0), head=(5, 0, 0, 0, 0, -0.5), leg_l=(-38, 0, 0, 0, 0, 3), leg_r=(34, 0, 0),
                tail=(0, 10, 0), **wings(8, 2)),
    }),
    'fly': (12, {
        0: key(body=(-8, 0, 0, 0, 0, -1), head=(6, 0, 0), leg_l=(55, 0, 0), leg_r=(55, 0, 0), tail=(14, 0, 0), **wings(100)),
        4: key(body=(-12, 0, 0, 0, 0, 5), head=(10, 0, 0), leg_l=(60, 0, 0), leg_r=(60, 0, 0), tail=(-10, 0, 0), **wings(-38)),
        8: key(body=(-10, 0, 0, 0, 0, 2), head=(8, 0, 0), leg_l=(58, 0, 0), leg_r=(58, 0, 0), tail=(4, 0, 0), **wings(26)),
        12: key(body=(-8, 0, 0, 0, 0, -1), head=(6, 0, 0), leg_l=(55, 0, 0), leg_r=(55, 0, 0), tail=(14, 0, 0), **wings(100)),
    }),
    'hit': (10, {
        0: key(body=(0, 0, 0), head=(0, 0, 0), **wings(0)),
        2: key(body=(-24, 0, 4, 0, 0, 2), head=(-34, 0, 12), jaw=(40, 0, 0), leg_l=(-22, 0, 0), leg_r=(-22, 0, 0),
               tail=(30, 0, 0), **wings(78)),
        5: key(body=(12, 0, -3, 0, 0, 0), head=(18, 0, -8), jaw=(20, 0, 0), leg_l=(10, 0, 0), leg_r=(10, 0, 0),
               tail=(-12, 0, 0), **wings(34)),
        10: key(body=(0, 0, 0), head=(0, 0, 0), **wings(0)),
    }),
    'defeat': (24, {
        0: key(body=(0, 0, 0), head=(0, 0, 0), **wings(0)),
        3: key(body=(-14, 0, 6, 0, 0, 3), head=(-30, 0, 18), jaw=(45, 0, 0), leg_l=(-50, 0, 0), leg_r=(-30, 0, 0),
               tail=(30, 0, 0), **wings(105)),
        7: key(body=(-8, 0, -6), head=(-10, 0, -22), jaw=(50, 0, 0), leg_l=(-20, 0, 0), leg_r=(-55, 0, 0),
               tail=(-10, 0, 0), **wings(-30)),
        12: key(body=(-14, 0, 5), head=(-6, 0, 20), jaw=(55, 0, 0), leg_l=(-45, 0, 0), leg_r=(-25, 0, 0),
                tail=(20, 0, 0), **wings(45)),
        18: key(body=(-18, 0, -3), head=(12, 0, -14), jaw=(55, 0, 0), leg_l=(-30, 0, 0), leg_r=(-40, 0, 0),
                tail=(10, 0, 0), **wings(-18)),
        24: key(body=(-20, 0, 0), head=(26, 0, 8), jaw=(60, 0, 0), leg_l=(-38, 0, 0), leg_r=(-32, 0, 0),
                tail=(0, 0, 0), **wings(-28)),
    }),
    'attack': (18, {
        0: key(body=(0, 0, 0), head=(0, 0, 0), **wings(0)),
        5: key(body=(-14, 0, 0, 0, 0, 1), head=(-16, 0, 0), jaw=(34, 0, 0), tail=(20, 0, 0),
               wing_l=(0, 20, 0), wing_r=(0, -112, 0)),
        9: key(body=(22, 0, 0, 0, 0, -1), head=(20, 0, 0), jaw=(6, 0, 0), tail=(-14, 0, 0),
               wing_l=(0, 6, 0), wing_r=(0, 26, 0)),
        13: key(body=(14, 0, 0), head=(12, 0, 0), jaw=(0, 0, 0), tail=(-6, 0, 0),
                wing_l=(0, 4, 0), wing_r=(0, 12, 0)),
        18: key(body=(0, 0, 0), head=(0, 0, 0), **wings(0)),
    }),
}

CLIPS['dizzy'] = (28, {
    f: key(body=(sw(f / 28, 10), sw(f / 28, 12, .25), sw(f / 28, 10, .5), 0, 0, -1), head=(sw(f / 28, 22), sw(f / 28, 22, .25), sw(f / 28, 30, .5)), jaw=(30, 0, 0),
           leg_l=(sw(f / 28, 14), 0, 0), leg_r=(sw(f / 28, 14, .5), 0, 0), tail=(sw(f / 28, 16), 0, sw(f / 28, 24, .25)), **wings(30 + sw(f / 28, 30, .2), 30 + sw(f / 28, 30, .7)))
    for f in range(0, 29, 2)})

if __name__ == '__main__':
    build().export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), BONES, CLIPS)
