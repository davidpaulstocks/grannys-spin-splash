"""Sting Sultan, the Desert's villain: a great orange scorpion with a small crown, two pincers like doors and a sting that arches over his head (docs/WORLD_DESERT_2026-12-30.md).
Drawn after his painting (public/sprites/visitors/sultan_idle.webp), but reared up to face the eye: his face is the biggest thing on him, so it reads on a phone.
Run: blender -b --python sultan_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from desert_plan import CORAL, SUN, SUN_D, SUN_L, TAU, TURQ, TURQ_L, fang, ring_at  # noqa: E402

SHELL, SHELL_D, SHELL_L, UNDER, UNDER_D, FACE = '#dc6a34~wet', '#a03f2c~wet', '#ff9a52~wet', '#ffd08a', '#e39a58', '#f07c3e~wet'
JAW, TIP = '#fff1cf', '#5a2338~wet'
#: How far the beaten face waits inside the skull, px.
BACK = 27
SK = (128, 112, 26)
SR = (54, 42, 40)
BONES = {
    'hips': ((128, 206, 0), (128, 190, 0), None),
    'chest': ((128, 192, 0), (128, 150, 6), 'hips'),
    'head': ((128, 146, 14), (128, 90, 24), 'chest'),
    'crown': ((128, 76, 14), (128, 50, 10), 'head'),
    'ok': ((128, 108, 40), (128, 96, 40), 'head'),
    'brow_l': ((112, 92, 62), (84, 80, 58), 'head'),
    'brow_r': ((144, 92, 62), (172, 80, 58), 'head'),
    'daze': ((128, 108, 20), (128, 96, 20), 'head'),
    'jaw': ((128, 134, 30), (128, 158, 60), 'head'),
    'tail_a': ((128, 190, -34), (150, 140, -60), 'hips'),
    'tail_b': ((160, 124, -62), (176, 70, -52), 'tail_a'),
    'tail_c': ((178, 62, -50), (150, 22, -20), 'tail_b'),
    'sting': ((146, 24, -14), (122, 48, 30), 'tail_c'),
    'arm_l': ((86, 166, 16), (52, 180, 30), 'chest'),
    'claw_l': ((52, 180, 30), (32, 130, 40), 'arm_l'),
    'nip_l': ((46, 134, 42), (58, 96, 46), 'claw_l'),
    'arm_r': ((170, 166, 16), (204, 180, 30), 'chest'),
    'claw_r': ((204, 180, 30), (224, 130, 40), 'arm_r'),
    'nip_r': ((210, 134, 42), (198, 96, 46), 'claw_r'),
    'legs_l': ((92, 204, 6), (50, 236, 16), 'hips'),
    'legs_r': ((164, 204, 6), (206, 236, 16), 'hips'),
    'back_l': ((96, 202, -20), (48, 236, -30), 'hips'),
    'back_r': ((160, 202, -20), (208, 236, -30), 'hips'),
}


def segment(m, a, b, r0, r1, colour, dark=SHELL_D, segs=7):
    """One bead of his tail: a barrel from `a` to `b` with a dark seam at its foot."""
    a, b = Vector(a), Vector(b)
    d = b - a
    m.tube([(*(a - d * 0.06), r0 * 0.74), (*(a + d * 0.12), r0), (*(a + d * 0.62), (r0 + r1) / 2 * 1.06), (*(b - d * 0.02), r1 * 0.8)], lambda i, j: dark if i == 0 else colour, segs)


def body(m):
    m.part('hips')
    # The hind half, low behind him: three plates.
    for k, (y, z, r) in enumerate(((200, -8, 44), (196, -30, 40), (194, -48, 30))):
        m.ball((128, y, z), (r, r * 0.66, 24), SHELL if k % 2 == 0 else SHELL_D, 9, 4)
    m.part('chest')
    m.ball((128, 172, -2), (48, 38, 32), SHELL_D, 9, 4)
    # Belly plates, pale, one under another.
    for k, (y, w) in enumerate(((160, 38), (174, 40), (188, 38), (201, 31))):
        m.ball((128, y, 17 - k * 0.5), (w, 10.5, 17), UNDER if k % 2 == 0 else UNDER_D, 9, 3)
    # His own collar, the gang's, the biggest of them.
    for k, (r, y, c, t) in enumerate(((34, 150, SUN, 6), (42, 156, TURQ, 7), (50, 164, CORAL, 6))):
        pts = [(128 + math.sin(a) * r, y + math.cos(a) * 13, 20 + math.cos(a) * 26, t) for a in (-1.5 + 3 * i / 6 for i in range(7))]
        m.tube(pts, c, 4, 0.8)
    for j in range(5):
        a = (j - 2) * 0.46
        m.ball((128 + math.sin(a) * 54, 174 + math.cos(a) * 13, 24 + math.cos(a) * 26), (5, 7, 4.4), SUN if j % 2 == 0 else TURQ_L, 6, 3)


def legs(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'legs_{n}')
        m.tube([(X(34), 204, 8, 10), (X(62), 186, 18, 9), (X(80), 206, 22, 8)], SHELL, 6)
        m.tube([(X(79), 202, 22, 7), (X(88), 224, 24, 6), (X(94), 242, 26, 2.4)], SHELL_D, 5)
        m.part(f'back_{n}')
        for z, w in ((-14, 0), (-36, -8)):
            m.tube([(X(32), 202, z, 9), (X(70 + w), 178, z - 4, 8), (X(94 + w), 204, z - 6, 7)], SHELL, 5)
            m.tube([(X(93 + w), 200, z - 6, 6), (X(104 + w), 222, z - 6, 5), (X(110 + w), 240, z - 4, 2)], SHELL_D, 4)


def tail(m):
    # Up one side of him and over: it stands clear of his head, and the sting hangs over his crown.
    line = [(128, 196, -46), (150, 176, -66), (166, 146, -72), (176, 112, -68), (178, 78, -58), (166, 46, -44), (142, 26, -24)]
    sizes = (24, 23, 21.5, 20, 18.5, 17, 15)
    for i, part in enumerate(('tail_a', 'tail_a', 'tail_a', 'tail_b', 'tail_b', 'tail_c')):
        m.part(part)
        segment(m, line[i], line[i + 1], sizes[i], sizes[i + 1], SHELL_L if i % 2 else SHELL)
    m.part('sting')
    m.ball((128, 27, -6), (19, 17, 20), SHELL_L, 10, 6)
    m.tube([(124, 30, 4, 13), (112, 42, 18, 9), (108, 58, 26, 5.4), (112, 72, 30, 1)], lambda i, j: TIP if i else CORAL, 8)
    m.ball((134, 18, 6), (5, 3.4, 3), JAW, 5, 3)


def arms(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        m.tube([(X(42), 164, 14, 12), (X(58), 178, 24, 12.5), (X(74), 182, 30, 11)], SHELL_D, 8)
        m.part(f'claw_{n}')
        m.ball((X(77), 180, 31), (13, 13, 13), SHELL_L, 8, 5)
        # A pincer as big as his face: a fat palm, a fixed blade outside, a hinged one inside.
        m.ball((X(92), 148, 38), (27, 32, 19), SHELL, 9, 5)
        m.ball((X(97), 142, 48), (15, 18, 12), SHELL_L, 7, 3)
        m.tube([(X(104), 136, 38, 17), (X(114), 104, 42, 13.5), (X(108), 76, 46, 8), (X(92), 60, 48, 1.4)], lambda i, j: TIP if i > 2 else (SHELL_L if i % 2 else SHELL), 6, 0.86)
        for k in range(3):
            m.ball((X(101 - k * 0.5), 114 - k * 13, 46), (5.4, 5.4, 5), JAW, 5, 3)
        for k, (dx, dy) in enumerate(((84, 160), (102, 164), (94, 174))):
            m.ball((X(dx), dy, 53 - k * 3), (3.6, 3.6, 2.4), SHELL_D, 5, 2)
        m.part(f'nip_{n}')
        m.tube([(X(80), 138, 40, 13), (X(72), 110, 45, 10.5), (X(76), 86, 48, 6), (X(86), 70, 49, 1.4)], lambda i, j: TIP if i > 2 else (SHELL if i % 2 else SHELL_D), 6, 0.86)


def head(m):
    m.part('head')
    skull = m.egg(SK, SR, FACE, 14, 8)
    # Cheeks, a ridge back over the skull, freckles.
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(42), 126, 30), (16, 17, 20), SHELL_L, 8, 4)
        m.ball((X(50), 100, 8), (10, 14, 14), SHELL_D, 7, 4)
        for x, y in ((46, 122), (40, 132), (52, 130)):
            m.ball((X(x), y, 50 - (x - 40) * 0.55), (2.6, 2.6, 2), SHELL_D, 5, 2)
        # Sockets.
        m.ball(skull.front(X(23), 105, -6), (25, 23, 9), SHELL_D, 10, 3)
    for k in range(3):
        m.ball((128, 74 + k * 1.5, 16 - k * 17), (20 - k * 2, 8, 12), SHELL_D if k % 2 else SHELL_L, 8, 4)
    # The roar: a wide dark mouth under two big fangs.
    top = lambda x: 125 + 5 * abs((x - 128) / 34) ** 2
    low = lambda x: 146 - 11 * abs((x - 128) / 34) ** 3
    xs = [128 + (i - 5) / 5 * 34 for i in range(11)]
    m.decal(skull, [(x, top(x) - 3, max(top(x), low(x)) + 2) for x in xs], SHELL_D, 1.0, 2)
    m.decal(skull, [(x, top(x), max(top(x), low(x))) for x in xs], MOUTH, 2.0, 2)
    for i, (dx, h) in enumerate(((-24, 11), (-14, 20), (-4.6, 10), (4.6, 10), (14, 20), (24, 11))):
        x = 128 + dx
        p = skull.front(x, top(x), 3.2)
        fang(m, p[0], p[1] - 2, p[2], 10 if h > 15 else 8.4, h, JAW)
    m.part('jaw')
    # The chin, with its own two teeth, and the mouth-claws either side of it.
    m.ball((128, 146, 42), (30, 9, 20), FACE, 10, 5)
    m.ball((128, 140, 52), (17, 5, 10), '#f2637e', 7, 3)
    for s in (-1, 1):
        fang(m, 128 + s * 17, 142, 60, 8, -11, JAW)
        m.tube([(128 + s * 35, 138, 50, 8), (128 + s * 36, 154, 62, 7), (128 + s * 22, 166, 70, 5), (128 + s * 11, 164, 72, 1.4)], lambda i, j: TIP if i > 2 else SHELL_L, 5)
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        p = skull.front(X(23), 105, -1)
        m.ball(p, (20.5, 18.5, 9), '#fff7c2', 12, 5)
        m.ball((p[0] - s * 3.4, p[1] + 2.4, p[2] + 6.6), (10.4, 11.6, 3.4), '#e02f3c', 10, 3)
        m.ball((p[0] - s * 3.6, p[1] + 2.6, p[2] + 9), (4.8, 8, 2), INK, 8, 3)
        m.ball((p[0] - s * 3.6 - 3.4, p[1] - 2.6, p[2] + 9.6), 2.6, WHITE, 5, 3)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'brow_{n}')
        m.tube([(*skull.front(X(3), 100, 8), 4.4), (*skull.front(X(16), 91, 11), 8), (*skull.front(X(34), 82, 11), 7), (*skull.front(X(46), 78, 8), 2)], TIP, 6)
    m.part('daze')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.spiral_eye(skull, X(23), 105, 18.5, BACK)
        m.tube([(*skull.front(X(6), 80, 4 - BACK), 3), (*skull.front(X(24), 82, 5 - BACK), 5), (*skull.front(X(43), 92, 3 - BACK), 2.4)], TIP, 5)
    m.part('crown')
    # A small crown set back on the top of his skull: it never comes down over his eyes.
    n = 10
    at = lambda r, y: [(128 + math.sin(TAU * j / n) * r, y - (13 if y < 60 and j % 2 == 0 else 0), 8 + math.cos(TAU * j / n) * r * 0.9) for j in range(n)]
    m.rings([[(128, 72, 8)], at(21, 76), at(23, 72), at(25, 56), at(22, 56), at(20, 68), [(128, 68, 8)]], lambda i, j: (SUN_D, SUN_D, SUN, SUN_L, SUN_D, SUN_D)[i])
    for j in range(0, n, 2):
        a = TAU * j / n
        m.ball((128 + math.sin(a) * 25.4, 42, 8 + math.cos(a) * 23), 3.6, CORAL if j % 4 == 0 else TURQ_L, 6, 3)
    m.ball((128, 65, 32), (5, 5, 3), CORAL, 7, 3)


#: He sits a little high in his box, his face on the weak spot.
def build():
    m = BossModel('sultan_rig')
    body(m)
    legs(m)
    tail(m)
    arms(m)
    head(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), brow_l=(0, 0, 0, 0, OUT, 0), brow_r=(0, 0, 0, 0, OUT, 0))


def snap(k):
    """The pincers closed by `k` degrees (negative: open)."""
    return dict(nip_l=(0, -k, 0), nip_r=(0, k, 0))


def scuttle(p, k):
    f = lambda off: math.sin((p + off) * 4 * math.pi) * k
    return dict(legs_l=(f(0), f(.25), 0), legs_r=(f(.25), f(0), 0), back_l=(f(.25), f(0), 0), back_r=(f(0), f(.25), 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # He weighs you up: the head going side to side over the collar, the pincers clicking in turn, the tail swaying over him.
        clack = lambda off: max(0.0, math.sin((p * 2 + off) * 2 * math.pi)) ** 3 * 26
        return over(scuttle(p, 3), dict(
            hips=(0, 0, 0, f(p, 2.4), 0, -abs(f(p, 1.6))), chest=(f(2 * p, 2.4), f(p, 3), f(p, 6)), head=(f(2 * p, 3, .1), f(p, 7, -.08), f(p, -10, .05)), crown=(0, f(p, -5, .1), 0), jaw=(f(2 * p, 6, .2), 0, 0),
            brow_l=(0, f(2 * p, 5), 0), brow_r=(0, f(2 * p, 5, .3), 0), tail_a=(0, f(p, 5, .2), 0), tail_b=(f(p, 4), f(p, 7, .1), 0), tail_c=(f(2 * p, 6), f(p, 8), 0), sting=(f(2 * p, 10, .1), 0, 0),
            arm_l=(f(p, 5), 4 + f(p, 6), 0), claw_l=(f(p, 6, .1), -16 + f(p, 7, .2), 0), arm_r=(f(p, 5, .5), -4 + f(p, 6), 0), claw_r=(f(p, 6, .6), 16 + f(p, 7, .7), 0),
            nip_l=(0, -clack(0), 0), nip_r=(0, clack(.5), 0)))

    def gloat(p):
        # Reared back, laughing, clapping his pincers over his head.
        q, h = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(scuttle(p, 5), dict(
            hips=(0, 0, 0, 0, 0, 4 * q), chest=(-12 + 8 * q, f(p, 6), 0), head=(-8 + 12 * q, f(p, -10), 0), crown=(0, 0, 0, 0, 0, 5 * q), jaw=(26 * q, 0, 0), brow_l=(0, 12 * q, 0), brow_r=(0, -12 * q, 0),
            tail_a=(0, -8 * h, 0), tail_b=(0, 10 * h, 0), tail_c=(10 * q, 14 * h, 0), sting=(20 * q, 0, 0),
            arm_l=(0, 26 + 12 * q, 0), claw_l=(0, -58 + 20 * q, 0), arm_r=(0, -26 - 12 * q, 0), claw_r=(0, 58 - 20 * q, 0)), snap(-14 + 34 * q))
    # Up on his hind legs, pincers wide, the sting drawn back to flick: the roar.
    rear = over(snap(-22), dict(
        hips=(0, 0, 0, 0, 2, 4), chest=(-16, 0, 0), head=(-2, 0, 0), crown=(-6, 0, 0, 0, 0, 1.5), jaw=(30, 0, 0, 0, 0, -3), brow_l=(0, -9, 0), brow_r=(0, 9, 0),
        arm_l=(-6, 34, 0), claw_l=(0, -62, 0), arm_r=(-6, -34, 0), claw_r=(0, 62, 0), tail_a=(-12, 6, 0), tail_b=(-20, 8, 0), tail_c=(-30, 10, 0), sting=(-34, 0, 0),
        legs_l=(-18, 8, 0), legs_r=(-18, -8, 0), back_l=(8, -4, 0), back_r=(8, 4, 0)))
    shake = lambda k: over(rear, dict(head=(0, 5 * k, 4 * k), jaw=(4 * abs(k), 0, 0), claw_l=(0, 7 * k, 0), claw_r=(0, 7 * k, 0), sting=(6 * k, 6 * k, 0), tail_c=(0, 5 * k, 0)))
    gather = over(snap(18), dict(hips=(0, 0, 0, 0, 0, -5), chest=(12, 0, 0), head=(6, 0, 0), arm_l=(-14, -10, 0), arm_r=(-14, 10, 0), tail_a=(6, 0, 0), tail_b=(10, 0, 0), tail_c=(14, 0, 0), legs_l=(0, -10, 0), legs_r=(0, 10, 0), back_l=(0, -8, 0), back_r=(0, 8, 0)))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (19, shake(-1)), (22, shake(.6)), (24, rear)])
    # The tail cracks over him like a whip and the goo flies off the sting.
    whip = over(snap(24), dict(
        hips=(0, 0, 0, 0, -8, -4), chest=(22, 0, 0), head=(-10, 0, 0), jaw=(14, 0, 0), crown=(8, 0, 0), arm_l=(-30, -6, 0), claw_l=(20, -20, 0), arm_r=(-30, 6, 0), claw_r=(20, 20, 0),
        tail_a=(18, -4, 0), tail_b=(30, -8, 0), tail_c=(36, -10, 0), sting=(60, 0, 0), legs_l=(26, 0, 0), legs_r=(26, 0, 0), back_l=(-10, 0, 0), back_r=(-10, 0, 0)))
    after = dict(hips=(0, 0, 0, 0, -2, -3), chest=(8, 0, 0), head=(-2, 0, 0), tail_a=(6, 0, 0), tail_b=(8, 0, 0), tail_c=(-10, 0, 0), sting=(-14, 0, 0))
    throw = once(15, [(0, rear), (4, whip), (6, over(whip, dict(chest=(4, 0, 0), sting=(10, 0, 0)))), (10, after), (15, {})])
    knock = over(DAZE, snap(-26), dict(
        hips=(0, 0, 0, 0, 6, 2), chest=(-20, 6, 10), head=(-12, -12, -10), crown=(-20, -26, 0, -4, 0, 15), jaw=(34, 0, 0), arm_l=(10, 30, 0), claw_l=(0, -84, 0), arm_r=(10, -20, 0), claw_r=(0, 60, 0),
        tail_a=(-10, 14, 0), tail_b=(-14, 22, 0), tail_c=(-10, 30, 0), sting=(-20, 0, 0), legs_l=(-24, 14, 0), legs_r=(-16, -14, 0), back_l=(0, 10, 0), back_r=(0, -10, 0)))
    buckle = over(DAZE, snap(14), dict(
        hips=(0, 0, 0, 0, 0, -6), chest=(12, -4, -4), head=(4, 10, 6), crown=(4, 14, 0, 0, 0, 1), jaw=(10, 0, 0), arm_l=(6, -16, 0), arm_r=(6, 16, 0), tail_b=(10, -10, 0), tail_c=(20, -10, 0), sting=(20, 0, 0), legs_l=(0, -12, 0), legs_r=(0, 12, 0)))
    hit = once(12, [(0, DAZE), (2, knock), (6, buckle), (9, over(DAZE, dict(head=(-4, -5, 0)))), (12, DAZE)])
    # Wringing wet: the pincers hang, the tail droops round, the crown is over one eye-stalk.
    limp = over(DAZE, snap(-10), dict(hips=(0, 0, 0, 0, 0, -6), chest=(8, 0, 0), head=(2, 0, 0), jaw=(16, 0, 0), crown=(0, 16, 0, 3, 0, -1), arm_l=(4, -34, 0), claw_l=(0, -44, 0), arm_r=(4, 34, 0), claw_r=(0, 44, 0),
                                      tail_a=(0, 12, 0), tail_b=(0, 18, 0), tail_c=(20, 14, 0), sting=(24, 0, 0), legs_l=(0, -14, 0), legs_r=(0, 14, 0), back_l=(0, -10, 0), back_r=(0, 10, 0)))

    def dizzy(p):
        return over(limp, dict(
            hips=(0, 0, 0, f(p, 3), 0, 0), chest=(f(p, 5, .25), f(p, 9), f(p, 6)), head=(f(p, 7, .3), f(p, 14, .1), f(p, 12, .2)), crown=(0, f(p, 8, -.1), 0), jaw=(f(2 * p, 6), 0, 0),
            arm_l=(f(p, 8, .2), f(p, 6), 0), claw_l=(f(p, 9, .4), f(p, 8, .3), 0), arm_r=(f(p, 8, .7), f(p, 6), 0), claw_r=(f(p, 9, .9), f(p, 8, .8), 0),
            tail_a=(0, f(p, 8, .1), 0), tail_b=(0, f(p, 12), 0), tail_c=(f(2 * p, 8), f(p, 14, -.1), 0), sting=(f(2 * p, 14), 0, 0)))
    # Flat out, as he is painted: legs every way, chin on the sand, the sting flopped beside him.
    flat = lambda k=0.0, up=0.0: over(DAZE, snap(-16), dict(
        hips=(0, 0, 0, 0, 0, -15 + up), chest=(26 + k, 0, 0, 0, 0, -3), head=(-14 + k, 8, 6), jaw=(20 - k, 0, 0), crown=(14 + k, 24, 0, 4, -2, -1), arm_l=(-8, -30, 0), claw_l=(-20 + k, -56, 0), arm_r=(-8, 30, 0), claw_r=(-20 + k, 56, 0),
        tail_a=(-20, 34, 0), tail_b=(-6, 40, 0), tail_c=(0, 40, 0), sting=(-20, 20, 0), legs_l=(-10, 30, 0), legs_r=(-10, -30, 0), back_l=(0, 24, 0), back_r=(0, -24, 0)))
    reel = over(DAZE, snap(-20), dict(hips=(0, 0, 0, -3, 4, -1), chest=(-12, -14, 18), head=(-10, -14, 0), crown=(-10, -16, 0, 0, 0, 8), jaw=(30, 0, 0), arm_l=(0, 30, 0), arm_r=(0, -34, 0), claw_l=(0, -66, 0), claw_r=(0, 84, 0),
                                      tail_a=(0, -12, 0), tail_b=(0, -20, 0), tail_c=(-10, -20, 0), legs_l=(-20, 0, 0), legs_r=(10, 0, 0)))
    defeat = once(34, [(0, DAZE), (3, knock), (9, reel), (16, flat(10, 1)), (19, flat(-12, 5)), (23, flat(5)), (28, flat(-2)), (34, flat())])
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
    ends(build, BONES, clips(), 'sultan_rig')
