"""Mr Shred, the Office's villain: a rusty steel paper shredder in a red tie, a sheet of music between his teeth (docs/WORLD_OFFICE_2026-12-30.md).
Drawn over his painting (public/sprites/visitors/shred_idle.webp). His head is the machine's lid: it tips back on a hinge and the jaw drops, and the rollers
turn inside. Run: blender -b --python shred_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from office_plan import PAPER, TIE, TIE_DK, TIE_LT, fang  # noqa: E402

STEEL_, STEEL_D, STEEL_L, DEEP = '#a4a9b4', '#747b8a', '#c8ccd4', '#4c5261'
RUST, RUST_DK, MAW, GUM, TEETH = '#b98056', '#8f5d3d', '#3f1420', '#8c3340', '#f3ead0'
LIMB, LIMB_D, SHOE = '#8b919e', '#646a79', '#5a5f6c'
#: How far the dizzy eyes wait inside the head, px.
BACK = 22
#: The front of the head and of the body.
FZ, BZ = 48, 40
HAND_L, HAND_R = (47, 170, 26), (209, 170, 26)
BONES = {
    'hips': ((128, 192, 0), (128, 178, 0), None),
    'chest': ((128, 186, 0), (128, 110, 0), 'hips'),
    'head': ((128, 82, -44), (128, 40, -44), 'chest'),
    'jaw': ((128, 100, -20), (128, 116, 50), 'chest'),
    'drum_a': ((128, 92, 10), (150, 92, 10), 'chest'),
    'drum_b': ((128, 104, 24), (150, 104, 24), 'chest'),
    'ok': ((128, 50, 40), (128, 40, 40), 'head'),
    'brow_l': ((108, 40, 48), (88, 36, 48), 'head'),
    'brow_r': ((148, 40, 48), (168, 36, 48), 'head'),
    'daze': ((128, 50, 20), (128, 40, 20), 'head'),
    'paper': ((158, 100, 48), (166, 136, 56), 'chest'),
    'tie': ((128, 124, 42), (128, 170, 46), 'chest'),
    'arm_l': ((62, 108, 0), (42, 136, 4), 'chest'),
    'fore_l': ((42, 136, 4), (46, 162, 22), 'arm_l'),
    'arm_r': ((194, 108, 0), (214, 136, 4), 'chest'),
    'fore_r': ((214, 136, 4), (210, 162, 22), 'arm_r'),
    'thigh_l': ((104, 190, 0), (98, 214, 4), 'hips'),
    'shin_l': ((98, 214, 4), (94, 238, 0), 'thigh_l'),
    'thigh_r': ((152, 190, 0), (158, 214, 4), 'hips'),
    'shin_r': ((158, 214, 4), (162, 238, 0), 'thigh_r'),
}


def rivet(m, x, y, z, r=3.0):
    m.ball((x, y, z), (r, r, r * 0.7), DEEP, 6, 3)


def rust(m, x, y, z, w, h, k=0, colour=RUST):
    """A blot of rust lying on a front."""
    pts = []
    for j in range(9):
        a = 2 * math.pi * j / 9
        r = 1 + 0.26 * math.sin(a * 3 + k) + 0.1 * math.sin(a * 5 + k)
        pts.append((x + math.cos(a) * w * r, y + math.sin(a) * h * r, z + 0.7))
    m.disc(pts, colour)


def side_rust(m, s, y, z, w, h, k=0):
    pts = []
    for j in range(8):
        a = 2 * math.pi * j / 8
        r = 1 + 0.25 * math.sin(a * 3 + k)
        pts.append((128 + s * 58.8, y + math.sin(a) * h * r, z + math.cos(a) * w * r))
    m._add(pts, [list(range(8)) if s > 0 else list(range(8))[::-1]], [RUST])


def body(m):
    m.part('chest')
    # The bin: an open-topped steel tub, dark inside, so the mouth is a real hole.
    m.box((128, 156, 0), (116, 74, 78), STEEL_, 4)
    m.box((128, 104, -34), (116, 60, 10), STEEL_, 2)
    for s in (-1, 1):
        m.box((128 + s * 53, 106, -2), (10, 60, 74), STEEL_, 2)
        # Vents, bolts and rust on his sides.
        for k in range(4):
            m.box((128 + s * 58.5, 150 + k * 8, -4), (2.4, 3.6, 40), DEEP, 0)
        side_rust(m, s, 182, -20, 12, 7, 1)
        side_rust(m, s, 118, 22, 7, 9, 2)
        for y in (128, 186):
            rivet(m, 128 + s * 50, y, BZ)
    m.box((128, 118, 0), (100, 6, 70), MAW, 0)
    m.box((128, 92, -28), (100, 52, 5), MAW, 0)
    rust(m, 86, 180, 39.2, 11, 6, 0)
    rust(m, 172, 166, 39.2, 9, 12, 2)
    rust(m, 90, 140, 39.2, 6, 8, 3, RUST_DK)
    # A seam and a maker's plate.
    m.box((128, 191, 0), (120, 7, 82), STEEL_D, 2)
    for n, y, z in (('drum_a', 92, 8), ('drum_b', 104, 24)):
        # The rollers: steel with blades standing out all along.
        m.part(n)
        m.side_lathe(y, [(80, 0), (80, 7), (176, 7), (176, 0)], STEEL_D, 8, z)
        for k in range(8):
            x = 86 + k * 12
            for j in range(3):
                a = 2 * math.pi * j / 3 + k * 0.8
                c, d = math.cos(a), math.sin(a)
                m.raw([(x - 3, y + c * 6 - d * 4, z + d * 6 + c * 4), (x + 3, y + c * 6 - d * 4, z + d * 6 + c * 4), (x, y + c * 6 + d * 5, z + d * 6 - c * 5), (x, y + c * 14, z + d * 14)],
                      [(0, 1, 2), (0, 1, 3), (1, 2, 3), (2, 0, 3)], STEEL_L)


def grin(k):
    """The mouth's line, up at the ends: its height at k (-1 to 1)."""
    return 9 * k * k


