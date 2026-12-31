"""Captain Cutlass, the Pirate Ship's villain: all hat, beard and grin over a red coat, a hook on one hand and his namesake in the other
(docs/WORLD_SHIP_2026-12-30.md). He swings the ship's anchor off his hook. The head is a third of him, so his face reads on a phone.
Drawn over his painting (public/sprites/visitors/cutlass_idle.webp). Run: blender -b --python cutlass_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from office_plan import fang  # noqa: E402

SKIN, SKIN_DK, NOSE = '#ffcb9e', '#eba377', '#ff8f6e'
COAT, COAT_DK, COAT_LT = '#e02f36', '#a01d33', '#f4544c'
TRIM, TRIM_DK = '#ffcf45~gold', '#c98a22~gold'
SHIRT, SHIRT_DK = '#fff3d6', '#dcc79a'
HAT, HAT_DK, HAT_LT = '#343a5c', '#20243f', '#4c5480'
BEARD, BEARD_DK, BEARD_LT = '#2b2a40~fur', '#1a1a2c~fur', '#45445f~fur'
LEATHER, LEATHER_DK = '#8a5330~leather', '#5c3320~leather'
TROUSER, TROUSER_DK = '#cdb083', '#7c5a45'
STEEL, STEEL_LT = '#d5deee~wet', '#ffffff~wet'
BAND, SPOT = '#ff3f45', '#fff3dc'
BONE = '#fff8e6'
#: How far the beaten face waits inside the skull, px.
BACK = 26
CX = 128
BONES = {
    'hips': ((CX, 190, 0), (CX, 176, 0), None),
    'chest': ((CX, 176, 0), (CX, 134, 0), 'hips'),
    'head': ((CX, 124, 0), (CX, 70, 6), 'chest'),
    'hat': ((CX, 48, 0), (CX, 14, 0), 'head'),
    'ok': ((CX, 76, 20), (CX, 60, 20), 'head'),
    'daze': ((CX, 76, 0), (CX, 60, 0), 'head'),
    'jaw': ((CX, 98, 6), (CX, 130, 40), 'head'),
    'knot': ((174, 62, -4), (204, 76, -8), 'head'),
    'arm_l': ((88, 140, 0), (60, 162, 10), 'chest'),
    'fore_l': ((60, 162, 10), (42, 128, 26), 'arm_l'),
    'hook': ((40, 122, 28), (34, 84, 32), 'fore_l'),
    'arm_r': ((168, 140, 0), (198, 162, 6), 'chest'),
    'fore_r': ((198, 162, 6), (208, 186, 26), 'arm_r'),
    'hand_r': ((208, 188, 28), (160, 226, 52), 'fore_r'),
    'coat_l': ((100, 180, 0), (84, 222, 0), 'hips'),
    'coat_r': ((156, 180, 0), (172, 222, 0), 'hips'),
    'thigh_l': ((108, 198, 0), (100, 220, 4), 'hips'),
    'shin_l': ((100, 220, 4), (96, 240, 0), 'thigh_l'),
    'thigh_r': ((148, 198, 0), (156, 220, 4), 'hips'),
    'shin_r': ((156, 220, 4), (160, 240, 0), 'thigh_r'),
}


def legs(m):
    m.part('hips')
    m.lathe(CX, [(172, 0), (173, 40), (184, 41), (198, 38), (208, 30), (210, 0)], lambda i, j: TROUSER_DK if j % 2 else TROUSER, 10, 0, 0.82)
    m.lathe(CX, [(174, 41), (175, 44.5), (184, 44.5), (185, 41)], LEATHER, 10, 0, 0.84)
    m.box((CX, 179.5, 39), (22, 17, 6), TRIM, 2)
    m.box((CX, 179.5, 41), (11, 8, 5), LEATHER_DK, 1)
    for s, n in ((-1, 'l'), (1, 'r')):
        hip, knee, foot = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(hip[0], hip[1] - 2, 0, 18), (knee[0], 222, 3, 16)], lambda i, j: TROUSER_DK if j % 2 else TROUSER, 8)
        m.part(f'shin_{n}')
        m.tube([(knee[0], 218, 4, 17), (knee[0], 225, 4, 18)], LEATHER, 7)
        m.tube([(knee[0], 224, 4, 13), (*foot[:2], 2, 12)], LEATHER_DK, 6)
        x, y, z = foot
        m.ball((x + s * 3, y + 3, z + 13), (15, 10, 23), LEATHER_DK, 7, 4)
        m.box((x + s * 3, y - 3, z + 27), (15, 11, 5), TRIM, 1, (-34, 0, 0))
        m.box((x + s * 3, y + 11, z + 12), (28, 5, 44), '#33201c', 0)


def coat(m):
    """The coat's skirts: a half each side, open at the front, trimmed in gold and torn along the hem."""
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'coat_{n}')
        k = 6
        ang = [0.42 + (math.pi - 0.42) * i / (k - 1) for i in range(k)]
        rows = []
        for y, r in ((172, 44), (190, 51), (208, 59), (224, 65)):
            tear = [0, 6, -3, 5, -2, 4]
            pts = [(CX + s * math.sin(a) * r, y + (tear[i] if y == 224 else 0), math.cos(a) * r * 0.8) for i, a in enumerate(ang)]
            inner = [(CX + s * math.sin(a) * (r - 5), y + (tear[i] if y == 224 else 0), math.cos(a) * (r - 5) * 0.8) for i, a in enumerate(ang)]
            rows.append((pts + inner[::-1])[::s])
        out = lambda j: j if s > 0 else 2 * k - 2 - j
        m.rings(rows, lambda i, j: COAT if 0 <= out(j) < k - 1 else COAT_DK)
        m.tube([(CX + s * math.sin(ang[0]) * r, y, math.cos(ang[0]) * r * 0.8, 3) for y, r in ((172, 45), (190, 52), (208, 60), (223, 66))], TRIM, 4)


