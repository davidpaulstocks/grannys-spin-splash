"""Grizzle, the Mountains' villain: a great shaggy yeti, a pale blue face made to be read across a phone, a grin with fangs up and down, a beard of icicles and
the long torn scarf his Rope Party wear scraps of (docs/WORLD_MOUNTAINS_2026-12-30.md). Drawn over his painting (public/sprites/visitors/grizzle_idle.webp).
He strokes his beard and schemes; he roars with both fists up and a snowball in one of them. Run: blender -b --python grizzle_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from jungle_plan import TAU, fang, leaf  # noqa: E402

FUR, FUR_DK, FUR_LT = '#eef1f8~fur', '#a9b9da~fur', '#ffffff~fur'
FACE_, FACE_DK, FACE_LT, HIDE, HIDE_DK, CLAW = '#8ccbe6', '#4c86ae', '#bfe6f4', '#6fb0d2', '#457ea6', '#3a3d63'
ICE, ICE_LT, RED, RED_DK, RED_LT = '#9fd8f5~wet', '#e2f6ff~wet', '#cf3646', '#8f2238', '#ef6a66'
IRIS, SNOWY, SNOWY_DK = '#ff8a1f', '#fbfdff', '#c9dcf2'
#: How far the beaten face waits inside the skull, px.
BACK = 27
SK = (128, 78, 8)
HAND_L, HAND_R = (44, 206, 26), (212, 206, 26)
BONES = {
    'hips': ((128, 190, -4), (128, 176, -4), None),
    'chest': ((128, 180, -4), (128, 118, -4), 'hips'),
    'head': ((128, 108, 10), (128, 60, 10), 'chest'),
    'ok': ((128, 74, 20), (128, 64, 20), 'head'),
    'brow_l': ((118, 66, 40), (96, 58, 38), 'head'),
    'brow_r': ((138, 66, 40), (160, 58, 38), 'head'),
    'daze': ((128, 74, 0), (128, 64, 0), 'head'),
    'jaw': ((128, 98, 10), (128, 116, 36), 'head'),
    'beard': ((128, 120, 32), (128, 168, 40), 'jaw'),
    'crest': ((128, 48, 4), (128, 14, 0), 'head'),
    'arm_l': ((76, 128, 0), (48, 168, 6), 'chest'),
    'fore_l': ((48, 168, 6), (44, 204, 24), 'arm_l'),
    'arm_r': ((180, 128, 0), (208, 168, 6), 'chest'),
    'fore_r': ((208, 168, 6), (212, 204, 24), 'arm_r'),
    'ball': ((212, 214, 34), (212, 244, 40), 'fore_r'),
    'tail_l': ((92, 134, 44), (84, 206, 52), 'chest'),
    'tail_r': ((160, 134, 34), (182, 186, 30), 'chest'),
    'thigh_l': ((104, 190, 0), (94, 210, 8), 'hips'),
    'shin_l': ((94, 210, 8), (90, 234, 0), 'thigh_l'),
    'thigh_r': ((152, 190, 0), (162, 210, 8), 'hips'),
    'shin_r': ((162, 210, 8), (166, 234, 0), 'thigh_r'),
}
SHADE = (FUR_DK, FUR, FUR_LT)


def icicle(m, b, e, r, colour, sides=5):
    b, e = Vector(b), Vector(e)
    d = (e - b).normalized()
    u = d.cross(Vector((0.1, 0.2, 1))).normalized()
    w = d.cross(u)
    m.rings([[tuple(b - d * r * 0.6)], [tuple(b + (u * math.cos(t) + w * math.sin(t)) * r) for t in (TAU * j / sides for j in range(sides))], [tuple(e)]], colour)


def cuff(m, at, r, n, long, out, turn=0.0, down=1.0):
    """A ragged fringe of fur round a wrist or an ankle."""
    x, y, z = at
    for k in range(n):
        a = TAU * k / n + turn
        s, c = math.sin(a), math.cos(a)
        leaf(m, (x + s * r, y, z + c * r), (x + s * (r + out), y + long * down, z + c * (r + out)), r * 1.05, SHADE[k % 3], (s, 0, c))


def legs(m):
    m.part('hips')
    rump = m.egg((128, 188, -6), (52, 27, 42), FUR, 10, 5)
    m.tufts(rump, 8, 19, 25, lambda i, ny: FUR_DK if i % 2 else FUR, lambda x, y, z: y < 0.05, 0.3)
    for s, n in ((-1, 'l'), (1, 'r')):
        hip, knee, ankle = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(*hip, 26), (hip[0] + s * 6, 201, 6, 25), (*knee, 21)], FUR, 7)
        m.part(f'shin_{n}')
        m.tube([(*knee, 21), (knee[0], 224, 4, 19)], FUR, 7)
        cuff(m, (knee[0], 214, 5), 17, 6, 20, 6, 0.4)
        x, y, z = ankle[0], ankle[1] + 2, ankle[2]
        m.ball((x + s * 2, y, z + 11), (20, 10, 27), HIDE, 8, 4)
        for d in (-1, 0, 1):
            m.ball((x + s * 2 + d * 12, y + 1, z + 34 - abs(d) * 3), (7, 7, 8), HIDE_DK if d else HIDE, 5, 3)
            fang(m, x + s * 2 + d * 12, y, z + 41 - abs(d) * 3, 6, 6, CLAW)


def streamer(m, pts, w):
    """A torn end of the scarf through (x, y, z) points: cream bands, a ragged hem with frost on it."""
    n = len(pts)
    row = lambda i, dz: [(pts[i][0] + k * w * (1 + 0.1 * i), pts[i][1] + ((8, -6, 6)[k + 1] if i == n - 1 else 0), pts[i][2] + dz - 1.5 * abs(k)) for k in (-1, 0, 1)]
    front, back = [p for i in range(n) for p in row(i, 3)], [p for i in range(n) for p in row(i, -3)]
    h, f, c = len(front), [], []
    for i in range(n - 1):
        tone = ('#fff0d8' if i in (1, n - 2) else (RED if i % 2 else RED_LT))
        for k in (0, 1):
            a = i * 3 + k
            f += [(a, a + 3, a + 4, a + 1), (h + a, h + a + 1, h + a + 4, h + a + 3)]
            c += [tone, RED_DK]
        a, b = i * 3, i * 3 + 2
        f += [(a, h + a, h + a + 3, a + 3), (b, b + 3, h + b + 3, h + b)]
        c += [RED_DK, RED_DK]
    for a in (0, 1):
        b = h - 3 + a
        f += [(a, a + 1, h + a + 1, h + a), (b, h + b, h + b + 1, b + 1)]
        c += [RED_DK, RED_DK]
    m.raw([*front, *back], f, c)


def chest(m):
    m.part('chest')
    trunk = m.egg((128, 150, -2), (66, 52, 50), FUR, 11, 7)
    m.ball((128, 134, -26), (60, 44, 34), FUR, 8, 4)
    for s in (-1, 1):
        m.ball((128 + s * 54, 124, -4), (31, 28, 32), FUR_LT, 8, 4)
        cuff(m, (128 + s * 60, 130, -2), 22, 4, 26, 14, 0.3 * s)
    m.ball((128, 168, 18), (43, 33, 35), '#fff7ec~fur', 10, 5)
    m.tufts(trunk, 18, 26, 27, lambda i, ny: SHADE[i % 3], lambda x, y, z: z > 0.62 or y < -0.4, 0.35)
    for d in (-1, 0, 1):  # a shaggy bib under the beard
        leaf(m, (128 + d * 20, 138, 44 - abs(d) * 4), (128 + d * 24, 164 - abs(d) * 4, 54 - abs(d) * 6), 20, SHADE[(d + 2) % 3], (0, 0, 1))
    n = 14
    m.tube([(128 + math.sin(a) * 50, 122 + 11 * math.cos(a), -2 + math.cos(a) * 45, 10.5 if j % 2 else 12) for j, a in ((j, TAU * j / n) for j in range(n))],
           lambda i, j: '#fff0d8' if i % 5 == 2 else (RED if i % 2 else RED_DK), 7, 1.0, True)
    m.ball((94, 134, 40), (15, 13, 11), RED_DK, 8, 4)
    m.part('tail_l')
    streamer(m, [(92, 138, 48), (88, 156, 54), (86, 172, 55), (82, 190, 54), (80, 210, 52)], 12.5)
    m.part('tail_r')
    streamer(m, [(160, 136, 40), (172, 152, 42), (180, 168, 40), (190, 184, 36)], 10.5)


def fist(m, at, s):
    """A broad blue hand: four thick fingers curled to the front with a dark claw on each, a thumb."""
    x, y, z = at
    m.ball(at, (22, 18, 19), HIDE, 8, 4)
    for k in range(4):
        d = (k - 1.5) * 10.6
        m.tube([(x + d, y - 8, z + 15, 6.4), (x + d, y + 5, z + 21, 6.6), (x + d * 0.94, y + 13, z + 13, 5.6)], HIDE if k % 2 else FACE_, 4)
        fang(m, x + d * 0.94, y + 13, z + 16, 6, 9, CLAW)
    m.tube([(x - s * 16, y - 8, z + 6, 6.4), (x - s * 15, y + 2, z + 21, 5.6)], HIDE_DK, 5)


def arms(m):
    for n, s in (('l', -1), ('r', 1)):
        a, b, c = (Vector(v) for v in (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]))
        m.part(f'arm_{n}')
        q = (a + b) / 2
        m.tube([(*a, 27), (q.x + s * 3, q.y, q.z, 28), (*b, 23)], FUR, 9)
        for k in range(3):
            p = a + (b - a) * (0.25 + k * 0.26)
            leaf(m, (p.x + s * 23, p.y - 6, p.z + 6), (p.x + s * 36, p.y + 22, p.z + 4), 22, SHADE[k], (s, 0, 0.8))
        m.part(f'fore_{n}')
        d = c - b
        m.ball(tuple(b), (23, 22, 23), FUR, 7, 3)
        m.tube([(*b, 23), (*(b + d * 0.45), 27), (*(b + d * 0.86), 22)], FUR, 8)
        e = b + d * 0.34
        cuff(m, tuple(e), 25, 5, 28, 9, 0.2)
        e = b + d * 0.62
        cuff(m, tuple(e), 21, 5, 24, 9, 0.7)
        fist(m, HAND_L if s < 0 else HAND_R, s)
    m.part('ball')  # a snowball as big as a sofa cushion, sticks and ice in it. It hangs here: his arm goes up and it stands in his fist
    x, y, z = HAND_R[0], HAND_R[1] + 34, HAND_R[2] + 10
    m.ball((x, y, z), (31, 30, 30), SNOWY, 9, 6)
    for dx, dy, dz, r in ((16, 12, 20, 10), (-18, 6, 18, 9), (4, -16, 22, 8), (0, 20, 16, 9)):
        m.ball((x + dx, y + dy, z + dz), r, SNOWY_DK if r < 9.5 else SNOWY, 6, 4)
    for v in ((26, 18, 4), (-28, 12, 0), (6, 30, 6), (20, -18, 14)):
        icicle(m, (x + v[0] * .8, y + v[1] * .8, z + v[2] * .8), (x + v[0] * 1.75, y + v[1] * 1.75, z + v[2] * 1.6), 7, ICE)


def head(m):
    m.part('head')
    skull = m.egg(SK, (41, 40, 36), FUR, 11, 7)
    m.tufts(skull, 14, 26, 27, lambda i, ny: SHADE[i % 3], lambda x, y, z: z > 0.2, 0.4, (0, 0.5, -0.4))
    face = Egg((128, 77, 22), (35, 30, 22))
    m.ball((128, 76, 20), (34, 30, 22), FACE_, 11, 6)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(42), 78, 8), (9, 12, 7), HIDE, 7, 3)
        m.ball((X(43), 78, 13), (5, 7, 3), HIDE_DK, 6, 3)
        m.ball((X(15), 73, 29), (17, 16, 14), FACE_LT, 9, 5)  # pale rounds about the eyes
        m.ball((X(27), 95, 26), (12, 11, 13), FACE_LT, 7, 3)  # cheeks pushed up by the grin
        for k in range(3):  # side whiskers, frozen in points
            leaf(m, (X(36), 68 + k * 17, 22), (X(50 - k * 2), 90 + k * 17, 26), 21, SHADE[(k + 1) % 3], (s * 0.6, 0, 1))
    for s in (-1, 1):  # a flat nose
        m.ball((128 + s * 7, 87, 45), (8.5, 6.5, 7), FACE_DK, 7, 3)
        m.ball((128 + s * 7, 88, 50.5), (3.4, 3, 2.4), '#27466b', 5, 2)
    m.ball((128, 97, 34), (31, 9, 17), FACE_, 10, 4)
    m.ball((128, 107, 24), (30, 13, 22), MOUTH, 8, 3)
    for k in range(6):  # the upper row, two of them longer
        d = (k - 2.5) * 8.6
        long = k in (1, 4)
        fang(m, 128 + d, 101 - abs(d) * 0.16, 47 - abs(d) * 0.42, 9.4, 17 if long else 10, TOOTH)
    m.part('jaw')
    m.ball((128, 120, 24), (33, 11, 25), FACE_, 11, 5)
    m.ball((128, 112, 28), (22, 5, 17), '#f2788e', 8, 3)
    m.tube([(98, 103, 24, 4.4), (108, 112, 42, 5.2), (128, 115, 50, 5.6), (148, 112, 42, 5.2), (158, 103, 24, 4.4)], FACE_DK, 6)
    for s in (-1, 1):
        fang(m, 128 + s * 12.9, 113, 47, 9, -10, TOOTH)
        fang(m, 128 + s * 22, 111, 40, 9, -9, TOOTH)
        fang(m, 128 + s * 4.4, 114, 49, 8, -9, TOOTH)
    m.part('beard')
    m.ball((128, 126, 34), (30, 10, 21), FUR_LT, 8, 3)
    for d, long, r in ((-3, 26, 8), (-2, 38, 9), (-1, 50, 10), (0, 60, 10.5), (1, 48, 10), (2, 40, 9), (3, 24, 8)):
        x, z = 128 + d * 10, 48 - abs(d) * 4.5
        icicle(m, (x, 126 - abs(d) * 3, z), (x + d * 1.5, 128 + long, z + 17), r, (ICE_LT, FUR_LT, ICE)[(d + 3) % 3])
    m.part('ok')
    for s in (-1, 1):
        p = face.front(128 + s * 15.5, 74, -1)
        m.ball(p, (14, 12.6, 6.6), '#fffce8', 10, 5)
        m.ball((p[0] - s * 2, p[1] + 1, p[2] + 4.8), (7.2, 7.8, 3), IRIS, 8, 3)
        m.ball((p[0] - s * 2, p[1] + 1, p[2] + 6.8), (3.8, 4.8, 2), INK, 7, 3)
        m.ball((p[0] - s * 2 - 2, p[1] - 2, p[2] + 8.4), 1.7, WHITE, 4, 2)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'brow_{n}')
        m.tube([(*face.front(X(1), 67, 9), 5), (*face.front(X(14), 57.5, 11), 8), (*face.front(X(30), 51, 9), 5)], '#4b5c92', 7)
    m.part('daze')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.spiral_eye(face, X(15.5), 74, 13.5, BACK)
        m.tube([(*face.front(X(3), 56, 5 - BACK), 3.4), (*face.front(X(15), 55, 7 - BACK), 5), (*face.front(X(29), 65, 4 - BACK), 3.4)], '#4b5c92', 5)
    m.part('crest')  # a shock of hair blown to one side, frost on it
    m.ball((128, 46, 0), (33, 18, 28), FUR_LT, 8, 4)
    for k in range(6):
        a = (k - 2.5) * 0.42
        leaf(m, (128 + math.sin(a) * 20, 44 + abs(k - 2.5) * 2, 10), (138 + math.sin(a) * 42, 16 + abs(k - 2.5) * 5, 12), 19, SHADE[k % 3], (0, -0.3, 1))
    for k in range(5):  # a fringe over the brow
        d = (k - 2) * 13
        leaf(m, (128 + d, 45 + abs(k - 2) * 2, 30), (134 + d * 1.05, 59 + abs(k - 2) * 3, 45 - abs(k - 2) * 4), 14, SHADE[(k + 1) % 3], (0, 0, 1))


#: His head is a cartoon's: everything on it grows about the neck.
BIG, NECK = 1.26, (128, 118, 10)
CROWN = ('head', 'ok', 'brow_l', 'brow_r', 'daze', 'jaw', 'beard', 'crest')


def grown(p):
    return tuple(c + (a - c) * BIG for a, c in zip(p, NECK))


for _n in CROWN[1:]:
    BONES[_n] = (grown(BONES[_n][0]), grown(BONES[_n][1]), BONES[_n][2])


def build():
    m = BossModel('grizzle_rig')
    legs(m)
    chest(m)
    arms(m)
    head(m)
    for n in CROWN:
        m.parts[n][0][:] = [grown(v) for v in m.parts[n][0]]
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * BIG * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), brow_l=(0, 0, 0, 0, OUT, 0), brow_r=(0, 0, 0, 0, OUT, 0))
AWAY = (0, 0, 0, 0, 0, 0, 0.002)


def squat(a, side=0.0):
    """Knees bent `a` degrees more with the feet where they were; `side`: his weight over one foot."""
    down = 42 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.8, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 1.8, 0), shin_r=(2 * a, 0, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # One hand strokes the icicles of his beard, the other swings; his weight goes from foot to foot and his brows think.
        stroke = math.sin(p * 4 * math.pi)
        return over(squat(5 + f(2 * p, 3), f(p, 3)), dict(
            chest=(3 + f(2 * p, 2.5), f(p, 6), f(p, 6, .1)), head=(2 + f(2 * p, 3, .2), 5 + f(p, 8, .05), f(p, 12, .1)), jaw=(3 + 4 * max(0.0, f(p, 1, .4)), 0, 0), beard=(f(2 * p, 6, .2), f(p, 5), 0), crest=(f(2 * p, 6, .3), 0, f(p, 5)),
            brow_l=(0, f(p, 9), 0), brow_r=(0, f(p, 9, .5), 0), tail_l=(f(2 * p, 8), f(p, 10, .2), 0), tail_r=(f(2 * p, 8, .3), f(p, 14, .5), 0),
            arm_l=(f(p, -12), 7 - f(p, 5), 0), fore_l=(-8 + f(p, -8, .1), 0, 0), arm_r=(-30 + 3 * stroke, -8, 0), fore_r=(-62 + 10 * stroke, 74, 0)))

    def gloat(p):
        # Hands on his belly, which goes up and down with every ho.
        q, w = abs(math.sin(p * 4 * math.pi)), math.sin(p * 4 * math.pi)
        return over(squat(13 - 10 * q), dict(
            hips=(0, 0, 0, 0, 0, 3 * q), chest=(-11 + 8 * q, f(p, 7), f(p, 6)), head=(-16 + 14 * q, f(p, 11, .05), 0), jaw=(10 + 18 * q, 0, 0), beard=(14 * w, 6 * w, 0), crest=(-10 * q, 0, 0), brow_l=(0, 9 * q, 0), brow_r=(0, -9 * q, 0),
            tail_l=(14 * q, 12 * w, 0), tail_r=(14 * q, 12 * w, 0), arm_l=(-22, 20 + 5 * w, 0), fore_l=(-42, -46 - 6 * q, 0), arm_r=(-22, -20 + 5 * w, 0), fore_r=(-42, 46 + 6 * q, 0)))
    roar = dict(hips=(0, 0, 0, 0, 0, 1.5), chest=(-10, 0, 5), head=(-8, 0, -4), jaw=(30, 0, 0, 0, 0, -1), beard=(-16, 0, 0), crest=(-10, 0, 0), brow_l=(0, -8, 0), brow_r=(0, 8, 0), tail_l=(-16, 24, 0), tail_r=(-20, -30, 0),
                arm_l=(-8, 118, 0), fore_l=(-10, 40, 0), arm_r=(-8, -118, 0), fore_r=(-10, -46, 0), thigh_l=(-6, 10, 0), shin_l=(8, 0, 0), thigh_r=(-6, -10, 0), shin_r=(8, 0, 0), ball=(0, 0, 0))
    shake = lambda k: over(roar, dict(chest=(2 * k, 3 * k, 0), head=(2 * k, -4 * k, 3 * k), jaw=(5 * k, 0, 0), beard=(10 * k, 8 * k, 0), arm_l=(4 * k, 6 * k, 0), arm_r=(-4 * k, 6 * k, 0), fore_l=(0, 6 * k, 0), fore_r=(0, 6 * k, 0), tail_l=(8 * k, 0, 0), tail_r=(-8 * k, 0, 0), ball=(0, 9 * k, 0)))
    # He scoops it off the ground first.
    gather = over(squat(30), dict(chest=(22, 0, -8), head=(-14, 0, 6), jaw=(-2, 0, 0), beard=(20, 0, 0), arm_l=(-26, 26, 0), fore_l=(-20, 10, 0), arm_r=(-10, -16, 0), fore_r=(-26, -6, 0), ball=AWAY))
    rest = dict(arm_r=(-30, -8, 0), fore_r=(-62, 74, 0), ball=AWAY)
    attack = once(24, [(0, rest), (5, gather), (9, shake(1)), (12, shake(-1)), (15, shake(1)), (18, shake(-1)), (21, shake(1)), (24, shake(0))])
    fling = dict(hips=(0, 0, 0, 0, -6, -2), thigh_l=(26, 8, 0), shin_l=(8, 0, 0), thigh_r=(-34, -8, 0), shin_r=(32, 0, 0), chest=(22, 0, -24), head=(-10, 0, 14), jaw=(24, 0, 0), beard=(30, 0, 0), crest=(12, 0, 0), ball=AWAY,
                 arm_l=(30, 50, 0), fore_l=(-20, 10, 0), arm_r=(-86, -14, 0), fore_r=(-14, 0, 0), tail_l=(-40, 0, 0), tail_r=(-40, 0, 0))
    after = over(squat(16), dict(chest=(14, 0, -8), arm_l=(4, 20, 0), arm_r=(-26, -10, 0), fore_r=(-20, 20, 0), jaw=(8, 0, 0), ball=AWAY, tail_l=(16, 0, 0), tail_r=(16, 0, 0)))
    throw = once(15, [(0, shake(0)), (4, fling), (6, over(fling, dict(chest=(4, 0, 0)))), (10, after), (15, rest)])
    knock = over(DAZE, dict(hips=(0, 0, 0, 0, 4, 1), chest=(-18, 6, -12), head=(-16, -8, -10), jaw=(28, 0, 0), beard=(-34, 0, 0), crest=(-24, 0, 0), ball=AWAY, arm_l=(-6, 78, 0), fore_l=(0, 26, 0), arm_r=(-6, -78, 0), fore_r=(0, -26, 0),
                            thigh_l=(-26, 8, 0), shin_l=(20, 0, 0), thigh_r=(-8, -10, 0), shin_r=(8, 0, 0), tail_l=(-46, 24, 0), tail_r=(-46, -24, 0)))
    buckle = over(DAZE, squat(20), dict(chest=(12, 5, 6), head=(4, -9, 6), jaw=(10, 0, 0), ball=AWAY, arm_l=(-14, 6, 0), arm_r=(-14, -6, 0), tail_l=(20, 0, 0), tail_r=(20, 0, 0)))
    dazed = over(DAZE, dict(ball=AWAY, jaw=(8, 0, 0)))
    hit = once(12, [(0, dazed), (2, knock), (6, buckle), (9, over(dazed, squat(8), dict(head=(-4, 5, 0)))), (12, dazed)])

    def dizzy(p):
        # Melting: arms hanging like washing, his head going round, the beard dripping after it.
        return over(DAZE, squat(16 + f(2 * p, 6), f(p, 4)), dict(ball=AWAY,
            chest=(12 + f(p, 5, .25), f(p, 9), f(p, 6)), head=(-6 + f(p, 8, .3), f(p, 15, .1), f(p, 14, .2)), jaw=(16 + f(2 * p, 6), f(p, 4), 0), beard=(f(p, 14, .4), f(p, 14, .3), 0), crest=(f(p, 6), f(p, 9, .2), 0),
            arm_l=(-16 + f(p, 9, .2), 6 + f(p, 7), 0), fore_l=(f(p, 10, .3), 0, 0), arm_r=(-16 + f(p, 9, .7), -6 + f(p, 7), 0), fore_r=(f(p, 10, .8), 0, 0), tail_l=(f(p, 10), f(p, 14, .2), 0), tail_r=(f(p, 10, .5), f(p, 14, .7), 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, dict(ball=AWAY, hips=(-8, 0, 0, 2, 3, -11 + up), thigh_l=(-70 + k, 26, 0), shin_l=(12 - k, 0, 0), thigh_r=(-64 + k, -30, 0), shin_r=(8, 0, 0),
        chest=(12 + k, 7, 0), head=(-2 + k, 10, 8), jaw=(16, 0, 0), beard=(-6 - k, 0, 0), crest=(8 + k, 6, 0), arm_l=(-22, 26, 0), fore_l=(-14, 10, 0), arm_r=(-22, -26, 0), fore_r=(-14, -10, 0), tail_l=(-10 + k, 0, 0), tail_r=(-10 + k, 0, 0)))
    reel = over(DAZE, dict(ball=AWAY, hips=(0, 0, 0, -3, 3, -2), chest=(-12, -16, 20), head=(-10, -12, 0), jaw=(28, 0, 0), beard=(-26, 14, 0), arm_l=(-10, 100, 0), fore_l=(0, 40, 0), arm_r=(-10, -60, 0), fore_r=(0, -50, 0),
                           thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0), tail_l=(-34, 34, 0), tail_r=(-34, -34, 0)))
    defeat = once(34, [(0, dazed), (3, knock), (9, reel), (16, sat(12, 1)), (19, sat(-12, 4)), (23, sat(6)), (28, sat(-2)), (34, sat())])
    out = {
        'idle': cycle(56, 4, idle),
        'attack': attack,
        'throw': throw,
        'hit': hit,
        'dizzy': cycle(40, 4, dizzy),
        'defeat': defeat,
        'gloat': cycle(24, 2, gloat),
    }
    return shown_only(out, 'ball')


if __name__ == '__main__':
    ends(build, BONES, clips(), 'grizzle_rig')