def head(m):
    m.part('head')
    m.box((128, 50, 0), (130, 62, 94), lambda n: MAW if n[1] < -0.7 else STEEL_, 6)
    # The roof of his mouth: a ribbed plate, seen when the lid flies up.
    for z in (-22, -4, 14):
        m.box((128, 82, z), (96, 4, 9), GUM, 0)
    m.box((128, 20, 0), (134, 9, 98), STEEL_L, 3.5)
    # The slot he is fed through, his switches, vents, bolts, rust.
    m.box((122, 14.5, 2), (92, 5, 14), INK, 0)
    m.box((122, 13.6, 13), (96, 5, 5), STEEL_D, 0)
    for k, c in enumerate(('#7fd9a8', '#d9363e')):
        m.box((174 + k * 10, 14, 30), (7, 5, 7), c, 0)
    for s in (-1, 1):
        for k in range(3):
            m.box((128 + s * 65.5, 40 + k * 8, -6), (2.4, 3.6, 36), DEEP, 0)
        for y in (30, 72):
            rivet(m, 128 + s * 58, y, FZ - 1)
    rust(m, 176, 34, FZ - 0.9, 8, 5, 1)
    rust(m, 78, 66, FZ - 0.9, 5, 8, 2)
    # Upper lip and the upper teeth, bent into a grin.
    lip = [(128 + k * 55, 84 - grin(k), FZ - 2 + 4 * (1 - k * k), 5) for k in (-1, -.72, -.4, 0, .4, .72, 1)]
    m.tube(lip, STEEL_D, 6)
    for i in range(9):
        k = (i - 4) / 4.35
        fang(m, 128 + k * 52, 86 - grin(k), FZ + 1 - 2 * k * k, 12, 19 - 5 * abs(k), TEETH, 6)
    # Heavy lids over the eyes.
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.ball((X(23), 53, FZ - 3), (17, 15.5, 9), DEEP, 11, 5)
        m.ball((X(23), 54, FZ), (14.5, 13, 9), '#fff8dd', 10, 5)
        m.ball((X(20.5), 56, FZ + 7.4), (4.8, 5.8, 2.4), INK, 7, 3)
        m.ball((X(20.5) - 1.6, 53.6, FZ + 9.6), 1.6, WHITE, 5, 2)
        m.part(f"brow_{'l' if s < 0 else 'r'}")
        m.tube([(X(7), 51, FZ + 9, 4.6), (X(22), 42, FZ + 10, 6.4), (X(38), 32, FZ + 6, 4.4), (X(46), 27, FZ + 2, 2)], STEEL_D, 6)
        m.part('ok')
    m.part('daze')
    for s in (-1, 1):
        px, py, pz = 128 + s * 23, 54, FZ + 1 - BACK
        m.ball((px, py, pz), (16, 16, 7), '#eef3f6', 10, 4)
        pts = []
        for i in range(13):
            a = i / 12 * math.pi * 4.2
            k = 16 * (0.1 + 0.74 * i / 12)
            pts.append((px + math.sin(a) * k, py - math.cos(a) * k, pz + 7 * math.sqrt(max(0.05, 1 - (k / 16) ** 2)) + 0.6, 1.7))
        m.tube(pts, INK, 3)


