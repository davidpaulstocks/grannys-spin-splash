"""Captain Zorp, the Space Station's villain and the last of them all: three eyes, four tentacles, one captain's coat a size too grand
(docs/WORLD_SPACE_2026-12-30.md). He pitches whole planets. His eyes stand high and wide on his great head and the aim's ring sits in his grin; nothing on
him is taller than his middle eye. Run: blender -b --python zorp_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from office_plan import fang  # noqa: E402
from space_plan import LIME, TAU, medal, star  # noqa: E402

SKIN, SKIN_DK, SKIN_LT, SPOT = '#8fe04a~wet', '#4fa23a~wet', '#c9f78a~wet', '#3f8f4a'
COAT, COAT_DK, COAT_LT, SATIN = '#a93fd6', '#6f2799', '#d070f0', '#ff5fa8~wet'
GOLD_, GOLD_DK, MAW, GUM, TONGUE = '#ffce4f~gold', '#d1912c~gold', '#3a1244', '#b43a78', '#ff86b4~wet'
SUCKER, IRIS, LID = '#e6ffc0', '#ff5a3c', '#2f6e3c'
#: How far the dizzy eyes wait inside the skull, px.
BACK = 30
CX = 128
#: The three eyes: across, down, out, how big.
EYES = ((-43, 62, 41, 19), (0, 43, 53, 23), (43, 62, 41, 19))
BONES = {
    'hips': ((CX, 184, 0), (CX, 168, 0), None),
    'chest': ((CX, 176, 0), (CX, 130, 0), 'hips'),
    'head': ((CX, 128, 0), (CX, 70, 6), 'chest'),
    'jaw': ((CX, 100, -6), (CX, 116, 60), 'head'),
    'tongue': ((CX, 116, 26), (CX, 118, 66), 'jaw'),
    'ok': ((CX, 60, 40), (CX, 50, 40), 'head'),
    'daze': ((CX, 60, 20), (CX, 50, 20), 'head'),
    'ant_l': ((74, 40, 0), (34, 28, 6), 'head'),
    'ant_r': ((182, 40, 0), (222, 28, 6), 'head'),
    'arm_l': ((84, 146, 4), (52, 168, 16), 'chest'),
    'fore_l': ((52, 168, 16), (40, 140, 40), 'arm_l'),
    'arm_r': ((172, 146, 4), (204, 168, 16), 'chest'),
    'fore_r': ((204, 168, 16), (216, 140, 40), 'arm_r'),
    'cape': ((CX, 134, -30), (CX, 210, -50), 'chest'),
    'leg_a': ((100, 194, 14), (74, 226, 30), 'hips'),
    'toe_a': ((74, 226, 30), (34, 232, 44), 'leg_a'),
    'leg_b': ((156, 194, 14), (182, 226, 30), 'hips'),
    'toe_b': ((182, 226, 30), (222, 232, 44), 'leg_b'),
    'leg_c': ((112, 196, -16), (96, 230, -34), 'hips'),
    'leg_d': ((144, 196, -16), (160, 230, -34), 'hips'),
}


def coat(m):
    m.part('hips')
    m.ball((CX, 192, 0), (46, 22, 40), SKIN_DK, 9, 4)
    m.part('chest')
    trunk = Face(m.lathe(CX, [(122, 0), (123, 34), (134, 44), (152, 47), (170, 46), (186, 53), (200, 62), (203, 60), (204, 0)], lambda i, j: GOLD_ if i == 5 else (COAT if j % 7 else COAT_DK), 14, 0, 0.86))
    shirt = [(CX - 15, 126, 176), (CX - 8, 128, 190), (CX, 129, 196), (CX + 8, 128, 190), (CX + 15, 126, 176)]
    m.decal(trunk, shirt, SATIN, 1.4, 3)
    for s in (-1, 1):
        X = lambda d: CX + s * d
        m.tube([(*trunk.front(X(17), y, 1.4), 4.4) for y in (128, 146, 164, 182, 198)], GOLD_, 5)
        for y in (150, 172):
            m.ball(trunk.front(X(28), y, 1), (5, 5, 3.4), GOLD_, 5, 2)
            m.lie(trunk, [(X(19), y), (X(27), y)], GOLD_DK, 1.6)
        # Epaulettes: a gold brush on each shoulder.
        m.ball((X(47), 130, 0), (21, 8, 19), GOLD_, 9, 4)
        for k in range(4):
            a = (k - 1.5) * 0.74
            p = (X(47 + math.cos(a) * 19), 133, math.sin(a) * 17)
            m.tube([(*p, 3.8), (p[0] + s * 3, 146, p[2] * 1.06, 3)], GOLD_DK if k % 2 else GOLD_, 3)
    medal(m, CX, 152, 45, 13)
    m.part('cape')  # a collar stood up behind his head, and what hangs from it
    n = 6
    rows = []
    for y, w, z, dip in ((86, 74, -22, 26), (112, 60, -26, 12), (134, 46, -30, 0), (176, 62, -44, 0), (214, 78, -52, 0)):
        rows.append([(CX + (i / n * 2 - 1) * w, y - dip * abs(i / n * 2 - 1) ** 2 + (7 if y > 200 and i % 2 else 0), z + 10 * abs(i / n * 2 - 1) ** 2 + (5 if i % 2 else 0)) for i in range(n + 1)])
    front = [p for r in rows for p in r]
    verts, h, q, f, c = front + [(x, y, z - 6) for x, y, z in front], len(front), n + 1, [], []
    for j in range(len(rows) - 1):
        for i in range(n):
            a = j * q + i
            f += [(a, a + q, a + q + 1, a + 1), (h + a, h + a + 1, h + a + q + 1, h + a + q)]
            c += [SATIN if i % 2 else '#d83c8c~wet', COAT_DK]
        for a, turn in ((j * q, 0), (j * q + n, 1)):
            e = (a, h + a, h + a + q, a + q)
            f.append(e if not turn else e[::-1])
            c.append(GOLD_)
    for i in range(n):
        a, b = i, h - q + i
        f += [(a, a + 1, h + a + 1, h + a), (b, h + b, h + b + 1, b + 1)]
        c += [GOLD_, GOLD_]
    m._add(verts, f, c)


def tentacles(m):
    for s, up, tip in ((-1, 'leg_a', 'toe_a'), (1, 'leg_b', 'toe_b')):
        X = lambda d: CX + s * d
        m.part(up)
        m.tube(spline([(X(24), 190, 12, 20), (X(38), 212, 24, 19), (X(54), 227, 31, 16)], 4), SKIN, 8)
        m.part(tip)
        line = spline([(X(53), 227, 31, 16), (X(74), 234, 38, 13.4), (X(96), 226, 46, 10.4), (X(108), 206, 48, 7.4), (X(100), 192, 48, 4.6)], 8)
        m.tube(line, SKIN, 7)
        for k in (2, 4, 6):
            x, y, z, r = line[k]
            m.ball((x, y + r * .1, z + r * .86), (r * .5, r * .5, r * .3), SUCKER, 6, 2)
    for s, n in ((-1, 'leg_c'), (1, 'leg_d')):
        X = lambda d: CX + s * d
        m.part(n)
        m.tube(spline([(X(14), 192, -14, 19), (X(24), 216, -26, 17), (X(40), 236, -36, 13), (X(66), 236, -40, 8), (X(78), 224, -40, 4)], 5), SKIN_DK, 6)


def arms(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = (Vector(v) for v in (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]))
        m.part(f'arm_{n}')
        m.tube([(*a, 17), (*b, 14)], COAT, 7)
        m.part(f'fore_{n}')
        m.ball(tuple(b), (15, 15, 15), COAT, 6, 3)
        m.tube([(*b, 13), (*b.lerp(c, .7), 14.5)], COAT, 7)
        m.tube([(*b.lerp(c, .62), 17), (*b.lerp(c, .84), 18)], GOLD_, 7)
        m.ball(tuple(c + Vector((0, -7, 3))), (17, 16, 14), SKIN, 8, 4)
        for k, (dx, dy, dz) in enumerate(((-15, -24, 6), (0, -30, 4), (15, -24, 6), (-s * 20, -6, 12))):  # three fingers and a thumb, a sucker on the end of each
            e = c + Vector((dx, dy, dz))
            m.tube([(*(c + Vector((dx * .5, -10 if k < 3 else -5, 4))), 7), (*e, 5.4)], SKIN, 5)
            m.ball(tuple(e), (8, 8, 7), SKIN_LT, 6, 3)


def head(m):
    m.part('head')
    m.tube([(CX, 136, -4, 24), (CX, 116, -4, 28)], SKIN_DK, 8)
    skull = m.egg((CX, 68, 0), (74, 51, 56), SKIN, 15, 8)
    for x, y, r in ((66, 84, 7), (76, 96, 5), (188, 82, 7), (180, 95, 5), (92, 27, 6), (166, 28, 5), (104, 22, 4)):
        m.ball(skull.front(x, y, -.8), (r, r * .85, 2.6), SPOT, 5, 2)
    # His grin: a lip like a tyre over a cave.
    lip = [(CX + k * 57, 97 - 12 * k * k, 53 - 32 * abs(k) ** 2.2, 6.4 - 1.6 * abs(k)) for k in (-1, -.75, -.4, 0, .4, .75, 1)]
    m.tube(lip, SKIN_LT, 6)
    m.ball((CX, 98, 10), (50, 11, 40), MAW, 10, 4)
    for i in range(7):
        k = (i - 3) / 3
        fang(m, CX + k * 45, 97 - 11 * k * k, 51 - 30 * abs(k) ** 2.2, 13, (22, 13, 17, 12, 17, 13, 22)[i], TOOTH, 8)
    for s in (-1, 1):  # cheeks pulled up by it
        m.ball((CX + s * 60, 80, 24), (12, 10, 12), SKIN_LT, 7, 4)
    m.part('ok')
    for i, (dx, y, z, r) in enumerate(EYES):
        x = CX + dx
        look = -1 if dx > 0 else (1 if dx < 0 else 0)
        m.ball((x, y, z), (r, r, r * .62), '#fffdf0', 10, 5)
        m.ball((x + look * r * .22, y + r * .16, z + r * .43), (r * .56, r * .6, r * .28), IRIS, 8, 3)
        m.ball((x + look * r * .24, y + r * .18, z + r * .6), (r * .32, r * .42, r * .2), INK, 7, 3)
        m.ball((x + look * r * .24 - r * .16, y - r * .06, z + r * .78), r * .12, WHITE, 5, 2)
    for s in (-1, 1):  # three brows in one great V
        X = lambda d: CX + s * d
        m.tube([(X(1), 33, 71, 6), (X(17), 24, 66, 7.4), (X(27), 17, 56, 5)], LID, 6)
        m.tube([(X(27), 47, 57, 6), (X(44), 41, 54, 7.4), (X(63), 38, 40, 5)], LID, 6)
    m.part('daze')
    for dx, y, z, r in EYES:
        x, pz = CX + dx, z - BACK
        m.ball((x, y, pz), (r, r, r * .5), '#fffbe6', 8, 3)
        pts = []
        for i in range(9):
            a, k = i / 8 * math.pi * 4, r * (0.1 + 0.74 * i / 8)
            pts.append((x + math.sin(a) * k, y - math.cos(a) * k, pz + r * .5 * math.sqrt(max(0.05, 1 - (k / r) ** 2)) + 0.6, 2))
        m.tube(pts, '#3a3a58', 3)
    for s, n in ((-1, 'l'), (1, 'r')):  # feelers that go out, not up
        X = lambda d: CX + s * d
        m.part(f'ant_{n}')
        m.tube(spline([(X(52), 42, 0, 7), (X(76), 24, 4, 5.4), (X(98), 24, 8, 4.4), (X(108), 38, 10, 4)], 5), SKIN_DK, 5)
        m.ball((X(109), 47, 11), 12, SATIN, 7, 5)
    m.part('jaw')
    ring = lambda y, r, d, z=2: [(CX + math.sin(TAU * j / 14) * r, y, z + math.cos(TAU * j / 14) * d) for j in range(14)]
    m.rings([[(CX, 101, 6)], ring(100, 42, 38), ring(97, 52, 46), ring(106, 55, 49), ring(118, 44, 43), ring(127, 26, 28), [(CX, 129, 4)]], lambda i, j: MAW if i < 1 else (SKIN_LT if i in (1, 2) else SKIN))
    for i in range(6):
        t = (i - 2.5) / 2.5
        q = t * 0.92
        fang(m, CX + math.sin(q) * 47, 99, 2 + math.cos(q) * 44, 12, -(13 - abs(t) * 2), TOOTH, 7)
    m.part('tongue')
    m.tube(spline([(CX, 101, 18, 14), (CX, 98, 34, 14), (CX, 99, 45, 8)], 4), TONGUE, 7, 0.5)


def build():
    m = BossModel('zorp_rig')
    coat(m)
    tentacles(m)
    arms(m)
    head(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT - 2, 0), jaw=(16, 0, 0), tongue=(16, 0, 0, 0, -5, 0))
LEGS = ('leg_a', 'leg_b', 'leg_c', 'leg_d')


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * TAU) * a

    def feet(p, k=1.0, slow=1):
        """The tentacles, each in its own time; the ends curl."""
        return dict(leg_a=(f(slow * p, 5 * k), f(slow * p, 7 * k, .1), 0), leg_b=(f(slow * p, 5 * k, .5), f(slow * p, 7 * k, .6), 0), leg_c=(f(slow * p, 6 * k, .3), f(slow * p, 5 * k, .3), 0), leg_d=(f(slow * p, 6 * k, .8), f(slow * p, 5 * k, .8), 0),
                    toe_a=(f(slow * p, 8 * k, .3), f(slow * p, 16 * k, .35), 0), toe_b=(f(slow * p, 8 * k, .8), f(slow * p, 16 * k, .85), 0))

    def idle(p):
        # He floats a little and conducts his own applause.
        return over(feet(p, 1.0, 2), dict(
            hips=(f(p, 2), f(p, 3, .1), f(p, 5), 0, 0, 1.4 + f(2 * p, 1.4)), chest=(f(2 * p, 3), f(p, -5), f(p, 7, .1)), head=(f(2 * p, 3, .2), f(p, 6, -.05), f(p, -11, .1)),
            jaw=(11 + f(2 * p, 6, .1), 0, 0), tongue=(f(4 * p, 7), 0, 0), cape=(8 + f(2 * p, 8, .1), f(p, 6), 0), ant_l=(0, f(2 * p, 12), f(p, 12)), ant_r=(0, f(2 * p, 12, .3), f(p, 12, .3)),
            arm_l=(f(p, 8), 6 + f(p, 8), 0), fore_l=(f(2 * p, 12), -6 + f(2 * p, 14, .2), 0), arm_r=(f(p, 8, .5), -6 + f(p, 8, .4), 0), fore_r=(f(2 * p, 12, .5), 6 + f(2 * p, 14, .7), 0)))

    def gloat(p):
        # A captain's jig: up on his toes, arms high, everything curling.
        q, h = abs(math.sin(p * 2 * TAU)), f(p, 1)
        return over(feet(p, 2.4, 2), dict(
            hips=(0, 0, 10 * h, 3 * h, 0, 5 * q), chest=(-10 + 8 * q, h * -9, 0), head=(-14 + 12 * q, h * 14, h * 10), jaw=(8 + 18 * q, 0, 0), tongue=(10 * q, 0, f(2 * p, 16)), cape=(26 * q, h * 9, 0),
            ant_l=(0, 26 * q, 0), ant_r=(0, -26 * q, 0), arm_l=(0, 34 + 26 * q, 0), fore_l=(0, -50 + 22 * h, 0), arm_r=(0, -34 - 26 * q, 0), fore_r=(0, 50 + 22 * h, 0)))
    spread = dict(leg_a=(-12, 18, 0), leg_b=(-12, -18, 0), toe_a=(0, 22, 0), toe_b=(0, -22, 0))
    roar = over(spread, dict(hips=(0, 0, 0, 0, 2, 2), chest=(-16, 0, 6), head=(-10, 0, -6), jaw=(32, 0, 0, 0, 0, -2), tongue=(10, 0, 0, 0, -5, 0), cape=(30, 0, 0), ant_l=(0, 34, 0), ant_r=(0, -34, 0),
                             arm_l=(0, 46, 0), fore_l=(0, -52, 0), arm_r=(0, -46, 0), fore_r=(0, 52, 0)))
    shake = lambda k: over(roar, dict(head=(0, -5 * k, 5 * k), jaw=(4 * k, 0, 0), tongue=(-8 * k, 0, 0), fore_l=(0, 12 * k, 0), fore_r=(0, 12 * k, 0), ant_l=(0, 14 * k, 0), ant_r=(0, 14 * k, 0), toe_a=(0, 10 * k, 0), toe_b=(0, 10 * k, 0)))
    gather = dict(hips=(0, 0, 0, 0, 0, -5), chest=(18, 0, 0), head=(-18, 0, 0), jaw=(2, 0, 0), arm_l=(30, -20, 0), fore_l=(-40, 30, 0), arm_r=(30, 20, 0), fore_r=(-40, -30, 0), ant_l=(0, -20, 0), ant_r=(0, 20, 0), leg_a=(10, -8, 0), leg_b=(10, 8, 0))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    # A planet plucked from behind his ear and bowled overarm: the whole of him goes after it.
    wind = dict(hips=(0, 0, -16, 2, 4, -1), chest=(-18, 6, -34), head=(6, -4, 40), jaw=(14, 0, 0), cape=(20, 0, 14), arm_l=(-34, 30, 0), fore_l=(-20, 0, 0), arm_r=(-150, -30, 0), fore_r=(-46, 0, 0),
                leg_a=(-26, 6, 0), leg_b=(18, -10, 0), toe_a=(-20, 20, 0), toe_b=(0, -10, 0), ant_l=(0, 0, -20), ant_r=(0, 0, -20))
    bowl = dict(hips=(0, 0, 18, -2, -9, 0), chest=(30, -4, 36), head=(-22, 4, -32), jaw=(34, 0, 0), tongue=(6, 0, 0, 0, -6, 0), cape=(48, 0, -12), arm_l=(40, 34, 0), fore_l=(0, 20, 0), arm_r=(-52, 16, 10), fore_r=(38, 0, 0),
                leg_a=(16, 10, 0), leg_b=(-24, -8, 0), toe_a=(0, 24, 0), toe_b=(-16, -20, 0), ant_l=(0, 0, 30), ant_r=(0, 0, 30))
    after = dict(chest=(12, 0, 16), head=(-10, 0, -12), jaw=(10, 0, 0), arm_r=(0, 24, 0), fore_r=(10, 0, 0), arm_l=(16, 14, 0), cape=(18, 0, 0))
    throw = once(15, [(0, shake(0)), (3, wind), (5, bowl), (7, over(bowl, dict(chest=(5, 0, 6), arm_r=(14, 0, 0)))), (11, after), (15, {})])
    knock = over(DAZE, dict(
        hips=(-8, 0, 0, 0, 5, 4), chest=(-24, -8, 14), head=(-22, 10, 14), jaw=(18, 0, 0), arm_l=(10, 50, 0), fore_l=(0, -70, 0), arm_r=(10, -50, 0), fore_r=(0, 70, 0), cape=(-20, 0, 0),
        leg_a=(-44, 16, 0), leg_b=(-36, -16, 0), toe_a=(-30, 20, 0), toe_b=(-30, -20, 0), leg_c=(-24, 0, 0), leg_d=(-20, 0, 0), ant_l=(-30, 30, 0), ant_r=(-30, -30, 0)))
    buckle = over(DAZE, dict(hips=(0, 0, 0, 0, 0, -6), chest=(20, 6, -8), head=(8, -10, -8), arm_l=(16, 20, 0), arm_r=(16, -20, 0), leg_a=(-10, 20, 0), leg_b=(-10, -20, 0), ant_l=(20, -20, 0), ant_r=(20, 20, 0)))
    hit = once(12, [(0, DAZE), (2, knock), (6, buckle), (9, over(DAZE, dict(head=(-4, 6, 0)))), (12, DAZE)])

    def dizzy(p):
        # On four legs that will not agree.
        return over(DAZE, feet(p, 1.8), dict(
            hips=(f(p, 5, .25), f(p, 9), f(p, 6), f(p, 3), 0, -3 + f(2 * p, 1.4)), chest=(8 + f(p, 6, .25), f(p, 9), f(p, 6)), head=(f(p, 9, .3), f(p, 16, .1), f(p, 16, .2)), jaw=(f(2 * p, 6), 0, 0), tongue=(6 + f(2 * p, 8), 0, f(p, 14)),
            arm_l=(20 + f(p, 14, .2), 4 + f(p, 10), 0), fore_l=(40 + f(p, 16), 0, 0), arm_r=(20 + f(p, 14, .7), -4 + f(p, 10), 0), fore_r=(40 + f(p, 16, .5), 0, 0), cape=(f(p, 9), f(p, 8), 0),
            ant_l=(20 + f(p, 16), f(p, 24, .3), 0), ant_r=(20 + f(p, 16, .3), f(p, 24, .5), 0)))
    flat = lambda k=0.0, up=0.0: over(DAZE, dict(
        hips=(-6, 0, 0, 0, 2, -14 + up), chest=(16 + k, 6, 0), head=(2 + k, 10, 8), tongue=(12, 0, 0, 0, -3, 0), arm_l=(10, 24, 0), fore_l=(70, 30, 0), arm_r=(10, -24, 0), fore_r=(70, -30, 0), cape=(-10, 0, 0),
        leg_a=(-34 + k, 40, 0), leg_b=(-34 + k, -40, 0), toe_a=(0, 10, 0), toe_b=(0, -10, 0), leg_c=(30, 44, 0), leg_d=(30, -44, 0), ant_l=(30, -36, 0), ant_r=(30, 36, 0)))
    reel = over(DAZE, dict(hips=(0, 0, 0, -3, 3, 1), chest=(-14, -18, 22), head=(-10, -14, 0), arm_l=(0, 60, 0), fore_l=(0, -60, 0), arm_r=(0, -20, 0), fore_r=(0, 60, 0), cape=(24, -20, 0),
                           leg_a=(-40, 20, 0), leg_b=(10, -30, 0), toe_a=(-20, 30, 0), toe_b=(0, -30, 0), ant_l=(0, 40, 0), ant_r=(0, 20, 0)))
    defeat = once(34, [(0, DAZE), (3, knock), (9, reel), (16, flat(12, 1)), (19, flat(-12, 5)), (23, flat(6)), (28, flat(-2)), (34, flat())])
    return {'idle': cycle(56, 4, idle), 'attack': attack, 'throw': throw, 'hit': hit, 'dizzy': cycle(40, 4, dizzy), 'defeat': defeat, 'gloat': cycle(24, 2, gloat)}


if __name__ == '__main__':
    ends(build, BONES, clips(), 'zorp_rig')
