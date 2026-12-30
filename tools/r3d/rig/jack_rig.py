"""Jack Snap, the Toy Shop's villain: a jester on a spring in his box (docs/BOSS3D_B_2026-12-30.md).
Drawn over his painting (public/sprites/visitors/jack_idle.webp). Run: blender -b --python jack_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403

PURPLE, PURPLE_DK, PURPLE_LT = '#7d55a5', '#5c3b80', '#a883c4'
RED, RED_DK, RED_LT = '#d2483f', '#a83238', '#e87c68'
BRASS, BRASS_DK, STEELY, STEELY_DK = '#dfae4a~gold', '#a97b2c~gold', '#8d93a0', '#6a707e'
FACE, CREAM, CREAM_DK, WOODY = '#f8f3e8', '#efe0b8', '#cdb888', '#b07a42~wood'
INSIDE = '#3b2545'
#: How far the dizzy face waits inside the skull, px.
BACK = 30
TURN = 34.0
MID, TOP, LOW, SIDE = (128, 203, 0), 173.0, 233.0, 37.0
COILS = ('c1', 'c2', 'c3', 'c4', 'c5')
Y0, STEP = 171.0, 11.5


def corner(x, y, z):
    """A point of the box: x and z its own (the box stands with an edge to the eye), y the picture's."""
    a = math.radians(TURN)
    return (MID[0] + x * math.cos(a) + z * math.sin(a), y, -x * math.sin(a) + z * math.cos(a))


HINGE = corner(0, TOP + 1, -SIDE)
BOSS = corner(-SIDE - 2, 206, 4)
AXLE = tuple(b - a for a, b in zip(corner(0, 0, 0), corner(-1, 0, 0)))
#: The crank's line in the clips' axes (x right, y away, z up).
AXLE_W = (AXLE[0], -AXLE[2], 0)
BONES = {
    'box': ((128, 233, 0), (128, 180, 0), None),
    'lid': (HINGE, (HINGE[0], HINGE[1] - 40, HINGE[2]), 'box'),
    'crank': (BOSS, tuple(a + b * 12 for a, b in zip(BOSS, AXLE)), 'box'),
}
for i, c in enumerate(COILS):
    BONES[c] = ((128, Y0 - i * STEP, 0), (128, Y0 - (i + 1) * STEP, 0), COILS[i - 1] if i else 'box')
BONES |= {
    'collar': ((128, 116, 0), (128, 104, 0), 'c5'),
    'head': ((128, 106, 0), (128, 60, 0), 'collar'),
    'ok': ((128, 64, 20), (128, 54, 20), 'head'),
    'jaw': ((128, 76, 2), (128, 100, 24), 'head'),
    'daze': ((128, 64, 0), (128, 54, 0), 'head'),
    'tongue': ((132, 94, 0), (132, 108, 0), 'head'),
    'horn_l': ((108, 40, -2), (88, 25, -2), 'head'),
    'tip_l': ((86, 25, -2), (66, 48, -2), 'horn_l'),
    'horn_r': ((148, 38, -2), (162, 19, -2), 'head'),
    'tip_r': ((164, 19, -2), (180, 36, -2), 'horn_r'),
    'arm_l': ((108, 114, 6), (84, 126, 12), 'collar'),
    'fore_l': ((84, 126, 12), (63, 107, 18), 'arm_l'),
    'arm_r': ((148, 114, 6), (172, 122, 12), 'collar'),
    'fore_r': ((172, 122, 12), (191, 100, 18), 'arm_r'),
}


def block(m, at, size, colour, bevel=0.0):
    m.box(corner(*at), size, colour, bevel, (0, TURN, 0))