def body(m):
    m.part('chest')
    front = (13, 0, 12, 1)
    trunk = Face(m.lathe(CX, [(116, 18), (122, 36), (134, 48), (150, 49), (166, 44), (177, 42), (178, 0)], lambda i, j: (SHIRT if j % 2 else SHIRT_DK) if j in front else COAT, 14, 0, 0.84))
    for s in (-1, 1):
        # Wide lapels, gold on their edges, and a row of buttons.
        x = lambda d: CX + s * d
        m.tube([(*trunk.front(x(22), 122, 2), 4), (*trunk.front(x(25), 146, 2), 4), (*trunk.front(x(19), 175, 2), 4)], TRIM, 4)
        for y in (134, 148, 162):
            m.ball(trunk.front(x(35), y, 1), (4.4, 4.4, 3), TRIM, 4, 2)
        m.ball((x(40), 134, 0), (17, 15, 17), COAT, 7, 3)
        for a in (-0.4, 0.8):  # the epaulette's fringe
            m.ball((x(48 + 3 * math.cos(a)), 131, math.sin(a) * 15), (7, 5, 6), TRIM, 5, 2)
    # The strap across.
    m.lie(trunk, [(CX - 20, 126, 5), (CX, 142, 5.4), (CX + 16, 158, 5.4), (CX + 34, 174, 5)], LEATHER, 5, 5, 1.6)
    m.box(trunk.front(CX + 2, 144, 4), (14, 14, 5), TRIM, 2, (0, 0, 42))