def jaw(m):
    m.part('jaw')
    m.box((128, 118, 22), (102, 18, 44), STEEL_, 4)
    m.box((128, 108.5, 20), (92, 4, 38), GUM, 0)
    lip = [(128 + k * 53, 109 - grin(k) * 1.1, BZ + 5 + 3 * (1 - k * k), 5) for k in (-1, -.7, -.35, 0, .35, .7, 1)]
    m.tube(lip, STEEL_D, 6)
    for i in range(8):
        k = (i - 3.5) / 3.9
        fang(m, 128 + k * 50, 108 - grin(k) * 1.1, BZ + 7 - 2 * k * k, 11.5, -14 + 4 * abs(k), TEETH, 6)


def paper(m):
    """The sheet of music he is chewing: five lines, a few notes, its end torn to ribbons."""
    m.part('paper')
    sheet = [(98, 44), (108, 55), (122, 58), (138, 60), (150, 63)]
    v = [(x + (y - 98) * 0.34, y + (x - 160) * 0.12, z + 1.5) for x in (150, 190) for y, z in sheet]
    v += [(x, y + 1, z - 4.5) for x, y, z in v]
    k = len(sheet)
    f = []
    for i in range(k - 1):
        f += [(i, k + i, k + i + 1, i + 1), (2 * k + i, 2 * k + i + 1, 3 * k + i + 1, 3 * k + i), (i, i + 1, 2 * k + i + 1, 2 * k + i), (k + i, 3 * k + i, 3 * k + i + 1, k + i + 1)]
    f += [(0, 2 * k, 3 * k, k), (k - 1, 2 * k - 1, 4 * k - 1, 3 * k - 1)]
    m.raw(v, f, PAPER)
    at = lambda x, y: (x + (y - 98) * 0.34, y + (x - 160) * 0.12, 57 + (y - 108) * 0.17 + 2.6)
    for r in (113, 131):
        for q in range(4):
            m.tube([(*at(152, r + q * 3.6), 0.6), (*at(188, r + q * 3.6), 0.6)], '#5b5f74', 3)
    for x, y in ((157, 122), (168, 117), (180, 124), (159, 140), (172, 136), (183, 141)):
        px, py, pz = at(x, y)
        m.ball((px, py, pz + 0.6), (3.1, 2.4, 1.4), INK, 6, 2)
        m.tube([(px + 2.7, py, pz + 0.8, 0.8), (px + 2.7, py - 10, pz + 0.8, 0.8)], INK, 3)
    for j in range(5):
        x, y, z = at(153 + j * 8.6, 150)
        fang(m, x, y, z - 3, 8, 9 + (j % 2) * 7, PAPER, 4)