def chest(m):
    m.part('box')
    s, mid, tall = SIDE, (TOP + LOW) / 2, LOW - TOP
    block(m, (0, mid + 3, 0), (2 * s, tall - 8, 2 * s), lambda n: INSIDE if n[1] > 0.7 else (RED if n[2] * 1 > 0.5 else '#9c3f63'))
    # Patches of other paint, as if a child had done it.
    for side, spots in ((1, ((-20, 196, 11, 9), (-6, 214, 9, 8), (18, 218, 12, 7), (21, 191, 8, 9), (4, 194, 6, 5))), (0, ((-16, 190, 9, 8), (14, 217, 13, 7), (20, 192, 7, 9)))):
        for k, (u, y, w, h) in enumerate(spots):
            pts = []
            for j in range(9):
                a = 2 * math.pi * j / 9
                r = 1 + 0.22 * math.sin(a * 3 + k)
                uu, yy = u + math.cos(a) * w * r, y + math.sin(a) * h * r
                pts.append(corner(uu, yy, s + 0.7) if side else corner(-s - 0.7, yy, uu))
            tone = (('#d79a4c', RED_LT, '#b0496f', '#d79a4c', RED_LT) if side else (PURPLE, RED_DK, '#6b3c78'))[k]
            m.disc(pts, tone)
    # The purple frame, and a gold shoe on every corner with its stud.
    for y in (TOP + 3, LOW - 4):
        for z in (-s, s):
            block(m, (0, y, z), (2 * s + 6, 8, 7), PURPLE if y < mid else PURPLE_DK)
        for x in (-s, s):
            block(m, (x, y, 0), (7, 8, 2 * s + 6), PURPLE if y < mid else PURPLE_DK)
    for x in (-s, s):
        for z in (-s, s):
            block(m, (x, mid, z), (7, tall - 8, 7), PURPLE_LT if (x < 0 < z) else PURPLE)
            for y in (TOP + 6, LOW - 6):
                if x > 0 > z and y > mid:
                    continue
                block(m, (x, y, z), (17, 17, 17), BRASS, 2.5 if z > 0 else 0)
                if z > 0:
                    m.ball(corner(x, y, z + 9), (2.2, 2.2, 1.6), BRASS_DK, 4, 2)
                if x < 0 < z:
                    m.ball(corner(x - 9, y, z), (2.2, 2.2, 2.2), BRASS_DK, 4, 2)
    b = Vector(BOSS)
    ax = Vector(AXLE)
    m.tube([(*(b - ax * 1), 9.5), (*(b + ax * 3), 9)], BRASS, 10)
    # The lid, open behind him on his left: gold edge, purple lining.
    m.part('lid')
    up, along = Vector((0, -1, 0)), Vector(corner(1, 0, 0)) - Vector(corner(0, 0, 0))
    away = Vector(corner(0, 0, -1)) - Vector(corner(0, 0, 0))
    rise = (up * math.cos(math.radians(28)) + away * math.sin(math.radians(28)) + Vector((-0.34, 0, 0))).normalized()
    face = along.cross(rise).normalized()
    if face.z < 0:
        face = -face
    h = Vector(HINGE)
    def slab(u0, u1, v0, v1, d0, d1, colour):
        pts = [tuple(h + along * u + rise * v + face * d) for u in (u0, u1) for v in (v0, v1) for d in (d0, d1)]
        m.solid(pts, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], colour)
    slab(-s, s, 0, 56, -5, 0, PURPLE_LT)
    for a in ((-s - 3, s + 3, -2, 5, -7, 5), (-s - 3, s + 3, 52, 59, -7, 5), (-s - 3, -s + 5, 0, 57, -7, 5), (s - 5, s + 3, 0, 57, -7, 5)):
        slab(*a, '#c98d4a~gold')
    slab(-6, 6, 58, 66, -4, 2, BRASS)
    q = [(-20, 14), (-6, 9), (12, 16), (22, 30), (6, 42), (-14, 36)]
    m.disc([tuple(h + along * u + rise * v + face * 0.8) for u, v in q], '#8d5f9f')
    m.part('crank')
    rod = [b + ax * 4, b + ax * 12, b + ax * 13 + Vector((-5, -5, 2)), b + ax * 15 + Vector((-10, -11, 3)), b + ax * 24 + Vector((-10, -12, 3))]
    m.tube([(*p, 2.9) for p in rod], STEELY, 5)
    e = rod[-1]
    m.tube([(*(e + ax * -1), 4.2), (*(e + ax * 3), 5.6), (*(e + ax * 15), 6.4), (*(e + ax * 19), 5)], WOODY, 7)


def spring(m):
    for i, c in enumerate(COILS):
        m.part(c)
        y, r = Y0 - (i + 0.5) * STEP, 20.5 - i * 0.6
        ring = []
        for j in range(12):
            a = 2 * math.pi * j / 12
            ring.append((128 + math.sin(a) * r, y - math.sin(a) * STEP * 0.32 - math.cos(a) * 1.5, math.cos(a) * r, 3.1))
        m.tube(ring, lambda i, j: STEELY_DK if j == 1 else STEELY, 4, 1.0, True)


