"""Count Glitterball, the Disco's villain: a mirror ball in a crown and a vampire's cape (docs/WORLD_DISCO_2026-12-30.md).
Drawn over his painting (public/sprites/visitors/glitter_idle.webp). Run: blender -b --python glitter_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403

CAPE, CAPE_DK, CAPE_LT, CAPE_IN = '#7c3f96', '#4c2468', '#a45abd', '#c23f8e'
TILES = ('#e6ecf6', '#cfd8e8', '#bcc7dc', '#f6f9ff', '#a9b6d0', '#dbe3f0')
GLINTS = ('#ff9fcf', '#8fdcff', '#ffe28a')
CROWN, CROWN_DK, LIMB, LIMB_DK = '#e4e9f4', '#98a4bd', '#aeb6c6', '#868fa6'
GLOVE_B, BOOT, SOLE, TRIM = '#3a3450', '#37304c~leather', '#5b5177', '#ff5fa8'
#: How far the beaten face waits inside the ball, px.
BACK = 26
C = (128, 93, 0)
R = 50
BONES = {
    'hips': ((128, 146, 0), (128, 130, 0), None),
    'torso': ((128, 138, 0), (128, 96, 0), 'hips'),
    'ball': (C, (128, 50, 0), 'torso'),
    'crown': ((118, 46, 0), (114, 14, 0), 'ball'),
    'ok': ((128, 84, 40), (128, 70, 40), 'ball'),
    'jaw': ((128, 100, 30), (128, 116, 40), 'ball'),
    'daze': ((128, 84, 10), (128, 70, 10), 'ball'),
    'cape_m': ((128, 80, -48), (128, 200, -58), 'torso'),
    'cape_l': ((88, 84, -34), (52, 200, -44), 'torso'),
    'cape_r': ((168, 84, -34), (196, 200, -44), 'torso'),
    'arm_l': ((80, 104, 6), (66, 130, 8), 'torso'),
    'fore_l': ((66, 130, 8), (47, 110, 22), 'arm_l'),
    'arm_r': ((176, 104, 6), (190, 130, 8), 'torso'),
    'fore_r': ((190, 130, 8), (210, 110, 22), 'arm_r'),
    'thigh_l': ((112, 142, 0), (105, 184, 4), 'hips'),
    'shin_l': ((105, 184, 4), (98, 228, 0), 'thigh_l'),
    'thigh_r': ((142, 142, 0), (146, 184, 4), 'hips'),
    'shin_r': ((146, 184, 4), (152, 228, 0), 'thigh_r'),
}


def legs(m):
    m.part('hips')
    m.lathe(128, [(132, 26), (142, 24), (150, 17), (155, 6)], CAPE_DK, 12, 0, 0.8)
    for s, n in ((-1, 'l'), (1, 'r')):
        hip, knee, foot = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(*hip, 9.5), (*((a + b) / 2 for a, b in zip(hip, knee)), 8.6), (*knee, 8)], LIMB, 8)
        m.part(f'shin_{n}')
        # A tall platform boot: a flared top with a pink edge, a shaft, a high heel and a slab of sole.
        x, y, z = foot
        kx, ky, kz = knee
        m.tube([(kx, ky, kz, 8), (kx, ky + 6, kz, 8)], LIMB_DK, 7)
        m.lathe((kx + x) / 2, [(ky + 2, 11), (ky + 7, 13.5), (ky + 12, 11.5), (y - 8, 10.5), (y + 4, 12)], lambda i, j: TRIM if i == 0 else BOOT, 10, 2, 1.0)
        m.ball((x + s * 2, y + 6, z + 14), (13, 9.5, 21), BOOT, 9, 5)
        m.box((x + s * 2, y + 15, z + 16), (25, 7, 34), SOLE, 0)
        m.box((x, y + 11, z - 9), (17, 15, 11), SOLE, 0)


def panel(m, xs, tops, foots, zt, zf, waves):
    """A piece of the cape: a closed sheet in folds, hung from `tops`, its lining toward the eye."""
    rows, cols, front, back = 4, len(xs), [], []
    for r in range(rows + 1):
        t = r / rows
        for c in range(cols):
            x = xs[c][0] + (xs[c][1] - xs[c][0]) * t ** 0.8
            y = tops[c] + (foots[c] - tops[c]) * t
            z = zt + (zf - zt) * t + (3 + 6 * t) * (1 if (c + waves) % 2 else -1)
            front.append((x, y, z))
            back.append((x, y, z - 5))
    n = len(front)
    at = lambda r, c: r * cols + c
    faces, cols_ = [], []
    for r in range(rows):
        for c in range(cols - 1):
            q = [at(r, c), at(r, c + 1), at(r + 1, c + 1), at(r + 1, c)]
            faces += [q, [n + i for i in q[::-1]]]
            cols_ += [CAPE_IN if (c + waves) % 2 else mix(CAPE_IN, CAPE_DK, 0.35), CAPE]
    edge = [at(0, c) for c in range(cols)] + [at(r, cols - 1) for r in range(1, rows + 1)] + [at(rows, c) for c in range(cols - 2, -1, -1)] + [at(r, 0) for r in range(rows - 1, 0, -1)]
    for a, b in zip(edge, edge[1:] + edge[:1]):
        faces.append([a, b, n + b, n + a])
        cols_.append(CAPE_LT)
    m.raw(front + back, faces, cols_)


def cape(m):
    m.part('cape_m')
    panel(m, [(96, 80), (112, 104), (128, 128), (144, 152), (160, 176)], [82, 80, 79, 80, 82], [198, 208, 200, 208, 198], -46, -52, 0)
    m.part('cape_l')
    panel(m, [(78, 30), (88, 48), (98, 66), (106, 86)], [92, 86, 82, 80], [218, 200, 206, 198], -34, -42, 1)
    m.part('cape_r')
    panel(m, [(178, 206), (168, 190), (158, 176), (150, 168)], [92, 86, 82, 80], [212, 198, 206, 198], -34, -42, 1)
    m.part('torso')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        # The high collar's wings and the clasps that hold it to the ball.
        m.plate([(X(43), 110, 12), (X(52), 100, 8), (X(62), 80, -2), (X(68), 54, -10), (X(54), 60, -20), (X(47), 78, -20)][::s], 6, lambda q: CAPE_IN if q[2] > 0.3 else CAPE_LT, 0)
        m.tube([(X(47), 103, 16, 5), (X(52), 108, 4, 6), (X(50), 112, -12, 6)], CAPE, 6)
        m.ball((X(46), 104, 20), (7, 7, 5), CROWN, 8, 4)
        m.ball((X(46), 104, 24), (3.6, 3.6, 3), TRIM, 6, 3)


def arms(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]
        m.part(f'arm_{n}')
        m.tube([(*a, 7.6), (*((p + q) / 2 for p, q in zip(a, b)), 7), (*b, 6.8)], LIMB, 8)
        m.part(f'fore_{n}')
        d = (Vector(c) - Vector(b)).normalized()
        m.tube([(*b, 6.8), (*(Vector(c) - d * 14), 6.4)], LIMB, 8)
        cuff = Vector(c) - d * 14
        m.turned(cuff, d, [(0, 0), (-2, 9.6), (3, 9), (12, 6.6), (14, 0)], lambda i, j: TRIM if i == 1 else GLOVE_B, 9)
        palm = Vector(c) + d * 5
        side = Vector((-d.y, d.x, 0)).normalized()
        m.ball(tuple(palm), (8.6, 8.8, 6.6), GLOVE_B, 8, 4)
        for t, l in ((-46, 15), (-18, 17), (8, 17), (34, 15), (74 if s < 0 else -80, 12)):
            t = math.radians(t)
            u = d * math.cos(t) + side * math.sin(t)
            p0, p1 = palm + u * 5, palm + u * (6 + l * .55) + Vector((0, 0, 4))
            p2 = palm + u * (6 + l) + Vector((0, -2, 7))
            m.tube([(*p0, 3.2), (*p1, 3), (*p2, 1.7)], GLOVE_B, 5)


def ball(m):
    m.part('ball')

    def tile(i, j):
        k = (i * 7 + j * 5 + (i * j) % 3) % 23
        if k in (3, 11, 17) and not (i > 2 and (j < 4 or j > 15)):
            return GLINTS[(i + j) % 3]
        return TILES[(i * 3 + j * 2 + (i * j) % 4) % 6]
    skull = m.egg(C, (R, R, R), tile, 20, 12)
    # The grout lines that make it a mirror ball: a few hoops of darker silver just proud of it.
    for y in (62, 78, 110, 126):
        r = math.sqrt(R * R - (y - C[1]) ** 2) + 0.3
        m.tube([(128 + math.sin(a) * r, y, math.cos(a) * r, 0.9) for a in (2 * math.pi * j / 20 for j in range(20))], LIMB_DK, 3, 1, True)
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        p = skull.front(X(17), 82, -2)
        m.ball((p[0], p[1] + 1, p[2] - 1.4), (14.5, 10.5, 6), '#7d86a4', 10, 4)
        m.ball(p, (12, 8, 6), '#fffbe0', 10, 4, s * 16)
        m.ball((p[0] - s * 2, p[1] + 1, p[2] + 4.6), (2.8, 4.6, 2.2), '#d0246e', 6, 3)
        m.tube([(*skull.front(X(4), 82, 4), 2.6), (*skull.front(X(15), 72, 6), 4.8), (*skull.front(X(33), 62, 4), 2)], INK, 6)
    w = 27
    top = lambda x: 99 - 6 * abs((x - 128) / w) ** 2
    low = lambda x: 115 - 22 * abs((x - 128) / w) ** 2.6
    xs = [128 + (i - 5) / 5 * w for i in range(11)]
    m.decal(skull, [(x, top(x) - 1, max(top(x) - 1, low(x) + 1)) for x in xs], MOUTH, 1.4, 4)
    m.decal(skull, [(x, top(x), top(x) + 7.4 * (1 - abs((x - 128) / w) ** 2 * .7)) for x in xs], TOOTH, 2.6, 1)
    for x in xs[1:-1:2]:
        m.strip(skull.front(x, top(x) + 0.4, 2.8), skull.front(x, top(x) + 6.4, 2.8), 0.9, '#b7a98a')
    for s in (-1, 1):  # a vampire's two fangs
        x = 128 + s * 13.5
        a = skull.front(x, top(x) + 5, 1.5)
        m.tube([(*a, 3), (a[0], a[1] + 9, a[2] - 0.6, 0.8)], WHITE, 5)
        m.tube([(*skull.front(128 + s * 25, 91, 1.6), 1.6), (*skull.front(128 + s * 31, 95, 1.6), 2), (*skull.front(128 + s * 31, 87, 1.6), 1.2)], LIMB_DK, 4)
    m.part('jaw')
    m.decal(skull, [(x, low(x) - 5.4 * (1 - abs((x - 128) / 18) ** 2), low(x)) for x in (112, 118, 123, 128, 133, 138, 144)], TOOTH, 2.2, 1)
    m.lie(skull, [(108, 113.5), (118, 118), (128, 119.5), (138, 118), (148, 113.5)], LIMB_DK, 1.8, 4, 1.2)
    m.part('daze')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.spiral_eye(skull, X(17), 82, 12, BACK)
        m.tube([(*skull.front(X(5), 63, 3 - BACK), 2), (*skull.front(X(17), 64, 4 - BACK), 3.4), (*skull.front(X(30), 72, 3 - BACK), 2)], INK, 5)
    m.tube([(*skull.front(128 + d, y, 1.4 - BACK), 3) for d, y in ((-15, 111), (-8, 105), (0, 107), (8, 104), (15, 111))], MOUTH, 5)


def crown(m):
    m.part('crown')
    # Tipped a little over one eye, like the painting's.
    c = Vector((117, 46, 2))
    up = Vector((-0.12, -1, 0)).normalized()
    right = Vector((-up.y, up.x, 0))
    at = lambda a, r, h: tuple(c + right * math.sin(a) * r + Vector((0, 0, math.cos(a) * r)) + up * h)
    n = 20
    tau = 2 * math.pi
    m.rings([[at(tau * j / n, r, h) for j in range(n)] for r, h in ((18, 1), (24, 0), (25, 6), (23.5, 9), (18, 9))], lambda i, j: CROWN if i != 1 else CROWN_DK)
    for k in range(7):
        a = tau * k / 7
        lean, tall = 27.5, 25 if k else 31
        m.raw([at(a - .36, 23.4, 7), at(a + .36, 23.4, 7), at(a - .36, 19.6, 7), at(a + .36, 19.6, 7), at(a, lean, tall)],
              [(0, 1, 4), (3, 2, 4), (2, 0, 4), (1, 3, 4), (0, 2, 3, 1)], [CROWN, CROWN_DK, CROWN_DK, CROWN, CROWN_DK])
        m.ball(at(a, lean + .6, tall + 2), 3.6, TRIM if k == 0 else WHITE, 6, 4)
        if k in (0, 1, 6):
            m.ball(at(a, 24.6, 5), (3.4, 3.4, 2.4), '#7fe3ff' if k else TRIM, 6, 3)


def build():
    m = BossModel('glitter_rig')
    legs(m)
    cape(m)
    arms(m)
    ball(m)
    crown(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), jaw=(0, 0, 0, 0, OUT, 0))


def squat(a, side=0.0):
    """Knees bent `a` degrees with the feet where they were; `side`: the weight goes over one foot."""
    down = 86 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.4, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 1.4, 0), shin_r=(2 * a, 0, 0))


def swirl(k, lift=0.0):
    """The cape swung to one side by `k` degrees and blown out behind by `lift`."""
    return dict(cape_l=(-lift, k, 0), cape_m=(-lift, k * .8, 0), cape_r=(-lift, k, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a
    ease = {}

    def idle(p):
        # He poses for an imaginary spotlight: hips from side to side on the beat, palms up, the ball turning to show his best side.
        return over(squat(6 + f(2 * p, 4), f(p, 3.4)), swirl(f(p, -9, -.12), 3 + f(2 * p, 3)), dict(
            torso=(f(2 * p, 2), f(p, -5), f(p, 7, .1)), ball=(-3 + f(2 * p, 3, .2), f(p, 7, -.05), f(p, -20, .1)), crown=(f(2 * p, 2), f(p, -5, .2), 0),
            jaw=(0, 0, 0, 0, 0, -0.6 - f(2 * p, 0.6)), arm_l=(f(p, 6), f(2 * p, 9, .1), 0), fore_l=(f(p, 6), 6 + f(2 * p, 10, .2), 0),
            arm_r=(f(p, 6, .5), f(2 * p, -9, .1), 0), fore_r=(f(p, 6, .5), -6 - f(2 * p, 10, .2), 0)))

    def gloat(p):
        # The point at the ceiling and down across the body, with a shake of laughter and a hop.
        q = abs(math.sin(p * 4 * math.pi))
        h = f(p, 1)
        u, d = max(0.0, h), max(0.0, -h)
        return over(squat(15 - 12 * q, f(p, 6)), swirl(f(p, -16, -.1), 8 * q), dict(
            hips=(0, 0, 0, 0, 0, 3.4 * q), torso=(-4 + 7 * q, f(p, -9), 0), ball=(-10 + 14 * q, f(p, 13, .05), 0), crown=(0, f(p, -8, .1), 0, 0, 0, 3.4 * q), jaw=(0, 0, 0, 0, 0, -2.4 * q),
            thigh_l=(-26 * d, 0, 0), shin_l=(40 * d, 0, 0), thigh_r=(-26 * u, 0, 0), shin_r=(40 * u, 0, 0),
            arm_r=(0, -66 * u + 20 * d, 0), fore_r=(0, 50 * u + 60 * d, 0), arm_l=(0, 66 * d - 20 * u, 0), fore_l=(0, -50 * d - 60 * u, 0)))
    wide = dict(thigh_l=(0, 18, 0), shin_l=(0, 4, 0), thigh_r=(-10, -20, 0), shin_r=(14, 12, 0), hips=(0, 0, 0, -1, 0, -3.2))
    cocked = over(wide, swirl(16, 16), dict(
        torso=(-5, -12, 14), ball=(-4, 10, -8), jaw=(0, 0, 0, 0, 0, -3), crown=(-6, 0, 0), arm_l=(0, 62, 0), fore_l=(0, -30, 0), arm_r=(-8, -74, -10), fore_r=(0, 44, 0)))
    shake = lambda k: over(cocked, dict(arm_l=(0, 5 * k, 0), arm_r=(0, 5 * k, 0), ball=(0, -3 * k, 3 * k), crown=(0, 4 * k, 0)))
    gather = over(squat(34), swirl(-14, -6), dict(torso=(10, 6, -12), ball=(-6, -4, -90), arm_l=(40, -30, 0), fore_l=(20, -60, 0), arm_r=(40, 30, 0), fore_r=(20, 60, 0), crown=(4, 0, 0)))
    spun = lambda z, k: over(cocked, dict(ball=(4, -10, z), arm_l=(0, 20 * k, 0), arm_r=(0, 30 * (1 - k), 0), torso=(0, 0, -10 * (1 - k)), crown=(0, 0, 0, 0, 0, 2.4)), swirl(20 * k, 14))
    # The wind-up is a mirror ball's own: he crouches, and the ball spins twice round before it stops dead on you.
    attack = once(24, [(0, ease), (4, gather), (7, spun(20, .2)), (9, spun(130, .5)), (11, spun(240, .8)), (13, spun(350, 1)), (15, spun(460, 1)), (17, spun(570, 1)), (19, spun(680, 1)), (21, shake(1)), (24, shake(0))])
    fling = over(dict(hips=(0, 0, 0, 3, -7, -5), thigh_l=(36, 6, 0), shin_l=(8, 0, 0), thigh_r=(-40, -8, 0), shin_r=(36, 0, 0)), swirl(-10, 44), dict(
        torso=(18, 10, -28), ball=(-12, -8, 14), jaw=(0, 0, 0, 0, 0, -3), crown=(-14, 0, 0, 0, 0, 2.4), arm_l=(-60, -10, 0), fore_l=(20, 0, 0), arm_r=(84, -20, 0), fore_r=(20, 10, 0)))
    after = over(squat(12), swirl(-6, 12), dict(torso=(8, 0, -8), ball=(-2, 0, 0), arm_r=(26, 14, 0), crown=(5, 0, 0)))
    throw = once(15, [(0, shake(0)), (4, fling), (6, over(fling, dict(torso=(3, 0, 0)))), (10, after), (15, ease)])
    knock = over(DAZE, swirl(0, 34), dict(
        hips=(0, 0, 0, 0, 4, 1), torso=(-18, -8, 10), ball=(-12, 10, 12), crown=(-6, 26, 0, 3, 0, 14), arm_l=(10, 74, 0), fore_l=(0, -20, 0), arm_r=(10, -74, 0), fore_r=(0, 20, 0),
        thigh_l=(-24, 8, 0), shin_l=(18, 0, 0), thigh_r=(-8, -10, 0), shin_r=(8, 0, 0)))
    buckle = over(DAZE, squat(24), swirl(-8, -8), dict(torso=(9, 6, -6), ball=(2, -10, -8), crown=(-6, -8, 0), arm_l=(20, -30, 0), arm_r=(20, 30, 0)))
    hit = once(12, [(0, over(DAZE, ease)), (2, knock), (6, buckle), (9, over(DAZE, squat(8), dict(ball=(-4, 5, 0)))), (12, over(DAZE, ease))])
    limp = dict(arm_l=(8, -20, 0), fore_l=(10, -106, 0), arm_r=(8, 20, 0), fore_r=(10, 106, 0))

    def dizzy(p):
        # Soaked and cracked: knock-kneed, the ball rolling loose on his shoulders, arms hanging.
        return over(DAZE, limp, squat(17 + f(2 * p, 6), f(p, 5)), swirl(f(p, 8, -.1), -4), dict(
            torso=(10 + f(p, 6, .25), f(p, 9), f(p, 6)), ball=(f(p, 10, .3), f(p, 17, .1), f(p, 22, .2)), crown=(-4, 10 + f(p, 11, -.1), 0),
            arm_l=(f(p, 13, .2), f(p, 8), 0), arm_r=(f(p, 13, .7), f(p, 8), 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, swirl(0, 22), dict(
        hips=(-6, 0, 0, 2, 3, -31 + up), thigh_l=(-76 + k, 24, 0), shin_l=(8 - k, 0, 0), thigh_r=(-70 + k, -26, 0), shin_r=(4, 0, 0),
        torso=(10 + k, 6, 0), ball=(4 + k, 9, 8), crown=(-4 + k, 14, 0, 1, 0, 0), arm_l=(14, 6, 0), fore_l=(10, -92, 0), arm_r=(14, -6, 0), fore_r=(12, 92, 0)))
    reel = over(DAZE, swirl(14, 20), dict(hips=(0, 0, 0, -3, 3, -3), torso=(-14, -14, 18), ball=(-10, -14, 200), crown=(-10, -18, 0, 0, 0, 5), arm_l=(0, 50, 0), arm_r=(0, -60, 0),
                                         thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0)))
    half = over(reel, dict(ball=(0, 0, -100)))
    more = over(reel, dict(ball=(6, 6, 90)))
    turn = lambda q: over(q, dict(ball=(0, 0, 360)))
    defeat = once(34, [(0, over(DAZE, ease)), (3, knock), (6, half), (9, reel), (12, more), (16, turn(sat(12, 1))), (19, turn(sat(-12, 4))), (23, turn(sat(6))), (28, turn(sat(-2))), (34, turn(sat()))])
    return {
        'idle': cycle(56, 4, idle),
        'attack': attack,
        'throw': throw,
        'hit': hit,
        'dizzy': cycle(40, 4, dizzy),
        'defeat': defeat,
        'gloat': cycle(24, 2, gloat),
    }


if __name__ == '__main__':
    ends(build, BONES, clips(), 'glitter_rig')