def arms(m):
    for n, s in (('l', -1), ('r', 1)):
        a, b, c = (Vector(v) for v in (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]))
        m.part(f'arm_{n}')
        m.tube([(*a, 15), (*a.lerp(b, .5), 16.5), (*b, 14)], COAT, 7)
        m.part(f'fore_{n}')
        d = (c - b).normalized()
        q = b.lerp(c, .55)
        m.tube([(*b, 14), (*b.lerp(c, .3), 14), (*q, 14)], COAT, 7)
        m.tube([(*q, 19), (*(q + d * 11), 20.5)], COAT_DK, 8)  # the great cuff
        m.tube([(*(q - d * 0.6), 20), (*(q + d * 2.6), 20.6)], TRIM, 8)
        m.tube([(*(q + d * 11), 15), (*(q + d * 17), 13)], SHIRT, 7)
    m.part('hook')
    m.lathe(38, [(94, 0), (95, 9), (106, 15), (116, 15.5), (118, 0)], lambda i, j: TRIM if i != 2 else TRIM_DK, 8, 29)
    m.tube(spline([(37, 98, 30, 5.6), (36, 82, 31, 5.6), (24, 70, 32, 5.6), (10, 72, 33, 5.4), (6, 86, 33, 4.6), (14, 94, 33, 1.4)], 3), STEEL, 5)
    m.part('hand_r')
    x, y, z = 210, 196, 30
    m.ball((x, y, z), (13, 13, 11), SKIN, 7, 3)
    for k in range(4):
        m.ball((x - 7 + k * 3.4, y - 7 + k * 5, z + 9), (5.4, 4.6, 5), SKIN if k % 2 else SKIN_DK, 4, 2)
    # The cutlass: a broad curved blade across his knees, a gold basket over the fist.
    grip, tip = Vector((222, 186, 32)), Vector((132, 232, 66))
    d = (tip - grip).normalized()
    up = Vector((d.y, -d.x, 0)).normalized()
    m.tube([(*(grip - d * 8), 6), (*(grip - d * 2), 4.6), (*(grip + d * 26), 4.6)], LEATHER, 5)
    m.ball(tuple(grip - d * 11), (6.4, 6.4, 6.4), TRIM, 5, 2)
    m.tube([(*(grip - d * 9), 3), (*(grip + d * 1 - up * 17), 3.4), (*(grip + d * 20 - up * 17), 3.4), (*(grip + d * 28), 3)], TRIM, 4)
    m.tube([(*(grip + d * 27 - up * 14), 4), (*(grip + d * 27 + up * 13), 4)], TRIM, 4)
    rows = []
    for t, w, c in ((30, 6.5, 0), (52, 8.5, 4), (74, 10.5, 6), (92, 11, 3), (106, 6, -4)):
        o = grip + d * t - up * c
        rows.append([tuple(o + up * w * 0.8), tuple(o + Vector((0, 0, 2.6))), tuple(o - up * w), tuple(o - Vector((0, 0, 2.6)))])
    rows.append([tuple(grip + d * 120 + up * 10)])
    m.rings(rows, lambda i, j: STEEL_LT if j in (0, 3) else STEEL)