def ruff(m):
    m.part('collar')
    m.ball((128, 115, 0), (22, 10, 17), PURPLE_DK, 12, 6)
    n = 18
    def ring(r, y, wave, fold):
        out = []
        for j in range(n):
            a = 2 * math.pi * j / n
            k = math.cos(j * math.pi * 2 / 3)
            out.append((128 + math.sin(a) * (r + fold * k), y + wave * math.cos(j * math.pi * 2 / 3), math.cos(a) * (r + fold * k) * 0.86))
        return out
    m.rings([ring(12, 101, 0, 0), ring(24, 100, 2.4, 0), ring(37, 109, 4.6, 2.4), ring(34, 113, 4.6, 2.0), ring(12, 110, 0, 0)],
            lambda i, j: CREAM_DK if j % 3 == 1 else CREAM)


def head(m):
    m.part('head')
    half = lambda i, j: PURPLE if j >= 7 else RED  # side 0 is the eye, going round by his left (the picture's right)
    m.ball((128, 65, -3), (36, 41, 34), half, 14, 8)
    skull = m.egg((128, 72, 10), (30, 36.5, 30), FACE, 16, 9)
    # The hat's points on his brow, a red mark over and under each eye, cheeks and nose.
    m.decal(skull, [(101, 58, 60), (108, 46, 54), (118, 38.5, 45), (128, 37, 52)], PURPLE, 2.6, 2)
    m.decal(skull, [(128, 37, 52), (138, 38.5, 45), (148, 46, 54), (155, 58, 60)], RED, 2.6, 2)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.disc([skull.front(X(15 + a), y, 1.6) for a, y in ((-3, 52), (0, 43), (3, 52))][::s], LIP)
        m.disc([skull.front(X(16 + a), y, 1.4) for a, y in ((-3.4, 73), (3.4, 73), (0, 82))][::s], LIP)
        m.ball(skull.front(X(24), 78, -1.5), (5, 5.4, 3), '#e9746c', 7, 4)
    m.ball(skull.front(128, 75, 3), (7.6, 7, 7), '#d8362f', 8, 5)
    m.ball(skull.front(125.4, 72, 10), (2, 1.6, 1), '#ffd2c8', 5, 3)
    # The wicked face: slanted yellow eyes under heavy brows, and the great grin.
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        p = skull.front(X(14), 62, -2.2)
        m.ball((p[0], p[1] - 0.5, p[2] - 0.9), (10.6, 10.8, 4.6), '#8a6aa8', 8, 3)
        m.ball(p, (8.8, 8.8, 5), '#fbf3c4', 10, 5)
        m.ball((p[0] - s * 1.8, p[1] + 1.4, p[2] + 4.2), (3, 3.4, 1.8), INK, 6, 3)
        m.ball((p[0] - s * 1.8 - 1, p[1], p[2] + 5.8), (0.9, 1, 0.6), WHITE, 4, 2)
        m.tube([(*skull.front(X(3.5), 60, 3.4), 1.6), (*skull.front(X(12), 53, 4.4), 3.6), (*skull.front(X(20), 47.5, 3.4), 3), (*skull.front(X(25.5), 50, 2.4), 1.2)], INK, 5)
    top = lambda x: 82 - 8.5 * abs((x - 128) / 23) ** 1.6
    low = lambda x: 104 - 27 * abs((x - 128) / 23) ** 2.0
    xs = [128 + (i - 6) / 6 * 22.5 for i in range(13)]
    m.decal(skull, [(x, top(x) - 2.2, max(top(x) - 1.5, low(x) + 1.5)) for x in xs], LIP, 1.2, 2)
    m.decal(skull, [(x, top(x), max(top(x), low(x))) for x in xs[1:-1]], MOUTH, 1.9, 3)
    inner = [128 + (i - 5) / 5 * 19 for i in range(11)]
    m.decal(skull, [(x, top(x) + 0.2, top(x) + 7.4 - 4.5 * abs((x - 128) / 20) ** 3) for x in inner], TOOTH, 2.3, 1)
    for x in inner[1:-1:2]:
        m.strip(skull.front(x, top(x) + 0.4, 2.4), skull.front(x, top(x) + 6, 2.4), 0.9, '#b7a98a')
    # The jaw drops: his chin, the lower lip, its teeth and the tongue behind them.
    m.part('jaw')
    lip = lambda x: 97 - 20 * abs((x - 128) / 21) ** 2.0
    ys = [128 + (i - 5) / 5 * 19.5 for i in range(11)]
    chin = Egg((128, 72, 10.6), (30.8, 38.6, 31.6))
    m.decal(chin, [(x, lip(x) + 1, max(lip(x) + 2, 72 + 38.3 * math.sqrt(max(0, 1 - ((x - 128) / 30) ** 2)))) for x in ys], FACE, 1.4, 4)
    m.decal(chin, [(x, lip(x), lip(x) + 3.4) for x in ys], LIP, 2.0, 1)
    m.decal(chin, [(x, lip(x) - 4.6 + 2 * abs((x - 128) / 20) ** 2, lip(x) + 0.4) for x in ys[2:-2]], TOOTH, 1.2, 1)
    # Beaten: spirals for eyes, a drooping mouth, tears; all of it waits inside the skull.
    m.part('daze')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.spiral_eye(skull, X(14), 63, 9.4, BACK)
        m.tube([(*skull.front(X(6), 47, 1.5 - BACK), 1.4), (*skull.front(X(15), 50, 2 - BACK), 2), (*skull.front(X(23), 57, 1.5 - BACK), 1.2)], INK, 3)
        m.tube([(*skull.front(X(19), 75, 0.5 - BACK), 1.2), (*skull.front(X(20.5), 84, 0.5 - BACK), 2.6)], '#8fc7ea~wet', 4)
    m.tube([(*skull.front(128 + d, y, 0.6 - BACK), 2.8) for d, y in ((-14, 99), (-9, 93), (-3, 91), (3, 91), (9, 93), (14, 99))], LIP, 5)
    m.part('tongue')
    m.tube([(131, 93, 34 - BACK, 4), (132, 101, 37 - BACK, 5.4), (133, 110, 36 - BACK, 4.6)], '#e58a92', 7, 0.5)


