"""Sir Clank-a-lot, the Castle's villain: a great deal of loose armour with somebody furious in it (docs/WORLD_CASTLE_2026-12-30.md). He punches off his
own gauntlet. His steel is paler than his painting's and his helmet twice the size, both eyes wide of the aim's ring, so his face reads on a phone; the
helmet's lid never quite fits, and claps. Drawn over his painting (public/sprites/visitors/clank_idle.webp). Run: blender -b --python clank_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from office_plan import fang  # noqa: E402
from a_stadium import spike  # noqa: E402

STEEL, STEEL_DK, STEEL_LT = '#a3b4da~wet', '#62729f~wet', '#d8e2f5~wet'
IRON, DARK, RUST = '#474c70~wet', '#2a1838', '#c9743f'
GOLD_, GOLD_DK, HORN, HORN_DK = '#ffce4f~gold', '#cf8f2c~gold', '#fff0d0', '#dcbf8c'
CRIM, CRIM_DK, BELT, WOOD = '#d0344c', '#8f1f3c', '#7a4a30~leather', '#a86b3a~wood'
EYE, EYE_HOT = '#ffe65c', '#ff4a2e'
#: How far the beaten face waits inside the skull, px.
BACK = 26
CX = 128
BONES = {
    'hips': ((CX, 184, 0), (CX, 170, 0), None),
    'chest': ((CX, 168, 0), (CX, 118, 0), 'hips'),
    'cloth': ((CX, 180, 34), (CX, 220, 38), 'hips'),
    'head': ((CX, 104, 0), (CX, 50, 6), 'chest'),
    'lid': ((CX, 38, -40), (CX, 8, -10), 'head'),
    'ok': ((CX, 56, 20), (CX, 40, 20), 'head'),
    'daze': ((CX, 56, 0), (CX, 40, 0), 'head'),
    'jaw': ((CX, 78, -20), (CX, 98, 40), 'head'),
    'arm_l': ((80, 122, 0), (52, 144, 10), 'chest'),
    'fore_l': ((52, 144, 10), (36, 116, 26), 'arm_l'),
    'hand_l': ((36, 114, 26), (32, 96, 28), 'fore_l'),
    'arm_r': ((176, 122, 0), (204, 146, 6), 'chest'),
    'fore_r': ((204, 146, 6), (212, 174, 20), 'arm_r'),
    'hand_r': ((212, 174, 20), (213, 200, 26), 'fore_r'),
    'thigh_l': ((106, 190, 0), (100, 212, 4), 'hips'),
    'shin_l': ((100, 212, 4), (96, 236, 0), 'thigh_l'),
    'thigh_r': ((150, 190, 0), (156, 212, 4), 'hips'),
    'shin_r': ((156, 212, 4), (160, 236, 0), 'thigh_r'),
}


def legs(m):
    m.part('hips')
    m.lathe(CX, [(160, 0), (161, 40), (174, 41), (175, 37), (196, 46), (202, 44), (203, 0)], lambda i, j: BELT if i == 1 else (STEEL_DK if j % 2 else STEEL), 16, 0, 0.84)
    m.box((CX, 168, 36), (24, 18, 8), GOLD_, 3)
    m.box((CX, 168, 40), (11, 8, 5), BELT, 0)
    for s, n in ((-1, 'l'), (1, 'r')):
        hip, knee, foot = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(hip[0], hip[1] - 2, 0, 18), (knee[0], 208, 3, 17)], STEEL_DK, 8)
        m.ball((knee[0], 211, 12), (15, 12, 12), STEEL_LT, 7, 4)
        spike(m, (knee[0], 211, 20), (knee[0] + s * 2, 209, 36), 6, GOLD_, 6)
        m.part(f'shin_{n}')
        m.lathe(knee[0] + (foot[0] - knee[0]) / 2, [(212, 0), (213, 14), (226, 16), (240, 21), (243, 20), (244, 0)], lambda i, j: STEEL_LT if i == 2 else STEEL, 9, 3)
        x = foot[0]
        m.ball((x + s * 2, 238, 12), (17, 10, 20), STEEL, 7, 4)
        for k in range(2):
            m.tube([(x + s * 2 - 15 + k * 2, 239, 20 + k * 9, 4), (x + s * 2, 230 + k * 2, 22 + k * 10, 5), (x + s * 2 + 15 - k * 2, 239, 20 + k * 9, 4)], STEEL_DK if k else STEEL_LT, 5)
        spike(m, (x + s * 3, 239, 28), (x + s * 6, 235, 50), 9, STEEL_LT, 5)
    m.part('cloth')  # a rag of the crimson he has the whole Round Table in
    rows = []
    for k in range(5):
        t = k / 4
        w, y, z = 17 + 5 * t, 176 + 50 * t, 35 + 8 * t
        fold = lambda a: 3.2 * math.sin(a * 5)
        rows.append([(CX + a * w, y + (0 if t < 1 else (0, 9, -5, 11)[int((a + 1) * 1.5 + .1)]), z + fold(a) + 2) for a in (-1, -.33, .33, 1)] +
                    [(CX + a * w, y + (0 if t < 1 else (0, 9, -5, 11)[int((a + 1) * 1.5 + .1)]), z + fold(a) - 3) for a in (1, .33, -.33, -1)])
    m.rings(rows, lambda i, j: GOLD_DK if i == 3 and j < 3 else (CRIM if j < 3 else CRIM_DK))


def body(m):
    m.part('chest')
    trunk = Face(m.lathe(CX, [(100, 18), (106, 40), (116, 50), (138, 53), (154, 46), (166, 39), (170, 0)], lambda i, j: STEEL_LT if j in (0, 1, 16, 17) and i < 4 else STEEL, 18, 0, 0.84))
    m.tube([(*trunk.front(CX, y, 1), 4.6) for y in (112, 126, 142, 158)], STEEL_LT, 5)
    for s in (-1, 1):  # a seam and its rivets, some rust under it
        m.lie(trunk, [(CX + s * 8, 116), (CX + s * 24, 130), (CX + s * 30, 152)], STEEL_DK, 1.8)
        for x, y in ((14, 118), (27, 130), (32, 145)):
            m.ball(trunk.front(CX + s * (x + 5), y, 0.6), (2.8, 2.8, 2), GOLD_, 4, 2)
    m.decal(trunk, [(CX - 36, 149, 153), (CX - 28, 144, 159), (CX - 20, 148, 156), (CX - 14, 151, 154)], RUST, 0.7, 1)
    m.decal(trunk, [(CX + 14, 126, 128), (CX + 20, 122, 131), (CX + 25, 124, 128)], RUST, 0.7, 1)
    m.tube([(CX + math.sin(a) * 36, 106, math.cos(a) * 30, 8) for a in (2 * math.pi * j / 12 for j in range(12))], STEEL_DK, 5, 1.0, True)


def gauntlet(m, p, up, s, k=1.0):
    """An iron fist, four plated knuckles. `up` -1 when the hand points up."""
    x, y, z = p
    m.ball(p, (15 * k, 15 * k, 13 * k), STEEL, 8, 5)
    for i in range(4):
        m.ball((x + (-10.5 + i * 7) * k, y + up * 7 * k, z + 10 * k), (4.8 * k, 8.4 * k, 6.4 * k), STEEL_LT if i % 2 else STEEL, 5, 3)
    m.tube([(x - s * 12 * k, y - up * 3 * k, z + 6 * k, 5.4 * k), (x + s * 2 * k, y - up * 3 * k, z + 15 * k, 5 * k)], STEEL_DK, 5)


def arms(m):
    for n, s in (('l', -1), ('r', 1)):
        a, b, c = (Vector(v) for v in (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]))
        m.part(f'arm_{n}')
        m.tube([(*a, 14), (*b, 12)], IRON, 7)
        m.ball((a.x + s * 6, a.y - 6, 2), (28, 24, 26), STEEL, 9, 5)  # the pauldron: a dome, its rim, three blunt spikes
        m.tube([(a.x + s * 6 + math.cos(t) * 27, a.y + 5 + abs(math.sin(t)) * 1, 2 + math.sin(t) * 25, 4) for t in (2 * math.pi * j / 10 for j in range(10))], GOLD_DK, 4, 1.0, True)
        for u, v, w in ((s * 0.95, -0.55, 0.2), (s * 0.35, -0.95, 0.1), (s * 0.5, -0.45, 0.85)):
            o = Vector((a.x + s * 6, a.y - 6, 2))
            d = Vector((u, v, w)).normalized()
            spike(m, tuple(o + d * 21), tuple(o + d * 42), 8, STEEL_LT, 5)
        m.part(f'fore_{n}')
        m.ball(tuple(b), (14, 14, 14), STEEL_LT, 7, 4)
        m.tube([(*b, 12), (*b.lerp(c, .3), 17), (*b.lerp(c, .92), 13)], STEEL, 8)
        m.tube([(*b.lerp(c, .8), 15.5), (*b.lerp(c, 1.0), 15.5)], GOLD_DK, 8)
    m.part('hand_l')
    gauntlet(m, (35, 106, 28), -1, -1)
    # The mace: a spiked iron ball on a bound handle, big enough to be silly.
    m.tube([(45, 142, 36, 5.6), (33, 100, 40, 5.2), (23, 62, 42, 5)], WOOD, 7)
    m.ball((46, 145, 36), 7.5, GOLD_, 6, 4)
    m.tube([(25, 70, 42, 9), (23, 62, 42, 9)], GOLD_DK, 7)
    c = Vector((20, 42, 42))
    m.ball(tuple(c), 22, IRON, 9, 6)
    for u, v, w in ((-1, 0, .1), (1, .1, .2), (0, -1, .1), (-.55, -.6, .7), (.6, -.55, .7), (0, .35, 1), (-.7, .6, .4), (.7, .7, .3)):
        d = Vector((u, v, w)).normalized()
        spike(m, tuple(c + d * 19), tuple(c + d * 33), 6.4, STEEL_LT, 4)
    m.part('hand_r')  # the one he fires: half as big again
    gauntlet(m, (212, 192, 24), 1, 1, 1.42)


def head(m):
    m.part('head')
    m.ball((CX, 58, 0), (46, 44, 40), DARK, 12, 6)
    m.tube([(CX, 92, -4, 26), (CX, 110, -4, 28)], IRON, 8)
    # Cheeks and the back of the helmet; the slot between them and the lid is where he looks out.
    for s in (-1, 1):
        m.rings([[(CX + s * 50, 40, -34), (CX + s * 54, 40, 8), (CX + s * 47, 62, 27), (CX + s * 44, 86, 24), (CX + s * 47, 92, -30)],
                 [(CX + s * 38, 40, -34), (CX + s * 42, 40, 8), (CX + s * 40, 62, 22), (CX + s * 36, 86, 18), (CX + s * 38, 92, -30)]], STEEL)
        m.ball((CX + s * 53, 50, -4), (7, 10, 10), GOLD_, 6, 3)
    m.box((CX, 62, -36), (88, 62, 14), STEEL_DK, 4)
    # The upper teeth: the visor's own torn edge.
    m.tube([(CX - 47, 64, 18, 4.4), (CX - 28, 69, 38, 5), (CX, 71, 46, 5.4), (CX + 28, 69, 38, 5), (CX + 47, 64, 18, 4.4)], STEEL_LT, 6)
    for k in range(7):
        t = (k - 3) / 3
        a = t * 1.05
        fang(m, CX + math.sin(a) * 48, 71 - abs(t) * 5, 4 + math.cos(a) * 42, 14, 16 - abs(t) * 3, TOOTH, 7)
    m.part('ok')
    for s in (-1, 1):
        x = CX + s * 23
        m.ball((x, 47, 35), (17, 15, 9), EYE, 10, 5)
        m.ball((x - s * 3, 49, 42.4), (8.4, 9, 3.4), EYE_HOT, 8, 4)
        m.ball((x - s * 3, 49.5, 45), (4.4, 5.4, 2.2), INK, 6, 3)
        m.ball((x - s * 3 - 3, 45.4, 46.4), (2.3, 2.3, 1.2), WHITE, 5, 2)
    m.part('daze')
    on = type('F', (), {'front': lambda q, x, y, out=0.0: (x, y, 35 + out)})()
    for s in (-1, 1):
        m.spiral_eye(on, CX + s * 23, 48, 15.5, BACK)
    m.part('lid')
    ring = lambda y, r, d, n=16: [(CX + math.sin(2 * math.pi * j / n) * r, y, math.cos(2 * math.pi * j / n) * d) for j in range(n)]
    m.rings([ring(35, 40, 36), ring(36, 54, 48), ring(28, 54, 48), ring(14, 46, 41), ring(3, 28, 25), [(CX, -2, 0)]], lambda i, j: GOLD_DK if i == 1 else (STEEL_LT if j in (13, 14, 15) else STEEL))
    m.tube([(CX, -2, -14, 5), (CX, -3, 10, 5.4), (CX, 12, 38, 5.6), (CX, 30, 49, 6)], GOLD_, 6)
    m.tube([(CX, 32, 49, 6.4), (CX, 46, 52, 5.6), (CX, 60, 50, 4.4)], STEEL_LT, 6)  # the nose guard
    for s in (-1, 1):
        m.tube([(CX + s * 4, 43, 50, 6.4), (CX + s * 22, 33, 48, 7), (CX + s * 44, 22, 34, 5)], IRON, 6)  # his brow is the lid's edge
        for k in (0, 1):
            m.ball((CX + s * (20 + 20 * k), 20 + 6 * k, 42 - 13 * k), (3.4, 3.4, 3), GOLD_, 4, 2)
        X = lambda v: CX + s * v
        m.tube([(X(44), 26, 0, 13), (X(52), 24, 0, 13)], GOLD_DK, 8)
        m.tube(spline([(X(48), 24, 0, 11), (X(72), 18, 0, 10), (X(80), -4, 4, 7), (X(70), -24, 6, 2)], 4), lambda i, j: HORN if i % 4 else HORN_DK, 6)
    m.part('jaw')
    # The under half of the visor: a steel bucket of a chin with slots and a row of teeth standing up.
    a = lambda y, r, d, z=2: [(CX + math.sin(2 * math.pi * j / 16) * r, y, z + math.cos(2 * math.pi * j / 16) * d) for j in range(16)]
    m.rings([[(CX, 84, 6)], a(83, 40, 34), a(80, 46, 42), a(88, 48, 45), a(100, 40, 41), a(108, 26, 30), [(CX, 110, 4)]], lambda i, j: DARK if i < 1 else (STEEL_LT if i == 2 else STEEL))
    for k in range(6):
        t = (k - 2.5) / 2.5
        q = t * 0.98
        fang(m, CX + math.sin(q) * 42, 83, 3 + math.cos(q) * 41, 12.6, -(13 - abs(t) * 2.4), TOOTH, 7)
    for k in (-1.5, -.5, .5, 1.5):
        m.tube([(CX + k * 13, 91, 47 - abs(k) * 3.4, 2.6), (CX + k * 11, 101, 43 - abs(k) * 3.4, 2.6)], DARK, 4)
    for s in (-1, 1):
        m.ball((CX + s * 47, 86, 0), (6, 7, 7), GOLD_, 6, 4)


def build():
    m = BossModel('clank_rig')
    legs(m)
    body(m)
    arms(m)
    head(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), jaw=(8, 0, 0), lid=(-26, 0, 9, 0, 0, 3))


def squat(a, side=0.0):
    """Knees bent `a` degrees with the feet where they were; `side`: the weight goes over one foot."""
    down = 46 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 2.4, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 2.4, 0), shin_r=(2 * a, 0, 0))


UP = dict(arm_l=(0, 40, 0), fore_l=(0, -14, 0), arm_r=(0, -78, 0), fore_r=(0, -80, 0), hand_r=(0, -14, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # Never still: he rocks, the mace beats time on the air, and the lid claps on every beat.
        clap = max(0.0, f(2 * p, 1)) ** 3
        return over(squat(10 + f(2 * p, 6), f(p, 2)), dict(
            chest=(2 + f(2 * p, 3), f(p, -5), f(p, 7, .1)), head=(2 + f(2 * p, 3, .2), f(p, 7, -.05), f(p, -11, .1)), lid=(-13 * clap, 0, 0, 0, 0, 1.6 * clap), jaw=(4 + f(2 * p, 5, .1), 0, 0), cloth=(f(2 * p, 8, .1), f(p, 7), 0),
            arm_l=(f(p, 6), 4 + f(p, 7), 0), fore_l=(-10 + f(2 * p, 14), -4, 0), hand_l=(f(2 * p, 16, -.12), -4 + f(p, 6), 0),
            arm_r=(f(p, 8, .5), -12 + f(2 * p, 4, .3), 0), fore_r=(-22 + f(2 * p, 10), 0, 0), hand_r=(f(2 * p, 8), 0, 0)))

    def gloat(p):
        # He beats his own breastplate with the big fist, and jumps for joy.
        q, h = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(squat(20 - 16 * q, h * 4), dict(
            hips=(0, 0, 0, 0, 0, 2.8 * q), chest=(-10 + 8 * q, h * -7, 0), head=(-12 + 12 * q, h * 11, h * 10), jaw=(22 * q, 0, 0), lid=(-26 * q, 0, 0, 0, 0, 3 * q), cloth=(-24 * q, 0, 0),
            arm_l=(0, 44 + 8 * q, 0), fore_l=(0, -18, 0), hand_l=(0, 12 * h, 0), arm_r=(-34, 18, 0), fore_r=(-70 - 24 * q, 30, 0)))
    # The roar of his painting: mace up, the visor torn wide.
    roar = over(squat(18), UP, dict(hips=(0, 0, 0, 0, 2, -2), chest=(-16, -6, 8), head=(-8, 6, -8), jaw=(36, 0, 0, 0, 0, -2), lid=(-24, 0, 0, 0, 0, 3), cloth=(-26, 0, 0), thigh_l=(-14, 14, 0), thigh_r=(0, -16, 0)))
    shake = lambda k: over(roar, dict(head=(0, -4 * k, 5 * k), jaw=(4 * k, 0, 0), lid=(-7 * k, 5 * k, 0), hand_l=(0, 9 * k, 0), fore_r=(0, 9 * k, 0), cloth=(0, 9 * k, 0)))
    gather = over(squat(36), dict(chest=(14, 0, 0), head=(-20, 0, 0), jaw=(4, 0, 0), lid=(-14, 0, 0, 0, 0, 1), arm_l=(30, -6, 0), fore_l=(-20, -20, 0), arm_r=(40, -4, 0), fore_r=(-50, 0, 0)))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    # The rocket punch: the big fist drawn right back at his hip, then the whole suit goes in behind it.
    wind = over(squat(24, 3), dict(
        hips=(0, 0, -14), chest=(2, 4, -40), head=(0, -4, 42), jaw=(12, 0, 0), lid=(-8, 0, 0, 0, 0, 1), arm_l=(-20, 20, 0), fore_l=(-20, 0, 0), arm_r=(56, -16, 0), fore_r=(-118, 0, 0), hand_r=(8, 0, 0), cloth=(8, 14, 0)))
    punch = over(squat(28, -4), dict(
        hips=(0, 0, 18, 0, -8, 0), chest=(20, -4, 38), head=(-14, 4, -34), jaw=(30, 0, 0), lid=(-18, 0, 0, 0, 0, 2), arm_l=(-26, 26, 0), fore_l=(-20, 0, 0), arm_r=(-82, -8, 8), fore_r=(-8, 0, 0), hand_r=(4, 0, 0), cloth=(-30, 0, 0)))
    after = over(squat(18), dict(chest=(8, 0, 14), head=(-12, 0, -10), arm_r=(-30, -6, 6), fore_r=(-30, 0, 0), jaw=(8, 0, 0), lid=(-10, 0, 0, 0, 0, 1)))
    throw = once(15, [(0, shake(0)), (3, wind), (5, punch), (7, over(punch, dict(chest=(4, 0, 6), arm_r=(6, 6, 4)))), (11, after), (15, {})])
    knock = over(DAZE, dict(
        hips=(0, 0, 0, 0, 4, 1), chest=(-22, -8, 14), head=(-18, 10, 12), jaw=(26, 0, 0), lid=(-34, 14, 0, 2, 0, 9), arm_l=(10, 50, 0), fore_l=(0, -20, 0), arm_r=(10, -80, 0), fore_r=(0, -40, 0), cloth=(-50, 0, 0),
        thigh_l=(-28, 10, 0), shin_l=(20, 0, 0), thigh_r=(-8, -12, 0), shin_r=(8, 0, 0)))
    # Beaten, he stands as his painting does: bent over the mace, its head on the floor.
    limp = dict(arm_l=(-14, -18, 0), fore_l=(-6, -126, 0), hand_l=(0, 0, 0), arm_r=(-14, 12, 0), hand_r=(10, 0, 0))
    buckle = over(DAZE, squat(32), dict(chest=(18, 6, -8), head=(4, -10, -6), arm_l=(16, 0, 0), fore_l=(0, -40, 0), arm_r=(16, 0, 0)))
    hit = once(12, [(0, DAZE), (2, knock), (6, buckle), (9, over(DAZE, squat(10), dict(head=(-4, 5, 0)))), (12, DAZE)])

    def dizzy(p):
        return over(DAZE, limp, squat(20 + f(2 * p, 8), f(p, 5)), dict(
            chest=(14 + f(p, 5, .25), f(p, 9), f(p, 6)), head=(-12 + f(p, 8, .3), f(p, 15, .1), f(p, 13, .2)), lid=(-6 + f(2 * p, 7), f(p, 9, -.1), f(p, 14, .1)),
            arm_l=(-6 + f(p, 10, .2), f(p, 5), 0), arm_r=(-10 + f(p, 14, .7), f(p, 6), 0), cloth=(-12 + f(p, 10), f(p, 10), 0), jaw=(10 + f(2 * p, 6), 0, 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, dict(
        hips=(-8, 0, 0, 0, 3, -15 + up), thigh_l=(-74 + k, 26, 0), shin_l=(6 - k, 0, 0), thigh_r=(-70 + k, -26, 0), shin_r=(4, 0, 0), cloth=(-58, 0, 0),
        chest=(16 + k, 6, 0), head=(-6 + k, 10, 8), jaw=(14, 0, 0), lid=(-10 - k, 0, 8, 0, 0, 2 + abs(k) * .3), arm_l=(-20, -6, 0), fore_l=(-10, -100, 0), arm_r=(-24, -4, 0), fore_r=(-16, 0, 0)))
    reel = over(DAZE, dict(hips=(0, 0, 0, -3, 3, -2), chest=(-14, -16, 22), head=(-10, -12, 0), jaw=(20, 0, 0), lid=(-20, -16, 0, 0, 0, 6), arm_l=(0, 50, 0), fore_l=(0, -20, 0), arm_r=(0, -96, 0), fore_r=(0, -40, 0),
                           cloth=(-30, -20, 0), thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0)))
    defeat = once(34, [(0, DAZE), (3, knock), (9, reel), (16, sat(12, 1)), (19, sat(-12, 4)), (23, sat(6)), (28, sat(-2)), (34, sat())])
    return {'idle': cycle(56, 4, idle), 'attack': attack, 'throw': throw, 'hit': hit, 'dizzy': cycle(40, 4, dizzy), 'defeat': defeat, 'gloat': cycle(24, 2, gloat)}


if __name__ == '__main__':
    ends(build, BONES, clips(), 'clank_rig')