def head(m):
    m.part('head')
    m.tube([(CX, 118, -4, 24), (CX, 130, -4, 26)], SKIN_DK, 9)
    skull = m.egg((CX, 82, 0), (52, 43, 42), SKIN, 14, 8)
    m.ball((CX, 74, -14), (52, 40, 38), BEARD, 8, 3)  # his hair, at the back and the sides
    for s in (-1, 1):
        m.ball((CX + s * 49, 84, 4), (8, 11, 8), SKIN, 5, 3)
        m.tube([(CX + s * (53 + math.sin(a) * 6), 98 - math.cos(a) * 6.4, 8, 2.2) for a in (2 * math.pi * j / 8 for j in range(6))], TRIM, 3, 1.0, True)
        m.ball((CX + s * 33, 95, 29), (11, 7, 6), NOSE, 6, 2)
    # The mouth: dark, its upper teeth broad and bright, one of them gold.
    m.ball((CX, 109, 14), (33, 15, 31), MOUTH, 10, 4)
    for k in range(7):
        t = (k - 3) / 3
        a = t * 0.86
        m.box((CX + math.sin(a) * 34, 107.5 - abs(t) ** 2 * 3.4, 13 + math.cos(a) * 32), (10.4, 11, 5), TRIM if k == 5 else '#fffdf2', 0, (0, math.degrees(a) * 0.8, 0))
    # The moustache: two great horns.
    for s in (-1, 1):
        m.tube(spline([(CX + s * 2, 99, 48, 6), (CX + s * 18, 99, 47, 8.4), (CX + s * 38, 100, 37, 7.4), (CX + s * 56, 90, 28, 4.6), (CX + s * 62, 76, 26, 1)], 2), BEARD_LT, 6)
    m.ball((CX, 89, 46), (14, 12, 14), NOSE, 8, 4)
    # The bandana under the hat.
    m.tube([(CX + math.sin(a) * 51, 53, math.cos(a) * 42, 6) for a in (2 * math.pi * j / 12 for j in range(12))], BAND, 4, 1.0, True)
    m.part('ok')
    x = CX - 22
    p = skull.front(x, 75, 0)
    m.ball((p[0], p[1], p[2]), (17.5, 16.5, 8), "#fffdf6", 9, 4)
    m.ball((p[0] + 3.5, p[1] + 1.5, p[2] + 6.6), (7.4, 9, 3), INK, 7, 3)
    m.ball((p[0] + 1, p[1] - 1.8, p[2] + 9.2), (2.8, 2.8, 1.2), WHITE, 5, 2)
    m.tube([(CX - 44, 53, 32, 3.4), (CX - 24, 58, 45, 5), (CX - 7, 69, 49, 3.8)], BEARD, 5)
    x = CX + 23  # the patch and its string
    q = skull.front(x, 76, 0)
    m.ball((q[0], q[1], q[2] - 1), (16.5, 14.5, 7), HAT_DK, 8, 3)
    m.tube([(CX - 34, 60, 34, 1.8), (CX, 64, 46.5, 2), (x, 67, 45, 2.4), (CX + 45, 76, 24, 1.8)], HAT_DK, 4)
    m.tube([(CX + 8, 67, 49, 3.6), (CX + 25, 58, 46, 4.8), (CX + 43, 50, 32, 3.2)], BEARD, 5)
    m.part('daze')
    for s in (-1, 1):
        x = CX + s * 22
        m.spiral_eye(skull, x, 77, 18, BACK)
        pz = skull.front(x, 77, 0)[2] - BACK
        m.tube([(x - s * 14, 58, pz + 7, 4), (x, 60, pz + 6, 4.6), (x + s * 15, 67, pz + 2, 3.6)], BEARD, 5)
    m.part('jaw')
    # The under teeth, the lip and the beard: a black bib of locks, it swings with the jaw.
    for k in range(6):
        t = (k - 2.5) / 2.5
        a = t * 0.72
        m.box((CX + math.sin(a) * 33, 116 - abs(t) * 1.4, 11 + math.cos(a) * 32), (9.6, 8, 5), '#fffdf2', 0, (0, math.degrees(a) * 0.8, 0))
    m.tube([(CX - 40, 104, 14, 10), (CX - 26, 121, 30, 11), (CX, 126, 38, 12), (CX + 26, 121, 30, 11), (CX + 40, 104, 14, 10)], BEARD, 6)
    m.ball((CX, 126, 14), (38, 16, 28), BEARD, 8, 3)
    for k in range(5):
        t = (k - 2) / 2
        long = 34 - abs(t) * 9
        m.tube([(CX + t * 28, 122, 30 - abs(t) * 10, 12), (CX + t * 27, 122 + long * .55, 36 - abs(t) * 10, 9.6), (CX + t * 20 + (3 if k % 2 else -3), 126 + long, 36 - abs(t) * 8, 1.4)], BEARD_LT if k % 2 else BEARD, 5 - k % 2)
    m.part('knot')
    m.ball((178, 60, -2), (8, 7, 8), BAND, 5, 3)
    for dy, c in ((4, '#c4262f'), (18, BAND)):
        m.tube([(178, 60, -3, 5), (192, 62 + dy * .5, -5, 8), (210, 60 + dy, -7, 9)], c, 5, 0.34)