def horns(m):
    for s, a, b, col, lt in ((-1, 'horn_l', 'tip_l', PURPLE, PURPLE_LT), (1, 'horn_r', 'tip_r', RED, RED_LT)):
        X = lambda l, r: l if s < 0 else r
        P = [(X(112, 144), X(43, 41), -4, 19), (X(98, 153), X(27, 25), -4, 15.5), (X(86, 163), X(21, 14), -3, 12), (X(74, 171), X(27, 17), -1, 8.6), (X(66, 176), X(41, 27), 1, 5.4), (X(62, 179), X(52, 36), 2, 3.4)]
        line = spline(P, 10)
        shade = lambda i, j: lt if j in (5, 6) else col
        m.part(a)
        m.tube(line[:6], shade, 8)
        m.part(b)
        m.tube(line[5:], shade, 8)
        x, y, z = line[-1][:3]
        y += 7
        m.ball((x, y, z), (8.8, 8.8, 8.8), BRASS, 9, 5)
        m.tube([(x + math.sin(t) * 9, y + 0.5, z + math.cos(t) * 9, 1) for t in (2 * math.pi * j / 7 for j in range(7))], BRASS_DK, 3, 1, True)
        m.ball((x, y + 4, z + 7.6), (1.7, 2, 1.2), INK, 6, 3)


def arms(m):
    stripe = lambda i, j: RED if (i // 1) % 2 else PURPLE
    for s, n, fan in ((-1, 'l', (-46, -18, 8, 34)), (1, 'r', (-34, -8, 18, 46))):
        a, b, c = (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1])
        m.part(f'arm_{n}')
        m.tube([(*p[:3], 7.4 - 0.12 * k) for k, p in enumerate(spline([a, b], 5))], stripe, 6)
        m.part(f'fore_{n}')
        m.tube([(*p[:3], 6.9 - 0.12 * k) for k, p in enumerate(spline([b, c], 5))], stripe, 6)
        d = (Vector(c) - Vector(b)).normalized()
        m.glove(tuple(Vector(c) + d * 1), tuple(Vector(c) + d * 13 + Vector((0, 0, 1))), fan, 78, 1.12, 7, -s)