def necktie(m):
    m.part('tie')
    m.plate([(118, 122, 44), (138, 122, 44), (135, 136, 47), (121, 136, 47)], 8, TIE_DK, 2)
    m.plate([(122, 134, 45), (134, 134, 45), (143, 168, 48), (129, 186, 48), (115, 168, 48)], 6, TIE, 1.5)
    for y in (146, 160):
        m.strip((119, y + 7, 47.6), (138, y - 1, 47.6), 4.4, TIE_LT, 1)


def finger(m, base, tip, r, colour=LIMB):
    mid = [(a + b) / 2 for a, b in zip(base, tip)]
    mid[2] += 4
    m.tube([(*base, r), (*mid, r * 1.02), (*tip, r * 0.7)], colour, 5)


def arms(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]
        m.part(f'arm_{n}')
        # A bolted shoulder, a plated upper arm, the elbow's drum.
        m.side_lathe(a[1], [(a[0] - 8, 0), (a[0] - 8, 14), (a[0] + 8, 14), (a[0] + 8, 0)], LIMB_D, 11, a[2])
        m.ball((a[0] + s * 9, a[1], a[2]), (4, 7, 7), STEEL_L, 7, 3)
        q = [(p + r) / 2 for p, r in zip(a, b)]
        m.tube([(a[0] + s * 3, a[1] + 4, a[2], 10), (*q, 11.5), (*b, 9)], LIMB, 8)
        m.ball(b, (11, 11, 11), LIMB_D, 8, 5)
        m.part(f'fore_{n}')
        w = Vector(c) - Vector(b)
        e = Vector(b)
        m.tube([(*(e + w * 0.15), 8.4), (*(e + w * 0.4), 12), (*(e + w * 0.92), 13), (*(e + w * 1.0), 10)], LIMB, 9)
        m.tube([(*(e + w * 0.86), 14), (*(e + w * 1.0), 14.2)], LIMB_D, 9)
        h = HAND_L if s < 0 else HAND_R
        m.ball((h[0], h[1] + 2, h[2] + 2), (13, 12, 11), LIMB, 9, 5)
        for k, (dx, dy, l) in enumerate(((-10, 6, 15), (-3.4, 9, 18), (3.6, 9, 17), (10, 6, 14))):
            finger(m, (h[0] + dx, h[1] + dy, h[2] + 4), (h[0] + dx * 1.35, h[1] + dy + l, h[2] + 12), 4.4)
        finger(m, (h[0] - s * 10, h[1] - 2, h[2] + 8), (h[0] - s * 17, h[1] + 10, h[2] + 18), 4.6)


def legs(m):
    m.part('hips')
    m.box((128, 194, 0), (74, 12, 44), LIMB_D, 4)
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(*a, 11), (*[(p + q) / 2 for p, q in zip(a, b)], 12.4), (*b, 10)], LIMB, 8)
        m.ball(b, (12, 10, 12), LIMB_D, 8, 5)
        m.part(f'shin_{n}')
        m.tube([(*b, 9), (b[0] - (b[0] - c[0]) * 0.6, 226, 3, 12), (c[0], 233, 1, 12.6)], LIMB, 8)
        x, y, z = c
        m.ball((x + s * 3, y + 2, z + 11), (17, 12, 25), SHOE, 10, 5)
        m.box((x + s * 3, y + 11, z + 11), (31, 5, 48), DEEP, 0)
        for dx in (-7, 7):
            rivet(m, x + s * 3 + dx, y - 5, z + 25, 2.6)


def build():
    m = BossModel('shred_rig')
    body(m)
    head(m)
    jaw(m)
    paper(m)
    necktie(m)
    arms(m)
    legs(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
#: The eyes gone round and round: the good ones slip inside the lid, the spirals come forward, the brows go up in the middle.
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), brow_l=(0, -58, 0, 0, 0, 2), brow_r=(0, 58, 0, 0, 0, 2), jaw=(8, 0, 0))


def squat(a, side=0.0):
    """Knees bent `a` degrees with the feet where they were."""
    down = 50 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.6, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 1.6, 0), shin_r=(2 * a, 0, 0))