def hat(m):
    m.part('hat')
    # A tricorn seen from the front: the crown, and the brim turned up like a sail, gold along its edge, the skull in the middle of it.
    m.lathe(CX, [(6, 0), (8, 24), (30, 38), (50, 46), (52, 0)], HAT_DK, 8, -8, 0.9)
    edge = [(-74, 40, 6), (-61, 22, 22), (-42, 6, 34), (-22, -5, 40), (0, -9, 42), (22, -5, 40), (42, 6, 34), (61, 22, 22), (74, 40, 6)]
    foot = [(-62, 47, 8), (-55, 49, 22), (-40, 50, 35), (-22, 50, 43), (0, 50, 46), (22, 50, 43), (40, 50, 35), (55, 49, 22), (62, 47, 8)]
    rows = []
    for t in (0, 0.5, 1):
        f = [(CX + a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + 5 * math.sin(math.pi * t)) for a, b in zip(edge, foot)]
        rows.append(f + [(x * 0.985 + CX * 0.015, y, z - 7) for x, y, z in reversed(f)])
    m.rings(rows[::-1], lambda i, j: HAT if j < 4 else (HAT_LT if j < 8 else HAT_DK))
    m.tube([(CX + x, y, z - 2, 3.6) for x, y, z in edge], TRIM, 4)
    for s in (-1, 1):  # the brim's back corners close the shape
        m.tube([(CX + s * 73, 41, 6, 5), (CX + s * 50, 28, -32, 7), (CX, 20, -46, 8)], HAT, 4)
    # The badge: a jolly skull on crossed bones, as big as the brim lets it be.
    for s in (-1, 1):
        a, b = (CX - s * 21, 10, 44), (CX + s * 21, 37, 49)
        m.tube([(*a, 3.4), (*b, 3.4)], BONE, 5)
        for e in (a, b):
            for k in (-1, 1):
                m.ball((e[0] + (k * 2.6), e[1] - s * k * 3, e[2]), (4.4, 4.4, 3.4), BONE, 5, 2)
    m.ball((CX, 18, 49), (15, 13.5, 7), BONE, 9, 4)
    m.box((CX, 30, 51), (15, 9, 7), BONE, 2)
    for s in (-1, 1):
        m.ball((CX + s * 5.6, 19, 54.6), (4.2, 4.8, 2.2), HAT_DK, 5, 2)
        m.box((CX + s * 2.4, 32, 55), (1.8, 5, 1.6), HAT_DK, 0)


def build():
    m = BossModel('cutlass_rig')
    legs(m)
    coat(m)
    body(m)
    arms(m)
    head(m)
    hat(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), jaw=(9, 0, 0), hat=(-7, 9, 0, 1, 0, 1))


def squat(a, side=0.0):
    """Knees bent `a` degrees with the feet where they were; `side`: the weight goes over one foot."""
    down = 44 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 2.4, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 2.4, 0), shin_r=(2 * a, 0, 0))


