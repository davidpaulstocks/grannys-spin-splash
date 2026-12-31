"""Grumbo, the Jungle's villain: a big slate gorilla tied up in his own vines, a pale face made to be read across a phone, two fangs that stick up
(docs/WORLD_JUNGLE_2026-12-30.md). Drawn over his painting (public/sprites/visitors/grumbo_idle.webp). He leans on one set of knuckles and thumps his chest with the
other; he roars with both fists up and an angry banana in one of them. Run: blender -b --python grumbo_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from jungle_plan import LEAF_LT, TAU, VINE, VINE_DK, fang, flower, leaf  # noqa: E402

FUR, FUR_DK, FUR_LT, SILVER = '#5a5f86~fur', '#3c3f62~fur', '#7c83ad~fur', '#b9c0dc~fur'
FACE_, FACE_DK, FACE_LT, HIDE, NAIL = '#e8c8b4', '#b98f86', '#f7e0cd', '#cfa79c', '#5b4652'
IRIS, NANA, NANA_DK = '#ff8a1f', '#ffd02e', '#e8a41f'
#: How far the beaten face waits inside the skull, px.
BACK = 27
SK = (128, 78, 8)
HAND_L, HAND_R = (40, 218, 26), (216, 218, 26)
BONES = {
    'hips': ((128, 186, -4), (128, 172, -4), None),
    'chest': ((128, 176, -4), (128, 118, -4), 'hips'),
    'head': ((128, 108, 10), (128, 60, 10), 'chest'),
    'ok': ((128, 74, 20), (128, 64, 20), 'head'),
    'brow_l': ((118, 68, 40), (96, 60, 38), 'head'),
    'brow_r': ((138, 68, 40), (160, 60, 38), 'head'),
    'daze': ((128, 74, 0), (128, 64, 0), 'head'),
    'jaw': ((128, 98, 10), (128, 116, 36), 'head'),
    'crest': ((128, 48, 4), (128, 14, 0), 'head'),
    'arm_l': ((78, 126, 0), (44, 170, 6), 'chest'),
    'fore_l': ((44, 170, 6), (40, 214, 24), 'arm_l'),
    'arm_r': ((178, 126, 0), (212, 170, 6), 'chest'),
    'fore_r': ((212, 170, 6), (216, 214, 24), 'arm_r'),
    'nana': ((216, 222, 28), (216, 250, 34), 'fore_r'),
    'vine_l': ((70, 176, 34), (62, 222, 38), 'chest'),
    'vine_r': ((172, 168, 36), (178, 216, 40), 'chest'),
    'thigh_l': ((104, 186, 0), (90, 208, 10), 'hips'),
    'shin_l': ((90, 208, 10), (88, 232, 0), 'thigh_l'),
    'thigh_r': ((152, 186, 0), (166, 208, 10), 'hips'),
    'shin_r': ((166, 208, 10), (168, 232, 0), 'thigh_r'),
}


def foot(m, x, y, z, s):
    m.ball((x + s * 2, y, z + 10), (17, 9, 24), HIDE, 7, 3)
    for d in (-1, 0, 1):
        m.ball((x + s * 2 + d * 10, y + 1, z + 31 - abs(d) * 3), (6, 6, 7), HIDE, 4, 2)
    m.ball((x - s * 13, y, z + 19), (6, 6, 9), FACE_DK, 5, 3)


def legs(m):
    m.part('hips')
    rump = m.egg((128, 186, -6), (46, 25, 38), FUR, 10, 5)
    m.tufts(rump, 12, 17, 16, lambda i, ny: FUR_DK if i % 2 else FUR, lambda x, y, z: y < 0.05, 0.3)
    for s, n in ((-1, 'l'), (1, 'r')):
        hip, knee, ankle = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(*hip, 23), (hip[0] + s * 8, 198, 8, 22), (*knee, 17)], FUR, 7)
        m.part(f'shin_{n}')
        m.tube([(*knee, 17), (knee[0], 224, 4, 16)], FUR_DK, 7)
        for k in range(4):
            a = TAU * (k + 0.5) / 4
            leaf(m, (knee[0] + math.sin(a) * 13, 214, 6 + math.cos(a) * 13), (knee[0] + math.sin(a) * 20, 236, 5 + math.cos(a) * 19), 15, FUR if k % 2 else FUR_DK, (math.sin(a), 0, math.cos(a)))
        foot(m, ankle[0], ankle[1] + 2, ankle[2], s)


def twist(m, on, pts, thick=4.2, leaves=(), blooms=()):
    """A vine lying on the front of an egg; leaves and flowers at these of its points."""
    m.tube([(*on.front(x, y, thick * 0.55), thick) for x, y in pts], lambda i, j: VINE if j % 2 else VINE_DK, 5)
    for k in leaves:
        x, y = pts[k]
        p = on.front(x, y, thick)
        d = -1 if k % 2 else 1
        leaf(m, p, (p[0] + d * 19, p[1] + 11, p[2] + 7), 14, LEAF_LT if k % 2 else VINE, (0, 0, 1))
    for k in blooms:
        x, y = pts[k]
        flower(m, *on.front(x, y, thick * 1.4), 15)


def chest(m):
    m.part('chest')
    trunk = m.egg((128, 146, -2), (62, 50, 46), FUR, 12, 7)
    m.ball((128, 134, -26), (54, 42, 32), SILVER, 9, 5)
    for s in (-1, 1):
        # Slabs of a chest, the shoulders.
        m.ball((128 + s * 23, 132, 27), (27, 21, 20), HIDE, 8, 4)
        m.ball((128 + s * 50, 122, -4), (29, 26, 30), FUR_LT, 8, 4)
        m.ball((128 + s * 25, 140, 45), (4, 3, 2), FACE_DK, 5, 2)
    belly = m.egg((128, 162, 16), (40, 31, 32), HIDE, 10, 5)
    m.ball(belly.front(128, 174, -0.5), (3.4, 4, 2), FACE_DK, 5, 2)
    m.tufts(trunk, 18, 21, 20, lambda i, ny: (FUR_DK, FUR, FUR_LT)[i % 3], lambda x, y, z: z > 0.42 or y < -0.35, 0.35)
    front = Egg((128, 146, 8), (60, 50, 46))
    twist(m, front, [(84, 112), (98, 130), (118, 148), (140, 164), (164, 176)], 4.4, (1, 2, 3), (2,))
    twist(m, front, [(172, 114), (156, 134), (134, 152), (108, 168), (84, 178)], 4.4, (1, 3), ())
    for n, x, z, c in (('vine_l', 72, 36, 0), ('vine_r', 172, 38, 1)):
        m.part(n)
        y = BONES[n][0][1]
        m.tube([(x, y, z, 3.6), (x + (3 if c else -5), y + 22, z + 6, 3.2), (x + (8 if c else -9), y + 46, z + 2, 1.6)], VINE_DK, 4)
        for k in range(3):
            d = 1 if (k + c) % 2 else -1
            leaf(m, (x, y + 12 + k * 12, z + 4), (x + d * 18, y + 22 + k * 12, z + 9), 13, LEAF_LT if k % 2 else VINE, (0, 0, 1))


def fist(m, at, s):
    """Knuckles: a broad palm, four thick fingers curled to the front, a thumb."""
    x, y, z = at
    m.ball(at, (21, 17, 18), HIDE, 8, 4)
    for k in range(4):
        d = (k - 1.5) * 10
        m.tube([(x + d, y - 8, z + 14, 6), (x + d, y + 4, z + 20, 6.2), (x + d * 0.94, y + 12, z + 12, 5.4)], HIDE if k % 2 else FACE_, 4)
    m.tube([(x - s * 15, y - 8, z + 6, 6), (x - s * 14, y + 1, z + 20, 5.4)], FACE_DK, 4)


def arms(m):
    for n, s in (('l', -1), ('r', 1)):
        a, b, c = (Vector(v) for v in (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]))
        m.part(f'arm_{n}')
        q = (a + b) / 2
        m.tube([(*a, 25), (q.x + s * 3, q.y, q.z, 26), (*b, 20)], FUR, 9)
        for k in range(3):
            h = 0.25 + k * 0.24
            p = a + (b - a) * h
            leaf(m, (p.x + s * 22, p.y - 4, p.z + 6), (p.x + s * 36, p.y + 19, p.z + 4), 17, FUR_DK if k % 2 else FUR_LT, (s, 0, 0.8))
        m.part(f'fore_{n}')
        d = c - b
        m.ball(tuple(b), (21, 20, 21), FUR, 7, 3)
        m.tube([(*b, 21), (*(b + d * 0.45), 26), (*(b + d * 0.86), 21)], FUR_DK, 7)
        for k in range(5):  # a fringe over the wrist
            t = TAU * k / 5
            p = b + d * 0.6
            leaf(m, (p.x + math.sin(t) * 21, p.y, p.z + math.cos(t) * 21), (p.x + math.sin(t) * 30, p.y + 25, p.z + 8 + math.cos(t) * 28), 21, FUR if k % 2 else FUR_LT, (math.sin(t), 0, math.cos(t)))
        # A vine wound up the arm.
        rows = []
        for k in range(9):
            t = k / 8
            p = b + d * (0.05 + t * 0.6)
            r = 25 + 2.5 * math.sin(t * math.pi)
            rows.append((p.x + math.sin(t * TAU * 1.5) * r, p.y, p.z + math.cos(t * TAU * 1.5) * r, 3.7))
        m.tube(rows, VINE, 4)
        for k in (2, 6):
            x, y, z, _ = rows[k]
            leaf(m, (x, y, z), (x + s * 14, y + 14, z + 9), 14, LEAF_LT, (s * 0.4, 0, 1))
        flower(m, rows[0][0], rows[0][1] + 6, rows[0][2] + 3, 13)
        fist(m, HAND_L if s < 0 else HAND_R, s)
    m.part('nana')
    # One of the Bunch, and it is not pleased either. It hangs down here: his arm goes up and it stands in his fist.
    x, y, z = HAND_R
    m.tube(spline([(x + 2, y + 8, z + 8, 5), (x - 4, y + 22, z + 14, 12), (x - 5, y + 42, z + 16, 15), (x + 4, y + 62, z + 12, 11), (x + 14, y + 74, z + 8, 5), (x + 18, y + 80, z + 7, 4)], 7), lambda i, j: NAIL if i == 6 else (NANA_DK if j % 3 == 0 else NANA), 6)
    for q in (-1, 1):
        m.ball((x - 5 + q * 6, y + 42, z + 29), (5.4, 6, 3.4), TOOTH, 6, 3)
        m.ball((x - 5 + q * 5.4, y + 41, z + 32), (2.2, 2.6, 1.6), INK, 4, 2)
        m.box((x - 5 + q * 6, y + 49, z + 31), (12, 4, 4), INK, 0, (0, 0, q * 24))


def head(m):
    m.part('head')
    skull = m.egg(SK, (38, 38, 34), FUR, 11, 7)
    m.tufts(skull, 14, 19, 19, lambda i, ny: (FUR_DK, FUR, FUR_LT)[i % 3], lambda x, y, z: z > 0.25 or y > 0.6, 0.35, (0, -0.4, -1))
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(39), 78, 6), (9, 13, 7), HIDE, 7, 3)
        m.ball((X(40), 78, 11), (5, 8, 3), FACE_DK, 6, 3)
        # Two pale rounds about the eyes, a cheek under each.
        m.ball((X(15), 74, 26), (18, 19, 16), FACE_, 9, 5)
        m.ball((X(25), 92, 22), (13, 13, 14), FACE_, 6, 3)
    face = Egg((128, 76, 22), (34, 27, 21))
    m.ball((128, 98, 27), (28, 18, 23), FACE_LT, 10, 5)
    for s in (-1, 1):  # a nose like a boxing glove
        m.ball((128 + s * 8, 90, 47), (9.5, 7.5, 7), FACE_DK, 7, 3)
        m.ball((128 + s * 8, 91, 53), (4, 3.4, 2.4), '#5c3540', 5, 2)
    # The roar behind the lips, the upper teeth.
    m.ball((128, 107, 24), (23, 12, 20), MOUTH, 8, 3)
    for k in range(6):
        d = (k - 2.5) * 7
        m.box((128 + d, 109, 42 - abs(d) * 0.42), (6.6, 7, 5), TOOTH, 0)
    m.part('jaw')
    m.ball((128, 118, 24), (27, 11, 23), FACE_, 11, 5)
    m.ball((128, 110, 28), (17, 5, 15), '#f2788e', 7, 3)
    m.tube([(105, 108, 28, 4.4), (114, 112, 43, 5), (128, 113, 48, 5.4), (142, 112, 43, 5), (151, 108, 28, 4.4)], FACE_DK, 6)
    for s in (-1, 1):  # the under-bite
        fang(m, 128 + s * 16, 111, 44, 10, -21, TOOTH)
        fang(m, 128 + s * 5.6, 111, 48, 7, -8, TOOTH)
    for d in (-1, 0, 1):
        leaf(m, (128 + d * 12, 122, 34), (128 + d * 15, 138, 40), 13, FUR_DK, (0, 0, 1))
    m.part('ok')
    for s in (-1, 1):
        p = face.front(128 + s * 15, 75, -1)
        m.ball(p, (13.4, 12, 6.4), '#fffce8', 10, 5)
        m.ball((p[0] - s * 2, p[1] + 1, p[2] + 4.6), (7, 7.6, 3), IRIS, 8, 3)
        m.ball((p[0] - s * 2, p[1] + 1, p[2] + 6.6), (3.8, 4.8, 2), INK, 7, 3)
        m.ball((p[0] - s * 2 - 2, p[1] - 2, p[2] + 8.2), 1.6, WHITE, 4, 2)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'brow_{n}')
        m.tube([(*face.front(X(1), 70, 8), 5), (*face.front(X(14), 62, 10), 8.4), (*face.front(X(29), 55, 9), 5)], FUR_DK, 7)
    m.part('daze')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.spiral_eye(face, X(15), 75, 13, BACK)
        m.tube([(*face.front(X(3), 58, 5 - BACK), 3.4), (*face.front(X(15), 57, 7 - BACK), 5), (*face.front(X(28), 66, 4 - BACK), 3.4)], FUR_DK, 5)
    m.part('crest')
    # The high crown of an old silverback, and a wreath he thinks is a crown.
    m.ball((128, 48, -4), (24, 19, 24), FUR_DK, 8, 4)
    for k in range(5):
        a = (k - 2) * 0.5
        leaf(m, (128 + math.sin(a) * 13, 40, 2), (128 + math.sin(a) * 30, 14 + abs(k - 2) * 4, 2), 17, FUR_LT if k % 2 else FUR_DK, (0, -0.3, 1))
    m.tube([(128 + math.sin(TAU * j / 10) * 32, 50 - 3 * math.cos(TAU * j / 10), -2 + math.cos(TAU * j / 10) * 30, 3.4) for j in range(10)], VINE, 4, 1.0, True)
    for k in range(8):
        a = TAU * (k + 0.5) / 8
        s, c = math.sin(a), math.cos(a)
        leaf(m, (128 + s * 32, 50, c * 30), (128 + s * 47, 34 + 5 * (k % 2), c * 42), 14, LEAF_LT if k % 2 else VINE, (s, 0, c))
    flower(m, 154, 46, 22, 14, face=(0.6, 0, 0.8))


#: His head is a cartoon's: everything on it grows about the neck.
BIG, NECK = 1.24, (128, 116, 10)
CROWN = ('head', 'ok', 'brow_l', 'brow_r', 'daze', 'jaw', 'crest')


def grown(p):
    return tuple(c + (a - c) * BIG for a, c in zip(p, NECK))


for _n in CROWN[1:]:
    BONES[_n] = (grown(BONES[_n][0]), grown(BONES[_n][1]), BONES[_n][2])


def build():
    m = BossModel('grumbo_rig')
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
    down = 50 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.8, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 1.8, 0), shin_r=(2 * a, 0, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # Rocking on one set of knuckles; the other fist thumps his chest twice a turn, and his face follows it.
        thump = max(0.0, math.sin(p * 4 * math.pi)) ** 2
        return over(squat(5 + f(2 * p, 3), f(p, 2.4)), dict(
            chest=(3 + f(2 * p, 2.5) - 3 * thump, f(p, 5), f(p, 7, .1)), head=(1 + f(2 * p, 3, .2), f(p, -7, .05), f(p, -13, .1)), jaw=(3 + f(2 * p, 3, .3), 0, 0), crest=(f(2 * p, 5, .3), 0, 0),
            brow_l=(0, f(2 * p, 6), 0), brow_r=(0, f(2 * p, 6, .4), 0), vine_l=(f(p, 8), f(p, 9, .2), 0), vine_r=(f(p, 8, .4), f(p, 9, .6), 0),
            arm_l=(f(p, -4), 4 - f(p, 5), 0), fore_l=(f(2 * p, 3), 0, 0), arm_r=(-34 - 14 * thump, -26 + 8 * thump, 0), fore_r=(-54 + 4 * thump, 74 + 16 * thump, 0)))

    def gloat(p):
        # Both fists on his chest like a drum roll, and a laugh with every blow.
        q, w = abs(math.sin(p * 4 * math.pi)), math.sin(p * 4 * math.pi)
        return over(squat(12 - 9 * q), dict(
            hips=(0, 0, 0, 0, 0, 3 * q), chest=(-9 + 5 * q, f(p, 6), f(p, 8)), head=(-14 + 12 * q, f(p, 10, .05), 0), jaw=(10 + 15 * q, 0, 0), crest=(-9 * q, 0, 0), brow_l=(0, 9 * q, 0), brow_r=(0, -9 * q, 0),
            vine_l=(12 * q, 10 * w, 0), vine_r=(12 * q, 10 * w, 0),
            arm_l=(-34 - 12 * max(0, w), 34 - 6 * max(0, w), 0), fore_l=(-50, -84 - 10 * max(0, w), 0), arm_r=(-34 - 12 * max(0, -w), -34 + 6 * max(0, -w), 0), fore_r=(-50, 84 + 10 * max(0, -w), 0)))
    # Both fists over his head, the banana in one, and he roars.
    roar = dict(hips=(0, 0, 0, 0, 0, 1.5), chest=(-9, 0, -6), head=(-9, 0, 5), jaw=(27, 0, 0, 0, 0, -1), crest=(-8, 0, 0), brow_l=(0, -8, 0), brow_r=(0, 8, 0), vine_l=(-12, 14, 0), vine_r=(-12, -14, 0),
                arm_l=(-8, 122, 0), fore_l=(-10, 44, 0), arm_r=(-8, -122, 0), fore_r=(-10, -44, 0), thigh_l=(-6, 10, 0), shin_l=(8, 0, 0), thigh_r=(-6, -10, 0), shin_r=(8, 0, 0))
    shake = lambda k: over(roar, dict(chest=(2 * k, 3 * k, 0), head=(2 * k, -4 * k, 3 * k), jaw=(5 * k, 0, 0), arm_l=(4 * k, 6 * k, 0), arm_r=(-4 * k, 6 * k, 0), fore_l=(0, 6 * k, 0), fore_r=(0, 6 * k, 0), nana=(0, 12 * k, 0), vine_l=(8 * k, 0, 0), vine_r=(-8 * k, 0, 0)))
    gather = over(squat(26), dict(chest=(14, 0, 6), head=(-6, 0, -4), jaw=(-2, 0, 0), arm_l=(-26, 26, 0), fore_l=(-20, 10, 0), arm_r=(-20, -30, 0), fore_r=(-30, -10, 0), nana=AWAY))
    rest = dict(arm_r=(-34, -26, 0), fore_r=(-54, 74, 0), nana=AWAY)
    attack = once(24, [(0, rest), (5, gather), (9, shake(1)), (12, shake(-1)), (15, shake(1)), (18, shake(-1)), (21, shake(1)), (24, shake(0))])
    fling = dict(hips=(0, 0, 0, 0, -6, -2), thigh_l=(26, 8, 0), shin_l=(8, 0, 0), thigh_r=(-34, -8, 0), shin_r=(32, 0, 0), chest=(22, 0, -24), head=(-10, 0, 14), jaw=(22, 0, 0), crest=(10, 0, 0), nana=AWAY,
                 arm_l=(30, 50, 0), fore_l=(-20, 10, 0), arm_r=(-86, -14, 0), fore_r=(-14, 0, 0), vine_l=(-34, 0, 0), vine_r=(-34, 0, 0))
    after = over(squat(16), dict(chest=(14, 0, -8), arm_l=(4, 20, 0), arm_r=(-26, -10, 0), fore_r=(-20, 20, 0), jaw=(8, 0, 0), nana=AWAY, vine_l=(16, 0, 0), vine_r=(16, 0, 0)))
    throw = once(15, [(0, shake(0)), (4, fling), (6, over(fling, dict(chest=(4, 0, 0)))), (10, after), (15, rest)])
    knock = over(DAZE, dict(hips=(0, 0, 0, 0, 4, 1), chest=(-18, -6, 12), head=(-16, 8, 10), jaw=(26, 0, 0), crest=(-20, 0, 0), nana=AWAY, arm_l=(-6, 78, 0), fore_l=(0, 26, 0), arm_r=(-6, -78, 0), fore_r=(0, -26, 0),
                            thigh_l=(-26, 8, 0), shin_l=(20, 0, 0), thigh_r=(-8, -10, 0), shin_r=(8, 0, 0), vine_l=(-40, 20, 0), vine_r=(-40, -20, 0)))
    buckle = over(DAZE, squat(20), dict(chest=(12, 5, -6), head=(4, -9, -6), jaw=(10, 0, 0), nana=AWAY, arm_l=(-14, 6, 0), arm_r=(-14, -6, 0), vine_l=(20, 0, 0), vine_r=(20, 0, 0)))
    dazed = over(DAZE, dict(nana=AWAY, jaw=(8, 0, 0)))
    hit = once(12, [(0, dazed), (2, knock), (6, buckle), (9, over(dazed, squat(8), dict(head=(-4, 5, 0)))), (12, dazed)])

    def dizzy(p):
        # Soaked: hanging off both arms, his head going round, his lip loose.
        return over(DAZE, squat(16 + f(2 * p, 6), f(p, 4)), dict(nana=AWAY,
            chest=(12 + f(p, 5, .25), f(p, 9), f(p, 6)), head=(-6 + f(p, 8, .3), f(p, 15, .1), f(p, 14, .2)), jaw=(14 + f(2 * p, 6), f(p, 4), 0), crest=(f(p, 6), f(p, 9, .2), 0),
            arm_l=(-16 + f(p, 9, .2), 6 + f(p, 7), 0), fore_l=(f(p, 10, .3), 0, 0), arm_r=(-16 + f(p, 9, .7), -6 + f(p, 7), 0), fore_r=(f(p, 10, .8), 0, 0), vine_l=(f(p, 10), f(p, 14, .2), 0), vine_r=(f(p, 10, .5), f(p, 14, .7), 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, dict(nana=AWAY, hips=(-8, 0, 0, 2, 3, -13 + up), thigh_l=(-70 + k, 26, 0), shin_l=(12 - k, 0, 0), thigh_r=(-64 + k, -30, 0), shin_r=(8, 0, 0),
        chest=(12 + k, 7, 0), head=(-2 + k, 10, 8), jaw=(16, 0, 0), crest=(8 + k, 6, 0), arm_l=(-22, 26, 0), fore_l=(-14, 10, 0), arm_r=(-22, -26, 0), fore_r=(-14, -10, 0), vine_l=(-10 + k, 0, 0), vine_r=(-10 + k, 0, 0)))
    reel = over(DAZE, dict(nana=AWAY, hips=(0, 0, 0, -3, 3, -2), chest=(-12, -16, 20), head=(-10, -12, 0), jaw=(28, 0, 0), arm_l=(-10, 100, 0), fore_l=(0, 40, 0), arm_r=(-10, -60, 0), fore_r=(0, -50, 0),
                           thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0), vine_l=(-30, 30, 0), vine_r=(-30, -30, 0)))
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
    return shown_only(out, 'nana')


if __name__ == '__main__':
    ends(build, BONES, clips(), 'grumbo_rig')
