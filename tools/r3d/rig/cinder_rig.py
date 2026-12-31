"""Black Cinder, the Train's villain: a soot-black tank engine up on his own two legs, a grin across his smokebox door (docs/WORLD_TRAIN_2026-12-30.md).
Drawn over his painting (public/sprites/visitors/cinder_idle.webp). His boiler runs away from the eye, so the whole engine is his head and chest; the jaw
is a plate that drops, fire waits inside the chimney. Run: blender -b --python cinder_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from office_plan import fang  # noqa: E402

COAL, COAL_D, COAL_L, DEEP = '#62687c', '#454a5e', '#8f95a8', '#262835'
FACE, FACE_D, FACE_L = '#a0a5b5', '#737889', '#bfc3d0'
RED, RED_D, BRASS_, BRASS_D = '#d2433c', '#98292c', '#eab84e~gold', '#c98f2e~gold'
RUST, MAW, TEETH, TONGUE = '#a8653c', '#3f1420', '#f6efd8', '#d9606a'
HIDE, HIDE_D, BOOT_, SOLE = '#95633f~leather', '#6d452b~leather', '#5c4a42~leather', '#2a2230'
#: How far the dizzy eyes wait inside the boiler, px.
BACK = 24
CX, CY, R, FZ = 128, 126, 49, 46
HAND_L, HAND_R = (58, 184, 34), (198, 184, 34)
BONES = {
    'hips': ((128, 202, -8), (128, 186, -8), None),
    'chest': ((128, 194, -8), (128, 110, -8), 'hips'),
    'jaw': ((128, 140, 44), (128, 170, 56), 'chest'),
    'ok': ((128, 108, 40), (128, 98, 40), 'chest'),
    'brow_l': ((112, 100, 60), (92, 92, 56), 'chest'),
    'brow_r': ((144, 100, 60), (164, 92, 56), 'chest'),
    'daze': ((128, 108, 16), (128, 98, 16), 'chest'),
    'chimney': ((128, 82, 16), (128, 36, 16), 'chest'),
    'fire': ((128, 52, 16), (128, 40, 16), 'chimney'),
    'smoke': ((128, 34, 16), (128, 14, 10), 'chimney'),
    'whistle': ((128, 78, -34), (128, 50, -34), 'chest'),
    'catcher': ((128, 178, 44), (128, 214, 84), 'chest'),
    'wheels': ((128, 196, -14), (150, 196, -14), 'chest'),
    'arm_l': ((74, 128, 4), (46, 154, 0), 'chest'),
    'fore_l': ((46, 154, 0), (57, 178, 26), 'arm_l'),
    'arm_r': ((182, 128, 4), (210, 154, 0), 'chest'),
    'fore_r': ((210, 154, 0), (199, 178, 26), 'arm_r'),
    'thigh_l': ((106, 200, -8), (100, 220, -2), 'hips'),
    'shin_l': ((100, 220, -2), (98, 238, -6), 'thigh_l'),
    'thigh_r': ((150, 200, -8), (156, 220, -2), 'hips'),
    'shin_r': ((156, 220, -2), (158, 238, -6), 'thigh_r'),
}


def rivet(m, x, y, z, r=2.8, colour=COAL_L):
    m.ball((x, y, z), (r, r, r * 0.7), colour, 4, 2)


def boiler(m):
    m.part('chest')
    # The barrel, banded, and the smokebox with its rolled rim.
    m.turned((CX, CY, -52), (0, 0, 1), [(0, 0), (0, R - 4), (52, R - 4), (52.5, R), (96, R), (99, R - 4), (99, 0)], COAL, 14)
    m.turned((CX, CY, -18), (0, 0, 1), [(-3, R - 5), (-3, R - 1.6), (3, R - 1.6), (3, R - 5)], COAL_D, 12)
    ring = [(CX + math.cos(a) * (R - 3), CY + math.sin(a) * (R - 3), FZ, 5) for a in (i / 14 * 2 * math.pi for i in range(14))]
    m.tube(ring, COAL_L, 4, 1.0, True)
    for i in range(8):
        a = i / 8 * 2 * math.pi + 0.39
        rivet(m, CX + math.cos(a) * (R - 3), CY + math.sin(a) * (R - 3), FZ + 4.6)
    # Handrails, rust, the cab with its windows, and a coal bunker's glow at the back.
    for s in (-1, 1):
        m.tube([(CX + s * 40, 98, -48, 1.8), (CX + s * 40, 98, 34, 1.8)], COAL_L, 4)
        m.ball((CX + s * 45, 112, 14), (4, 8, 11), RUST, 5, 2)
    m.box((CX, 118, -70), (108, 100, 38), COAL, 0)
    m.box((CX, 64, -68), (124, 9, 56), COAL_D, 0)
    m.box((CX, 57, -68), (92, 7, 48), COAL_D, 0)
    for s in (-1, 1):
        m.box((CX + s * 54.6, 92, -70), (2, 28, 22), '#ffcf6a', 0)
        m.box((CX + s * 40, 88, -50.6), (17, 24, 2), '#ffcf6a', 0)
        m.box((CX + s * 40, 88, -50), (3, 24, 2), COAL_D, 0)
        m.box((CX + s * 55.4, 140, -70), (2, 26, 28), RED_D, 0)
    # The dome.
    m.lathe(CX, [(66, 0), (67, 8), (72, 14), (82, 15), (86, 17)], COAL_L, 8, -10)
    # The footplate and the red beam the wheels hang from.
    m.box((CX, 176, -18), (112, 7, 128), RED, 0)
    m.box((CX, 185, -18), (88, 14, 120), RED_D, 0)
    m.box((CX, 180, 46), (118, 15, 10), RED, 3)
    for s in (-1, 1):
        m.turned((CX + s * 46, 180, 50), (0, 0, 1), [(0, 5), (8, 5), (8, 10), (13, 0)], COAL_L, 7)


def face(m):
    m.part('chest')
    door = m.egg((CX, CY, 42), (R - 7, R - 7, 17), FACE, 13, 5)
    # The mouth: a dark hollow in the door, a lip curled up at both ends, a row of points.
    m.ball((CX, 144, 54), (34, 19, 7.6), MAW, 11, 4)
    lip = [(CX + k * 36, 134 - 9 * k * k, 61 - 7 * k * k, 3.8) for k in (-1, -.7, -.35, 0, .35, .7, 1)]
    m.tube(lip, FACE_D, 4)
    for i in range(8):
        k = (i - 3.5) / 3.9
        fang(m, CX + k * 33, 135 - 9 * k * k, 61 - 6 * k * k, 8.6, 12 - 3 * abs(k), TEETH, 4)
    # Cheeks pushed up by it, a boxer's nose, a scar of rust.
    for s in (-1, 1):
        m.ball((CX + s * 31, 122, 52), (9, 7, 6), FACE_L, 7, 3)
    m.ball((CX, 121, 60), (9.5, 7.5, 9), FACE_L, 8, 4)
    for s in (-1, 1):
        m.ball((CX + s * 7, 124, 60), (5, 4.5, 6), FACE_D, 5, 3)
    px, py, pz = door.front(CX + 20, 92, 0)
    m.ball((px, py, pz - 1), (9, 5, 2.4), RUST, 6, 2)
    m.part('ok')
    for s in (-1, 1):
        X = lambda d: CX + s * d
        m.ball((X(17), 109, 55), (12.6, 11, 6), DEEP, 8, 3)
        m.ball((X(17), 109.6, 57), (10.6, 9, 6), '#fff4c4', 9, 4)
        m.ball((X(14.6), 111, 62), (3.9, 4.8, 2.2), INK, 7, 3)
        m.ball((X(14.6) - 1.4, 108.8, 64), 1.4, WHITE, 4, 2)
        m.part(f"brow_{'l' if s < 0 else 'r'}")
        m.tube([(X(4), 107.5, 65, 4), (X(15), 101, 65.5, 5.6), (X(29), 92, 60, 4.4), (X(37), 87, 55, 1.8)], DEEP, 6)
        m.part('ok')
    m.part('daze')
    for s in (-1, 1):
        px, py, pz = CX + s * 17, 109.6, 57 - BACK
        m.ball((px, py, pz), (13, 13, 6), '#eef3f6', 8, 3)
        pts = []
        for i in range(12):
            a = i / 11 * math.pi * 3.6
            k = 13 * (0.1 + 0.74 * i / 11)
            pts.append((px + math.sin(a) * k, py - math.cos(a) * k, pz + 6 * math.sqrt(max(0.05, 1 - (k / 13) ** 2)) + 0.6, 1.5))
        m.tube(pts, INK, 3)
    m.part('jaw')
    # The jaw plate: closed it covers the hollow; it drops with the teeth and the tongue on it.
    m.ball((CX, 158, 54), (33, 13, 10), FACE, 10, 4)
    m.tube([(CX + k * 34, 150 - 11 * k * k, 62 - 7 * k * k, 3.4) for k in (-1, -.6, 0, .6, 1)], FACE_D, 4)
    for i in range(7):
        k = (i - 3) / 3.4
        fang(m, CX + k * 30, 150 - 11 * k * k, 61 - 6 * k * k, 8.6, -10 + 3 * abs(k), TEETH, 4)
    m.ball((CX, 151, 54), (17, 6, 6), TONGUE, 7, 2)


def top(m):
    m.part('chimney')
    m.lathe(CX, [(34, 14), (31, 21), (36, 23.5), (44, 17), (60, 13), (74, 13.5), (84, 19), (86, 19)], COAL, 10, 16)
    m.lathe(CX, [(47, 16.4), (47.2, 17.6), (51, 16.4), (51.2, 15)], RED, 10, 16)
    m.lathe(CX, [(33.6, 0), (34, 15)], '#120d16', 10, 16)
    # The headlamp on the front of it.
    m.box((CX, 84, 44), (10, 10, 16), COAL_D, 0)
    m.turned((CX, 73, 38), (0, 0, 1), [(0, 0), (0, 11), (12, 13.5), (14, 13.5), (14, 11)], BRASS_, 10)
    m.ball((CX, 73, 52), (10.6, 10.6, 4), '#fff0a8', 8, 3)
    m.part('fire')
    # Flames folded away inside the chimney until he roars.
    for k in range(4):
        a = k * math.pi * 0.5
        x, z = CX + math.cos(a) * 6.5, 16 + math.sin(a) * 6.5
        m.tube([(x, 66, z, 4.4), (CX + math.cos(a) * 9, 56, 16 + math.sin(a) * 9, 4.6), (CX + math.cos(a) * 7.4, 42 + (k % 2) * 6, 16 + math.sin(a) * 7.4, 0.8)], ('#ff8a2b', '#ffc93c')[k % 2], 4)
    m.tube([(CX, 66, 16, 6), (CX, 54, 16, 7), (CX, 38, 16, 1)], '#ffe88a', 4)
    m.part('smoke')
    for x, y, z, r, c in ((132, 26, 14, 10.5, '#4a4550'), (120, 18, 6, 12, '#5d5864'), (136, 11, -4, 12.5, '#746f7c'), (122, 5, -16, 10, '#8f8a96')):
        m.ball((x, y, z), (r, r * 0.9, r), c, 7, 4)
    m.part('whistle')
    m.lathe(CX, [(42, 0), (44, 3), (46, 8), (50, 9.5), (52, 7), (70, 7), (72, 9.5), (84, 9.5)], BRASS_, 7, -34)
    m.box((CX, 61, -27), (8, 7, 3), INK, 0)
    m.tube([(120, 66, -34, 2.2), (108, 60, -34, 2.2), (106, 52, -34, 2.6)], BRASS_D, 4)


def under(m):
    m.part('catcher')
    # The cow-catcher: a rail above, a rail below thrust forward to a point, bars between.
    hi = lambda k: (CX + k * 46, 188, 50 + 6 * (1 - abs(k)))
    lo = lambda k: (CX + k * 56, 214, 62 + 26 * (1 - abs(k)))
    m.tube([(*hi(-1), 4), (*hi(0), 4.4), (*hi(1), 4)], COAL_L, 5)
    m.tube([(*lo(-1), 4.4), (*lo(0), 5), (*lo(1), 4.4)], COAL_L, 5)
    for i in range(7):
        k = (i - 3) / 3.4
        m.tube([(*hi(k), 3.4), (*lo(k), 3.6)], COAL, 4)
    m.part('wheels')
    for s in (-1, 1):
        x = CX + s * 50
        for z in (24, -14, -52):
            m.side_lathe(196, [(x - 3.5, 0), (x - 3.5, 17), (x + 3.5, 17), (x + 3.5, 0)], RED, 8, z)
            m.side_lathe(196, [(x + s * 3.4, 12), (x + s * 4.6, 12), (x + s * 5.2, 0)][::s], DEEP, 8, z)
            m.ball((x + s * 5, 196, z), (3, 5, 5), RED, 5, 2)
        m.tube([(x + s * 8, 200, 26, 3), (x + s * 8, 200, -54, 3)], COAL_L, 4)


def arms(m):
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]
        m.part(f'arm_{n}')
        m.ball((a[0] + s * 3, a[1] - 1, a[2]), (17, 17, 17), COAL, 8, 5)
        q = [(p + r) / 2 for p, r in zip(a, b)]
        m.tube([(*a, 13), (*q, 15.5), (*b, 11)], COAL, 7)
        m.ball(b, (12, 12, 12), COAL_D, 7, 4)
        m.part(f'fore_{n}')
        w, e = Vector(c) - Vector(b), Vector(b)
        m.tube([(*(e + w * 0.1), 10), (*(e + w * 0.45), 13), (*(e + w * 0.7), 12)], COAL, 7)
        # The gauntlet: a flared cuff, then a fist.
        m.turned(tuple(e + w * 0.5), tuple(w), [(0, 11), (-2, 17), (2, 18), (20, 12.5), (22, 0)], HIDE, 8)
        h = HAND_L if s < 0 else HAND_R
        m.box((h[0], h[1], h[2]), (27, 24, 24), HIDE, 8)
        for k in range(4):
            m.box((h[0] - 10 + k * 6.6, h[1] + 3, h[2] + 12), (6, 16, 8), HIDE_D if k % 2 else HIDE, 0)
        m.tube([(h[0] - s * 13, h[1] - 6, h[2] + 4, 5), (h[0] - s * 8, h[1] - 7, h[2] + 16, 4.6)], HIDE, 5)


def legs(m):
    m.part('hips')
    m.box((CX, 200, -10), (62, 16, 50), COAL_D, 0)
    for s, n in ((-1, 'l'), (1, 'r')):
        a, b, c = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(*a, 14), (*b, 12.5)], COAL_D, 8)
        m.part(f'shin_{n}')
        m.tube([(b[0], b[1] - 2, b[2], 13), (c[0], 232, c[2] + 2, 13.5)], BOOT_, 8)
        m.tube([(b[0], b[1] - 4, b[2], 15), (b[0], b[1] + 1, b[2], 15)], HIDE_D, 8)
        m.ball((c[0] + s * 3, 237, c[2] + 14), (17, 11, 25), BOOT_, 8, 4)
        m.box((c[0] + s * 3, 245, c[2] + 13), (32, 6, 50), SOLE, 0)


def build():
    m = BossModel('cinder_rig')
    boiler(m)
    face(m)
    top(m)
    under(m)
    arms(m)
    legs(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
OPEN = lambda k: dict(jaw=(6 * k, 0, 0, 0, 0, -8 * k))
#: Dizzy: the good eyes slip inside the boiler, the spirals come forward, the brows go up in the middle.
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), brow_l=(0, -50, 0, 0, 0, 1), brow_r=(0, 50, 0, 0, 0, 1))
#: A soaked chimney hangs over like a wet sock.
DROOP = dict(chimney=(12, 52, 0), smoke=(0, 0, 0, 0, 0, -9))


def squat(a, side=0.0):
    """Knees bent `a` degrees with the feet where they were."""
    down = 40 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 1.6, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 1.6, 0), shin_r=(2 * a, 0, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def puff(p, k=1.0):
        """Smoke coming out in chuffs, the wheels' rods rocking with it."""
        return dict(smoke=(0, f(p, 10 * k), f(p, 14 * k), f(p, 1.4 * k), 0, 2.4 * k * abs(f(p, 1))), wheels=(0, 0, 0, 0, f(p, 1.1 * k), f(p, 0.7 * k, .25)))

    def idle(p):
        # Fists on his hips, chuffing: two puffs a breath, a sneer to each side, the whistle ticking.
        chuff = abs(f(2 * p, 1))
        return over(squat(5 + f(2 * p, 4), f(p, 2)), puff(2 * p % 1), OPEN(0.12 * chuff), dict(
            chest=(-2 + 3 * chuff, f(p, 3.4), f(p, 9, .1)), chimney=(-3 * chuff, f(p, -4), 0), brow_l=(0, f(2 * p, 6), 0), brow_r=(0, f(2 * p, 6, .3), 0),
            whistle=(0, f(4 * p, 5), 0), catcher=(-3 * chuff, 0, 0), arm_l=(0, 4 * chuff, 0), arm_r=(0, -4 * chuff, 0)))

    def gloat(p):
        # Rocking on his heels with laughter, fists pumping like pistons, the whistle hopping.
        q, r = abs(f(2 * p, 1)), f(2 * p, 1)
        return over(squat(16 - 13 * q, f(p, 3)), puff(4 * p % 1, 1.4), OPEN(0.35 + 0.65 * q), dict(
            hips=(0, 0, 0, 0, 0, 3 * q), chest=(-16 + 10 * q, f(p, 7), 0), chimney=(-6 * q, f(p, 8), 0), brow_l=(0, -8, 0), brow_r=(0, 8, 0), whistle=(0, 12 * r, 0, 0, 0, 2 * q),
            arm_l=(-10 + 34 * r, 26, 0), fore_l=(-50, 14, 0), arm_r=(-10 - 34 * r, -26, 0), fore_r=(-50, -14, 0), catcher=(8 * q, 0, 0)))
    wide = dict(thigh_l=(0, 14, 0), shin_l=(0, 2, 0), thigh_r=(0, -14, 0), shin_r=(0, -2, 0), hips=(0, 0, 0, 0, 0, -1.4))
    # Winding up as he is painted: one fist high with the coal in it, the maw open, fire out of the chimney.
    cocked = over(wide, OPEN(1), dict(chest=(-12, 6, 14), chimney=(-8, 8, 0), fire=(0, 0, 0, 0, 0, 13), smoke=(0, 0, 0, 2, 3, 5), brow_l=(0, 8, 0), brow_r=(0, -8, 0), whistle=(0, -8, 0, 0, 0, 1),
                                      arm_l=(-24, 18, 0), fore_l=(-46, 0, -20), arm_r=(24, -118, 0), fore_r=(0, -46, 0), catcher=(-10, 0, 0)))
    shake = lambda k: over(cocked, dict(chest=(2 * k, 2.4 * k, 0), arm_r=(6 * k, 5 * k, 0), fore_r=(0, 10 * k, 0), fire=(0, 10 * k, 0, 0, 0, 1.6 * k), smoke=(0, 16 * k, 0), whistle=(0, 14 * k, 0), chimney=(0, 5 * k, 0), jaw=(0, 0, 0, 0, 0, 1.4 * k)))
    gather = over(squat(30), dict(chest=(6, 0, -10), chimney=(10, 0, 0), arm_l=(20, 24, 0), arm_r=(30, -30, 0), fore_r=(10, 0, 0), brow_l=(0, 9, 0), brow_r=(0, -9, 0), smoke=(0, 0, 0, 0, 0, -5)))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    fling = over(OPEN(0.7), dict(hips=(0, 0, 0, 0, -7, -4), thigh_l=(28, 6, 0), shin_l=(8, 0, 0), thigh_r=(-36, -8, 0), shin_r=(32, 0, 0), chest=(7, -4, 22), chimney=(16, 0, 0), fire=(0, 0, 0, 0, 0, 9), smoke=(-20, 0, 0, 0, 6, 0),
                                 arm_l=(40, 30, 0), fore_l=(20, 0, 0), arm_r=(-84, -16, 0), fore_r=(-26, 0, 0), brow_l=(0, 10, 0), brow_r=(0, -10, 0), catcher=(16, 0, 0), whistle=(20, 0, 0)))
    after = over(squat(14), OPEN(0.2), dict(chest=(5, 0, 8), arm_l=(8, 12, 0), arm_r=(-26, -10, 0), fore_r=(-10, 0, 0), chimney=(-6, 0, 0), fire=(0, 0, 0, 0, 0, 2)))
    throw = once(15, [(0, shake(0)), (4, fling), (6, over(fling, dict(chest=(2, 0, 0)))), (10, after), (15, {})])
    limp = dict(arm_l=(8, -4, 0), fore_l=(36, 10, 0), arm_r=(8, 4, 0), fore_r=(36, -10, 0))
    knock = over(DAZE, OPEN(0.9), dict(hips=(0, 0, 0, 0, 4, 1), chest=(-24, -8, 12), chimney=(-30, -14, 0), smoke=(0, 0, 0, 0, 4, 6), whistle=(-20, 10, 0, 0, 0, 5), arm_l=(10, 76, 0), fore_l=(0, 30, 0), arm_r=(10, -70, 0), fore_r=(0, -30, 0),
                                       thigh_l=(-24, 8, 0), shin_l=(18, 0, 0), thigh_r=(-8, -10, 0), shin_r=(8, 0, 0), catcher=(-22, 0, 0), wheels=(0, 0, 0, 0, 0, -3)))
    buckle = over(DAZE, squat(22), OPEN(0.4), dict(chest=(14, 6, -8), chimney=(30, 30, 0), smoke=(0, 0, 0, 0, 0, -8), arm_l=(24, 6, 0), arm_r=(24, -6, 0), fore_l=(20, 0, 0), fore_r=(20, 0, 0), catcher=(16, 0, 0), whistle=(16, 0, 0)))
    hit = once(12, [(0, over(DAZE, limp)), (2, knock), (6, buckle), (9, over(DAZE, limp, squat(8), dict(chimney=(4, 16, 0)))), (12, over(DAZE, limp))])

    def dizzy(p):
        # Soaked through: knees going, arms swinging, the chimney flopped over, a cough at the jaw.
        return over(DAZE, limp, DROOP, squat(16 + f(2 * p, 6), f(p, 4)), OPEN(0.35 + f(2 * p, 0.2)), dict(
            chest=(8 + f(p, 6, .25), f(p, 9), f(p, 9)), chimney=(f(p, 8, .2), f(p, 14, -.1), 0), whistle=(f(2 * p, 10), f(p, 16), 0), arm_l=(f(p, 14, .2), f(p, 8), 0), arm_r=(f(p, 14, .7), f(p, 8), 0),
            catcher=(f(2 * p, 6), 0, 0), wheels=(0, 0, 0, 0, 0, f(p, 1.2))))
    sat = lambda k=0.0, up=0.0: over(DAZE, OPEN(0.45), DROOP, dict(
        hips=(-4, 0, 0, 0, 3, -13 + up), thigh_l=(-78 + k, 26, 0), shin_l=(4 - k, 0, 0), thigh_r=(-74 + k, -28, 0), shin_r=(4, 0, 0), chest=(4 + k, 6, 0), chimney=(k, k, 0),
        arm_l=(10, 24, 0), fore_l=(30, 12, 0), arm_r=(10, -22, 0), fore_r=(30, -12, 0), whistle=(0, 20 + k, 0), catcher=(-26, 0, 0)))
    reel = over(DAZE, OPEN(0.8), dict(hips=(0, 0, 0, -3, 3, -2), chest=(-16, -16, 20), chimney=(-20, 34, 0), arm_l=(0, 60, 0), arm_r=(0, -72, 0), thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0), smoke=(0, 0, 0, 0, 0, 4), whistle=(0, -20, 0)))
    defeat = once(34, [(0, over(DAZE, limp)), (3, knock), (9, reel), (16, sat(12, 1)), (19, sat(-12, 3)), (23, sat(6)), (28, sat(-2)), (34, sat())])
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
    ends(build, BONES, clips(), 'cinder_rig')