def build():
    m = BossModel('jack_rig')
    chest(m)
    spring(m)
    ruff(m)
    head(m)
    horns(m)
    arms(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), jaw=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0))
TONGUE = dict(tongue=(0, 0, 0, 0, -OUT, 0))


def bend(side=0.0, nod=0.0, lift=0.0, out=0.0):
    """The spring: leaned (degrees each coil, + to the picture's right), nodded toward the eye, stretched and pushed out (px in all)."""
    n = len(COILS)
    return {c: (nod, side, 0, 0, -out / n * PX, lift / n * PX) for c in COILS}


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # He bobs and rolls on his spring, one hand after the other beckoning, the crank ticking round.
        return over(bend(f(p, 2.6), f(p, 1.4, .25), f(p, 5, .1) * 0.8 + f(2 * p, 3.4)), dict(
            collar=(0, f(p, 3, -.08), f(p, 5)), head=(f(2 * p, 4, -.1), f(p, -9, -.04), f(p, 9, .2)),
            jaw=(5 + max(-2.0, f(2 * p, 7)), 0, 0),
            horn_l=(0, f(2 * p, 7, -.2), 0), tip_l=(0, f(2 * p, 14, -.3), 0), horn_r=(0, f(2 * p, -7, -.2), 0), tip_r=(0, f(2 * p, -14, -.3), 0),
            arm_l=(0, 8 + f(p, 9), 0), fore_l=(f(2 * p, 8), -8 + f(2 * p, 13, .1), 0), arm_r=(0, -8 + f(p, 9, .1), 0), fore_r=(f(2 * p, 8, .4), 10 + f(2 * p, 13, .4), 0),
            crank=about(AXLE_W, 360 * p), lid=(f(2 * p, 2, .3), 0, 0)))

    def rattle(p):
        # Gloating: thrown back, roaring with laughter, hands thrown up, the crank flying round.
        q = abs(math.sin(p * 4 * math.pi))
        return over(bend(f(p, 3), -3.4, -5 + 9 * q), dict(
            head=(-6 + 8 * q, f(p, 15), f(p, 8, .2)), jaw=(6 + 15 * q, 0, 0),
            horn_l=(0, -12 + 22 * q, 0), tip_l=(0, -20 + 40 * q, 0), horn_r=(0, 12 - 22 * q, 0), tip_r=(0, 20 - 40 * q, 0),
            arm_l=(0, 26 + 14 * q, 0), fore_l=(0, -26 + f(2 * p, 14), 0), arm_r=(0, -26 - 14 * q, 0), fore_r=(0, 28 + f(2 * p, 14, .3), 0),
            crank=about(AXLE_W, 720 * p), lid=(4 * q, 0, 0)))
    cocked = over(bend(-2.2, -2, 8), dict(
        collar=(0, -4, 14), head=(2, 10, -10), jaw=(17, 0, 0), horn_l=(0, 14, 0), tip_l=(0, 20, 0), horn_r=(0, -16, 0), tip_r=(0, -26, 0),
        arm_l=(-6, 82, 0), fore_l=(0, -40, 0), arm_r=(48, 26, -20), fore_r=(38, 28, 0), lid=(-6, 0, 0)))
    shiver = lambda k: over(cocked, dict(arm_l=(0, 5 * k, 0), head=(0, -3 * k, 0), horn_l=(0, 6 * k, 0), tip_l=(0, 9 * k, 0), horn_r=(0, 6 * k, 0), tip_r=(0, 9 * k, 0), crank=about(AXLE_W, 30 * k)))
    squat = over(bend(1.5, 1.5, -20), dict(head=(12, -6, 0), jaw=(0, 0, 0), horn_l=(0, -16, 0), tip_l=(0, -26, 0), horn_r=(0, 16, 0), tip_r=(0, 26, 0),
                                       arm_l=(20, -18, 0), arm_r=(20, 18, 0), crank=about(AXLE_W, -80)))
    attack = once(24, [(0, {}), (5, squat), (10, shiver(1)), (13, shiver(-1)), (16, shiver(1)), (20, shiver(-1)), (24, shiver(0))])
    fling = over(bend(1.6, 4, 12, 30), dict(
        collar=(0, 4, -22), head=(-12, -6, 6), jaw=(20, 0, 0), horn_l=(-20, -14, 0), tip_l=(-26, -20, 0), horn_r=(-20, 14, 0), tip_r=(-26, 20, 0),
        arm_l=(96, 34, 0), fore_l=(30, 10, 0), arm_r=(-20, -30, 0), fore_r=(0, -20, 0), lid=(8, 0, 0)))
    after = over(bend(1.5, -3, -10), dict(head=(8, 6, 0), jaw=(8, 0, 0), horn_l=(16, 10, 0), tip_l=(20, 14, 0), horn_r=(16, -10, 0), tip_r=(20, -14, 0), arm_l=(20, 6, 0), arm_r=(6, -14, 0)))
    throw = once(15, [(0, shiver(0)), (4, fling), (6, over(fling, bend(0, .6, 0, 4))), (10, after), (15, {})])
    knock = over(bend(2.4, -5, -12), DAZE, dict(
        head=(-26, 12, 10), horn_l=(26, 26, 0), tip_l=(30, 34, 0), horn_r=(26, -26, 0), tip_r=(30, -34, 0), arm_l=(20, 52, 0), fore_l=(0, -30, 0), arm_r=(20, -52, 0), fore_r=(0, 30, 0), lid=(-14, 0, 0)))
    back = over(bend(-1.6, 7, 6), DAZE, dict(head=(18, -14, -8), horn_l=(-14, -16, 0), tip_l=(-20, -22, 0), horn_r=(-14, 16, 0), tip_r=(-20, 22, 0), arm_l=(-10, 8, 0), arm_r=(-10, -8, 0), lid=(8, 0, 0)))
    hit = once(12, [(0, over(DAZE)), (2, knock), (6, back), (9, over(bend(.8, -3), DAZE, dict(head=(-6, 6, 0)))), (12, over(DAZE))])

    def dizzy(p):
        # Wounded: he sags and his head goes round and round.
        return over(bend(f(p, 5), 2 + f(p, 4, .25), -16 + f(2 * p, 4)), DAZE, dict(
            head=(-6 + f(p, 9, .25), f(p, 16), f(p, 12, .1)), collar=(0, f(p, 5, .1), 0),
            horn_l=(0, -18 + f(p, 12, -.1), 0), tip_l=(0, -22 + f(p, 18, -.2), 0), horn_r=(0, 18 + f(p, 12, -.1), 0), tip_r=(0, 22 + f(p, 18, -.2), 0),
            arm_l=(8, -42 + f(p, 10, .3), 0), fore_l=(0, -72 + f(p, 12, .4), 0), arm_r=(8, 52 + f(p, 10, .3), 0), fore_r=(0, 74 + f(p, 12, .4), 0), lid=(f(p, 3), 0, 0)))
    hang = dict(zip(COILS, (6, 14, 22, 30, 32)))
    flop = lambda k, up=0.0: over({c: (0, a * k, 0, 0, -44 / 5 * PX * min(1, k), (up - 4) / 5 * PX) for c, a in hang.items()}, DAZE, TONGUE, dict(
        collar=(0, 8 * k, 0), head=(6, -70 * k, 0), horn_l=(0, 16 * k, 0), tip_l=(0, 22 * k, 0), horn_r=(0, 34 * k, 0), tip_r=(0, 40 * k, 0),
        arm_l=(0, 150 * k, 0), fore_l=(0, -26 * k, 0), arm_r=(0, -62 * k, 0), fore_r=(0, 100 * k, 0), lid=(-8, 0, 0)))
    defeat = once(34, [(0, over(DAZE)), (3, over(knock, bend(-2, 0, 22), TONGUE)), (8, over(bend(-7, 0, 6), DAZE, TONGUE, dict(head=(0, -14, 0), arm_l=(0, 50, 0), arm_r=(0, -36, 0), horn_l=(0, 20, 0), horn_r=(0, 10, 0)))),
                       (15, flop(1.12)), (19, flop(0.86, 6)), (24, flop(1.04)), (29, flop(0.97)), (34, flop(1.0))])
    return {
        'idle': cycle(48, 6, idle),
        'attack': attack,
        'throw': throw,
        'hit': hit,
        'dizzy': cycle(40, 4, dizzy),
        'defeat': defeat,
        'gloat': cycle(24, 2, rattle),
    }


if __name__ == '__main__':
    ends(build, BONES, clips(), 'jack_rig')