def turn(deg):
    """The rollers biting, one against the other."""
    return dict(drum_a=(deg, 0, 0), drum_b=(-deg, 0, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a
    # At ease: elbows out, claws held up before him and tapping together (a box has no room to fold its arms).
    fold = dict(arm_l=(-6, 26, 0), fore_l=(-84, 0, -34), arm_r=(-6, -26, 0), fore_r=(-84, 0, 34))

    def idle(p):
        # He stands on his dignity: a slow sway, chewing the music, a finger drumming, a look down each side of the room.
        chew = max(0.0, f(3 * p, 1))
        return over(fold, squat(4 + f(2 * p, 3), f(p, 2.6)), turn(360 * p), dict(
            chest=(f(2 * p, 2), f(p, -3), f(p, 7, .1)), head=(-3 - 6 * chew, f(p, 5, -.05), f(p, -9, .1)), jaw=(5 * chew, 0, 0),
            brow_l=(0, f(2 * p, 6), 0), brow_r=(0, f(2 * p, 6, .3), 0), paper=(f(3 * p, 9), f(p, 6), 0, 0, 0, -0.7 * chew), tie=(f(2 * p, 4), f(p, 5, -.15), 0), fore_l=(f(4 * p, 7), 0, f(2 * p, 6)), fore_r=(f(4 * p, 7, .5), 0, f(2 * p, -6))))

    def gloat(p):
        # Head thrown back, the lid clapping with laughter, fists pumping.
        q = abs(math.sin(p * 4 * math.pi))
        return over(squat(15 - 12 * q, f(p, 4)), turn(720 * p), dict(
            hips=(0, 0, 0, 0, 0, 3 * q), chest=(-9 + 8 * q, f(p, -6), 0), head=(-6 - 24 * q, f(p, 7), 0), jaw=(6 + 16 * q, 0, 0), brow_l=(0, -10, 0), brow_r=(0, 10, 0),
            arm_l=(10, 38 - 24 * q, 0), fore_l=(-50, 44, 0), arm_r=(10, -38 + 24 * q, 0), fore_r=(-50, -44, 0), paper=(-24 * q, f(p, 12), 0), tie=(18 * q, f(p, 10), 0)))
    plant = dict(thigh_l=(0, 16, 0), shin_l=(0, 2, 0), thigh_r=(0, -16, 0), shin_r=(0, -2, 0), hips=(0, 0, 0, 0, 0, -1.6))
    # Winding up as he is painted: both claws up, the maw wide, the rollers screaming.
    cocked = over(plant, dict(chest=(-8, 0, 10), head=(-33, 0, 0), jaw=(26, 0, 0), brow_l=(0, 7, 0), brow_r=(0, -7, 0),
                              arm_l=(0, 118, 0), fore_l=(0, 46, 0), arm_r=(0, -108, 0), fore_r=(0, -40, 0), paper=(-30, 0, 0, 0, 0, 1), tie=(10, 0, 0)))
    shake = lambda k, d: over(cocked, turn(d), dict(chest=(0, 2.4 * k, 0), head=(4 * k, 0, 0), arm_l=(0, 5 * k, 0), arm_r=(0, 5 * k, 0), fore_l=(0, 9 * k, 0), fore_r=(0, 9 * k, 0), jaw=(-3 * k, 0, 0), paper=(0, 14 * k, 0)))
    gather = over(squat(28), turn(-60), dict(chest=(16, 0, -8), head=(6, 0, 0), arm_l=(24, 20, 0), fore_l=(20, -20, 0), arm_r=(24, -20, 0), fore_r=(20, 20, 0), brow_l=(0, 8, 0), brow_r=(0, -8, 0)))
    attack = once(24, [(0, fold), (5, gather), (10, shake(1, 90)), (13, shake(-1, 200)), (16, shake(1, 310)), (20, shake(-1, 440)), (24, shake(0, 580))])
    fling = over(turn(700), dict(hips=(0, 0, 0, 0, -6, -4), thigh_l=(30, 6, 0), shin_l=(8, 0, 0), thigh_r=(-36, -8, 0), shin_r=(32, 0, 0), chest=(22, 6, -24), head=(-10, 0, 12), jaw=(10, 0, 0),
                                 arm_l=(-84, 10, 0), fore_l=(-20, 10, 0), arm_r=(-20, -30, 0), fore_r=(10, 0, 0), brow_l=(0, 10, 0), brow_r=(0, -10, 0), paper=(44, 0, 0), tie=(40, 0, 0)))
    after = over(turn(720), squat(12), dict(chest=(10, 0, -8), head=(4, 0, 0), arm_l=(-10, 14, 0), arm_r=(6, -14, 0), jaw=(4, 0, 0), tie=(-12, 0, 0)))
    throw = once(15, [(0, shake(0, 580)), (4, fling), (6, over(fling, dict(chest=(4, 0, 0)))), (10, after), (15, over(fold, turn(720)))])
    knock = over(DAZE, dict(hips=(0, 0, 0, 0, 4, 1), chest=(-20, -8, 12), head=(-28, 6, 8), jaw=(16, 0, 0), arm_l=(10, 72, 0), fore_l=(0, 30, 0), arm_r=(10, -66, 0), fore_r=(0, -30, 0),
                            thigh_l=(-24, 8, 0), shin_l=(18, 0, 0), thigh_r=(-8, -10, 0), shin_r=(8, 0, 0), paper=(-60, 20, 0), tie=(-70, 20, 0)))
    buckle = over(DAZE, squat(20), dict(chest=(10, 6, -6), head=(10, -5, -5), arm_l=(20, 6, 0), arm_r=(20, -6, 0), paper=(26, 0, 0), tie=(26, 0, 0)))
    limp = dict(arm_l=(8, -8, 0), fore_l=(10, 4, 0), arm_r=(8, 8, 0), fore_r=(10, -4, 0))
    hit = once(12, [(0, over(DAZE, limp)), (2, knock), (6, buckle), (9, over(DAZE, limp, squat(8), dict(head=(-6, 5, 0)))), (12, over(DAZE, limp))])

    def dizzy(p):
        # Soaked and jammed: knees going, arms swinging, the lid not sitting straight, the rollers catching.
        return over(DAZE, limp, squat(15 + f(2 * p, 6), f(p, 4)), dict(drum_a=(f(4 * p, 18), 0, 0), drum_b=(f(4 * p, -18), 0, 0)), dict(
            chest=(10 + f(p, 6, .25), f(p, 9), f(p, 6)), head=(-10 + f(p, 7, .3), f(p, 7, .1), f(p, 8, .2)), jaw=(4 + f(2 * p, 4), 0, 0),
            arm_l=(f(p, 14, .2), f(p, 8), 0), arm_r=(f(p, 14, .7), f(p, 8), 0), paper=(f(2 * p, 10), f(p, 12), 0), tie=(-8, f(p, 12, -.1), 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, dict(
        hips=(-4, 0, 0, 0, 3, -16 + up), thigh_l=(-76 + k, 24, 0), shin_l=(4 - k, 0, 0), thigh_r=(-72 + k, -26, 0), shin_r=(4, 0, 0), chest=(8 + k, 5, 0), head=(-16 + k, 4, 5), jaw=(6, 0, 0),
        arm_l=(16, 22, 0), fore_l=(6, 12, 0), arm_r=(16, -20, 0), fore_r=(6, -12, 0), paper=(20 + k, 8, 0), tie=(4, 6, 0)))
    reel = over(DAZE, dict(hips=(0, 0, 0, -3, 3, -2), chest=(-14, -14, 18), head=(-30, -8, 0), jaw=(10, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -70, 0), thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0), paper=(-30, 0, 0), tie=(-30, -20, 0)))
    defeat = once(34, [(0, over(DAZE, limp)), (3, knock), (9, reel), (16, sat(12, 1)), (19, over(sat(-12, 3), dict(head=(-26, 0, 0)))), (23, sat(6)), (28, sat(-2)), (34, sat())])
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
    ends(build, BONES, clips(), 'shred_rig')