def skirts(k, lift=0.0):
    """The coat's tails: swung `k` degrees to one side, and thrown out by `lift`."""
    return dict(coat_l=(lift * 0.6, k + lift, 0), coat_r=(lift * 0.6, k - lift, 0), knot=(0, k * 1.3 - lift, -k))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # Sea legs: he rolls with a deck of his own, the hook beckons, the blade taps his boot.
        return over(squat(10 + f(2 * p, 5), f(p, 3.4)), skirts(f(p, 7, -.12), 3), dict(
            chest=(1 + f(2 * p, 3), f(p, -7), f(p, 8, .1)), head=(2 + f(2 * p, 3, .2), f(p, 9, -.05), f(p, -13, .1)), hat=(f(2 * p, 2.5, .1), f(p, 3, .1), 0), jaw=(2 + f(2 * p, 4), 0, 0),
            arm_l=(f(p, 6), 4 + f(p, 8), 0), fore_l=(f(p, 8), -6 + f(2 * p, 9), 0), hook=(0, f(2 * p, 16, -.2), 0),
            arm_r=(f(p, 5), -4 + f(2 * p, 4, .3), 0), fore_r=(f(2 * p, 5), 0, 0), hand_r=(f(2 * p, 6), f(2 * p, 7), 0)))

    def gloat(p):
        # A hornpipe: knees up in turn, blade and hook overhead, the beard shaking with it.
        q, h = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(squat(12 - 8 * q, h * 4), skirts(h * 16, 14 * q), dict(
            hips=(0, 0, 0, 0, 0, 3 * q), chest=(-8 + 6 * q, h * -9, 0), head=(-8 + 10 * q, h * 13, h * 10), jaw=(6 + 16 * q, 0, 0), hat=(-8 * q, 0, 0, 0, 0, 2.6 * q),
            arm_l=(0, 34 + 8 * q, 0), fore_l=(0, -22, 0), hook=(0, 20 * h, 0), arm_r=(-10, -74 - 8 * q, 0), fore_r=(0, -26, 0), hand_r=(0, -86 + 16 * h, 0),
            thigh_l=(-46 * max(0, h), 10, 0), shin_l=(40 * max(0, h), 0, 0), thigh_r=(-46 * max(0, -h), -10, 0), shin_r=(40 * max(0, -h), 0, 0)))
    # The roar of his painting: the cutlass over his head, the whole beard dropped open.
    roar = over(squat(16), skirts(8, 14), dict(hips=(0, 0, 0, 0, 2, -2), chest=(-14, -6, 8), head=(-8, 6, -8), jaw=(30, 0, 0, 0, 0, -1.2), hat=(-10, 0, 0, 0, 0, 2.6),
                                               arm_l=(0, 24, 0), fore_l=(0, -14, 0), hook=(0, -20, 0), arm_r=(-10, -76, 0), fore_r=(0, -28, 0), hand_r=(0, -86, 0), thigh_l=(-14, 14, 0), thigh_r=(0, -14, 0)))
    shake = lambda k: over(roar, dict(head=(0, -4 * k, 5 * k), jaw=(4 * k, 0, 0), fore_l=(0, 9 * k, 0), hand_r=(0, 12 * k, 0), coat_l=(0, 5 * k, 0), coat_r=(0, 5 * k, 0), knot=(0, 14 * k, 0)))
    gather = over(squat(34), skirts(0, 10), dict(chest=(24, 0, 0), head=(-8, 0, 0), jaw=(2, 0, 0), arm_l=(30, -6, 0), fore_l=(-20, -40, 0), arm_r=(30, -4, 0), fore_r=(-20, 0, 0)))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    # The anchor goes off the hook: once back over the shoulder, then the whole man after it.
    wind = over(squat(24, -3), skirts(-14, 8), dict(
        hips=(0, 0, 14), chest=(-12, -8, 34), head=(6, 4, -34), jaw=(16, 0, 0), arm_l=(40, 90, 0), fore_l=(0, 30, 0), hook=(0, 40, 0), arm_r=(-20, -40, 0), fore_r=(0, -30, 0), hand_r=(0, -40, 0)))
    fling = over(squat(30, 4), skirts(18, 16), dict(
        hips=(0, 0, -18, 0, -7, 0), chest=(28, 8, -38), head=(-16, -4, 34), jaw=(28, 0, 0), hat=(-10, 0, 0, 0, 0, 1.6), arm_l=(-84, 30, -20), fore_l=(-20, 0, 0), hook=(-20, 0, 0), arm_r=(30, -36, 0), fore_r=(0, -20, 0), hand_r=(0, -30, 0)))
    after = over(squat(18), skirts(-8), dict(chest=(12, 0, -12), head=(-4, 0, 10), arm_l=(-22, 10, -8), arm_r=(8, -10, 0), jaw=(8, 0, 0)))
    throw = once(15, [(0, shake(0)), (3, wind), (5, fling), (7, over(fling, dict(chest=(4, 0, -8), arm_l=(6, -14, -8)))), (11, after), (15, {})])
    knock = over(DAZE, skirts(-18, 22), dict(
        hips=(0, 0, 0, 0, 4, 1), chest=(-22, -8, 14), head=(-16, 10, 12), jaw=(26, 0, 0), hat=(-16, 14, 0, 2, 0, 9), arm_l=(10, 60, 0), fore_l=(0, -40, 0), arm_r=(10, -70, 0), fore_r=(0, -40, 0), hand_r=(0, -40, 0),
        thigh_l=(-28, 10, 0), shin_l=(20, 0, 0), thigh_r=(-8, -12, 0), shin_r=(8, 0, 0)))
    limp = dict(arm_l=(-8, -14, 0), fore_l=(0, -130, 0), hook=(10, 0, 0), arm_r=(-10, 12, 0), fore_r=(0, 6, 0), hand_r=(0, 26, 0))
    buckle = over(DAZE, squat(32), skirts(6), dict(chest=(18, 6, -8), head=(4, -10, -6), arm_l=(16, 0, 0), fore_l=(0, -60, 0), arm_r=(16, 0, 0)))
    hit = once(12, [(0, DAZE), (2, knock), (6, buckle), (9, over(DAZE, squat(10), dict(head=(-4, 5, 0)))), (12, DAZE)])

    def dizzy(p):
        # Soaked: shoulders down, arms hanging, his head going round and the hat a beat behind it.
        return over(DAZE, limp, squat(20 + f(2 * p, 8), f(p, 5)), skirts(f(p, 6, -.1)), dict(
            chest=(14 + f(p, 5, .25), f(p, 10), f(p, 6)), head=(-10 + f(p, 8, .3), f(p, 17, .1), f(p, 14, .2)), hat=(0, f(p, 9, -.1), 0),
            arm_l=(-10 + f(p, 12, .2), f(p, 6), 0), arm_r=(-10 + f(p, 12, .7), f(p, 6), 0), jaw=(8 + f(2 * p, 5), 0, 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, skirts(0, 14), dict(
        hips=(-8, 0, 0, 0, 3, -13 + up), thigh_l=(-74 + k, 26, 0), shin_l=(6 - k, 0, 0), thigh_r=(-70 + k, -26, 0), shin_r=(4, 0, 0),
        chest=(16 + k, 6, 0), head=(-6 + k, 10, 8), jaw=(12, 0, 0), hat=(16, 10, 0, 3, -3, 1), arm_l=(-20, -6, 0), fore_l=(-10, -112, 0), arm_r=(-20, -4, 0), fore_r=(-10, 0, 0), hand_r=(0, 20, 0)))
    reel = over(DAZE, skirts(20, 18), dict(hips=(0, 0, 0, -3, 3, -2), chest=(-14, -16, 22), head=(-10, -12, 0), jaw=(20, 0, 0), hat=(-10, 16, 0, 3, 0, 8), arm_l=(0, 50, 0), fore_l=(0, -40, 0), arm_r=(0, -86, 0), fore_r=(0, -40, 0),
                                           thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0)))
    defeat = once(34, [(0, DAZE), (3, knock), (9, reel), (16, sat(12, 1)), (19, sat(-12, 4)), (23, sat(6)), (28, sat(-2)), (34, sat())])
    return {'idle': cycle(56, 4, idle), 'attack': attack, 'throw': throw, 'hit': hit, 'dizzy': cycle(40, 4, dizzy), 'defeat': defeat, 'gloat': cycle(24, 2, gloat)}


if __name__ == '__main__':
    ends(build, BONES, clips(), 'cutlass_rig')
