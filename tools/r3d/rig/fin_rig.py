"""Baron Fin, the Beach's villain: a loan shark in every sense, shades up on his brow, towel round his neck, orange shorts
(docs/WORLD_BEACH_2026-12-30.md). He skims cross starfish. His face looks straight out and is mostly teeth, so it reads on a phone.
Drawn over his painting (public/sprites/visitors/baronfin_idle.webp). Run: blender -b --python fin_rig.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bosskit_b import *  # noqa: E402,F403
from office_plan import fang, fangs  # noqa: E402

HIDE, HIDE_DK, HIDE_LT = '#4b7096~wet', '#335073~wet', '#6d95ba~wet'
BELLY, BELLY_DK, GUMS = '#f2f6f4', '#c3d2da', '#d0476a'
SHORTS, SHORTS_DK, CORD = '#ff7a24', '#d2560f', '#fff3dc'
CREAM, CORAL, TEAL = '#fff3dc', '#ff7148', '#16a79c'
SHADE_, GLINT = '#1c1f33~wet', '#63d0c8~wet'
#: How far the beaten face waits inside the skull, px.
BACK = 26
CX, HX = 128, 120
BONES = {
    'hips': ((CX, 182, 0), (CX, 168, 0), None),
    'chest': ((CX, 166, 0), (CX, 116, 0), 'hips'),
    'head': ((HX, 104, 0), (HX, 50, 6), 'chest'),
    'shades': ((HX, 34, 26), (HX, 20, 30), 'head'),
    'ok': ((HX, 56, 20), (HX, 40, 20), 'head'),
    'daze': ((HX, 56, 0), (HX, 40, 0), 'head'),
    'jaw': ((HX, 84, -2), (HX, 102, 40), 'head'),
    'tie_l': ((98, 116, 32), (92, 160, 38), 'chest'),
    'tie_r': ((156, 116, 32), (164, 166, 38), 'chest'),
    'arm_l': ((88, 122, 0), (62, 144, 8), 'chest'),
    'fore_l': ((62, 144, 8), (40, 116, 24), 'arm_l'),
    'hand_l': ((40, 114, 24), (32, 92, 28), 'fore_l'),
    'arm_r': ((168, 122, 0), (194, 148, 4), 'chest'),
    'fore_r': ((194, 148, 4), (200, 178, 18), 'arm_r'),
    'hand_r': ((200, 178, 18), (200, 202, 24), 'fore_r'),
    'thigh_l': ((108, 190, 0), (102, 214, 4), 'hips'),
    'shin_l': ((102, 214, 4), (98, 236, 0), 'thigh_l'),
    'thigh_r': ((148, 190, 0), (154, 214, 4), 'hips'),
    'shin_r': ((154, 214, 4), (158, 236, 0), 'thigh_r'),
    'tail': ((CX, 180, -26), (184, 200, -50), 'hips'),
    'fluke': ((186, 200, -50), (226, 178, -58), 'tail'),
}


def legs(m):
    m.part('hips')
    m.lathe(CX, [(160, 0), (161, 37), (168, 40), (188, 42), (200, 34), (202, 0)], lambda i, j: SHORTS_DK if i == 1 else SHORTS, 14, 0, 0.82)
    for s in (-1, 1):  # the drawstring's bow
        m.tube([(CX, 166, 35, 2.4), (CX + s * 9, 162, 36, 2.6), (CX + s * 11, 169, 36, 2.4), (CX, 167, 35, 2.2)], CORD, 4)
        m.tube([(CX, 167, 35, 2.2), (CX + s * 5, 180, 37, 2.4)], CORD, 4)
        m.ball((CX, 167, 36.5), (3.4, 3.4, 2.6), CORD, 5, 3)
    for s, n in ((-1, 'l'), (1, 'r')):
        hip, knee, foot = BONES[f'thigh_{n}'][0], BONES[f'shin_{n}'][0], BONES[f'shin_{n}'][1]
        m.part(f'thigh_{n}')
        m.tube([(hip[0], hip[1] - 2, 0, 19), (hip[0] , 200, 2, 21), (knee[0], 209, 3, 21)], SHORTS, 8)
        m.tube([(knee[0], 205, 3, 21.6), (knee[0], 210, 3, 21.8)], SHORTS_DK, 8)
        m.tube([(knee[0], 204, 3, 13), (knee[0], 214, 4, 13)], HIDE, 6)
        m.part(f'shin_{n}')
        m.tube([(*knee, 13), (*foot[:2], 2, 11)], HIDE, 7)
        x, y, z = foot
        m.ball((x + s * 4, y + 4, z + 14), (16, 9, 22), HIDE, 8, 4)
        for d in (-1, 0, 1):  # webbed toes
            m.tube([(x + s * 4 + d * 8, y + 5, z + 26, 7), (x + s * 5 + d * 13, y + 8, z + 41 - abs(d) * 3, 5)], HIDE_LT if d == 0 else HIDE, 5, 0.7)
    m.part('tail')
    m.tube(spline([(CX, 176, -22, 20), (150, 192, -42, 17), (172, 202, -50, 12), (190, 198, -50, 9)], 4), HIDE, 7)
    m.part('fluke')
    m.tube([(186, 200, -50, 9), (198, 194, -52, 7)], HIDE, 6)
    m.plate([(194, 200, -48), (206, 178, -46), (232, 150, -46), (222, 184, -46), (228, 206, -46), (238, 226, -46), (210, 212, -46)], 8, HIDE_DK, 1)


def body(m):
    m.part('chest')
    trunk = Face(m.lathe(CX, [(104, 16), (110, 34), (120, 45), (136, 47), (152, 43), (168, 40), (172, 0)], lambda i, j: BELLY if j in (15, 0, 1, 14, 13, 2) else HIDE, 16, 0, 0.82))
    # His beach body.
    m.lie(trunk, [(CX - 24, 132), (CX - 12, 138), (CX, 134), (CX + 12, 138), (CX + 24, 132)], BELLY_DK, 1.7)
    m.lie(trunk, [(CX, 135), (CX, 158)], BELLY_DK, 1.4)
    m.ball(trunk.front(CX, 160, 0.4), (2.4, 2, 1.4), BELLY_DK, 5, 2)
    for s in (-1, 1):
        m.ball((CX + s * 38, 120, 0), (18, 17, 18), HIDE, 8, 4)
    # The towel lies round his neck, an end down each side.
    m.tube([(CX + math.sin(a) * 35, 111 + 4 * math.cos(a), math.cos(a) * 27, 9) for a in (2 * math.pi * j / 11 for j in range(11))], lambda i, j: CREAM, 5, 1.0, True)
    for s, n, l in ((-1, 'tie_l', 42), (1, 'tie_r', 50)):
        m.part(n)
        x = CX + s * 30
        cols = (CREAM, CORAL, CREAM, TEAL, CREAM)
        rows = []
        for k in range(6):
            t = k / 5
            w, y, z = 11 + 3 * t, 110 + l * t, 32 + 8 * math.sin(t * 2.4)
            rows.append([(x + s * 5 * t + a * w, y, z + 3 * math.sin(a * 4) + 3) for a in (-1, -.33, .33, 1)] + [(x + s * 5 * t + a * w, y, z + 3 * math.sin(a * 4) - 4) for a in (1, .33, -.33, -1)])
        m.rings(rows, lambda i, j: cols[i])
        for a in (-.8, 0, .8):
            m.tube([(x + s * 5 + a * 12, 109 + l, 37, 2.4), (x + s * 6 + a * 13, 117 + l, 37, 1.6)], CREAM, 4)


def hand(m, p, up, s, open_=False):
    """A four-fingered shark's fist, or his open palm."""
    x, y, z = p
    m.ball(p, (14, 14, 11), HIDE, 7, 4)
    if open_:
        for a in (-46, -16, 14, 44):
            t = math.radians(a - 14)
            m.tube([(x + math.sin(t) * 9, y - math.cos(t) * 9, z + 3, 5.2), (x + math.sin(t) * 26, y - math.cos(t) * 25, z + 9, 4)], HIDE_LT, 4)
        m.ball((x, y, z + 7), (9.6, 10, 5), BELLY, 7, 3)
        m.tube([(x + 9, y + 3, z + 5, 5), (x + 20, y - 4, z + 12, 4.2)], HIDE_LT, 5)
    else:
        for k in range(4):
            m.ball((x - 9.6 + k * 6.4, y + up * 5, z + 9), (4.4, 8, 6), HIDE_LT if k % 2 else HIDE, 5, 3)
        m.tube([(x - s * 11, y - up * 4, z + 6, 5), (x, y - up * 3, z + 14, 4.6), (x + s * 5, y - up * 2, z + 14, 4)], HIDE_LT, 5)


def arms(m):
    for n, s in (('l', -1), ('r', 1)):
        a, b, c = (Vector(v) for v in (BONES[f'arm_{n}'][0], BONES[f'fore_{n}'][0], BONES[f'fore_{n}'][1]))
        m.part(f'arm_{n}')
        m.tube([(*a, 15), (*a.lerp(b, .5), 16.5), (*b, 13)], HIDE, 7)
        m.part(f'fore_{n}')
        m.tube([(*b, 13), (*b.lerp(c, .4), 15), (*c, 10.5)], HIDE, 7)
        # A fin off each forearm.
        q, e = b.lerp(c, .15), b.lerp(c, .8)
        o = Vector((s * 26, 6, -6)) + b.lerp(c, .1)
        m.rings([[tuple(q + Vector((s * 8, 0, 4))), tuple(e + Vector((s * 8, 0, 4))), tuple(e + Vector((s * 8, 0, -4))), tuple(q + Vector((s * 8, 0, -4)))], [tuple(o)]], HIDE_DK)
    m.part('hand_l')
    hand(m, (37, 104, 27), -1, -1, True)
    m.part('hand_r')
    hand(m, (200, 190, 21), 1, 1)


def head(m):
    m.part('head')
    skull = m.egg((HX, 58, 0), (48, 44, 42), HIDE, 14, 8)
    m.tube([(HX, 96, -4, 32), (HX + 4, 112, -4, 33)], HIDE, 9)
    # The snout: a blunt cone toward the eye, tipped up, pale beneath.
    m.tube(spline([(HX, 65, 22, 35), (HX, 66, 46, 27), (HX, 65, 64, 17), (HX, 64, 73, 8)], 4), HIDE, 10, 0.5)
    m.ball((HX, 74, 30), (38, 11, 33), BELLY, 11, 4)
    for s in (-1, 1):
        m.ball((HX + s * 7, 59, 70), (2.6, 2, 1.8), INK, 5, 3)
        for k in range(3):  # gills
            m.lie(skull, [(HX + s * (40 + k * 1.4), 68 + k * 8), (HX + s * (43 + k), 78 + k * 8)], HIDE_DK, 1.8, 4, 1.0) if k < 2 else None
    # The grin: gums, dark, and a row of teeth as long as fingers; its corners go up into his cheeks.
    m.ball((HX, 85, 14), (43, 15, 32), MOUTH, 10, 4)
    m.tube([(HX - 46, 70, 10, 4), (HX - 38, 77, 26, 5), (HX - 20, 80, 41, 5.4), (HX, 81, 47, 5.4), (HX + 20, 80, 41, 5.4), (HX + 38, 77, 26, 5), (HX + 46, 70, 10, 4)], GUMS, 6)
    for k in range(9):
        t = (k - 4) / 4
        a = t * 1.25
        fang(m, HX + math.sin(a) * 42, 80 - abs(t) ** 2 * 8, 4 + math.cos(a) * 44, 11.5, 17 - abs(t) * 4, TOOTH, 7)
    # The dorsal fin stands up behind the shades.
    m.rings([[(HX - 20, 20, 2), (HX - 16, 20, 10), (HX + 26, 26, -24), (HX + 22, 26, -32)], [(HX + 2, -2, -14), (HX + 5, -2, -7), (HX + 25, 4, -25), (HX + 22, 4, -32)], [(HX + 28, -26, -32)]], HIDE_DK)
    m.part('ok')
    for s in (-1, 1):
        x = HX + s * 21
        p = skull.front(x, 43, 0)
        m.ball((p[0], p[1], p[2]), (15.5, 14.5, 9), '#fffdf6', 10, 5)
        m.ball((p[0] - s * 3, p[1] + 1.5, p[2] + 7.4), (6.8, 8, 3), INK, 7, 4)
        m.ball((p[0] - s * 3 - 2.4, p[1] - 1.6, p[2] + 10), (2.3, 2.3, 1.2), WHITE, 5, 2)
        m.tube([(x - s * 15, 37, p[2] + 11, 4.4), (x, 29, p[2] + 9, 5.2), (x + s * 18, 19, p[2] + 1, 4)], '#223650', 6)
    m.part('daze')
    for s in (-1, 1):
        x = HX + s * 21
        m.spiral_eye(skull, x, 45, 14.5, BACK)
        pz = skull.front(x, 45, 0)[2] - BACK
        m.tube([(x - s * 14, 29, pz + 6, 3.6), (x, 28, pz + 6, 4.4), (x + s * 15, 35, pz + 1, 3.4)], '#223650', 5)
    m.part('jaw')
    # The under jaw: white, square, its teeth standing up outside the upper ones' gaps.
    m.tube([(HX - 41, 82, 4, 8), (HX - 34, 95, 24, 11), (HX - 15, 101, 38, 12), (HX + 15, 101, 38, 12), (HX + 34, 95, 24, 11), (HX + 41, 82, 4, 8)], BELLY, 8)
    m.ball((HX, 101, 14), (34, 12, 28), BELLY, 10, 4)
    m.tube([(HX - 34, 88, 23, 4), (HX - 15, 93, 38, 4), (HX + 15, 93, 38, 4), (HX + 34, 88, 23, 4)], GUMS, 5)
    m.ball((HX, 94, 22), (20, 5, 18), '#ff7f96', 8, 3)
    for k in range(8):
        t = (k - 3.5) / 3.5
        a = t * 1.05
        fang(m, HX + math.sin(a) * 38, 93 - abs(t) * 5, 4 + math.cos(a) * 39, 9.6, -(12 - abs(t) * 2), TOOTH, 6)


def shades(m):
    m.part('shades')
    for s in (-1, 1):
        x = HX + s * 18
        pts = [(-15, -8), (13, -9), (15, 2), (9, 9), (-10, 9), (-16, 1)]
        out = [(x + (a if s > 0 else -a), 20 + b * 0.9, 33 + (b + 9) * 0.5 - abs(x + (a if s > 0 else -a) - HX) * 0.16) for a, b in pts]
        m.plate(out[::s], 6, SHADE_, 1)
        m.strip((x - 8, 24, 38.4 - 2.6), (x + 2, 14, 34.4 - 2.6), 4, GLINT, 2.2)
        m.tube([(HX + s * 32, 18, 29, 2.8), (HX + s * 42, 26, 10, 2.8), (HX + s * 46, 40, -10, 2.4)], SHADE_, 5)
    m.tube([(HX - 6, 16, 35, 2.8), (HX + 6, 16, 35, 2.8)], SHADE_, 5)


def build():
    m = BossModel('fin_rig')
    legs(m)
    body(m)
    arms(m)
    head(m)
    shades(m)
    return m


# -- the clips --------------------------------------------------------------------------------------------------
OUT = BACK * PX
DAZE = dict(ok=(0, 0, 0, 0, OUT, 0), daze=(0, 0, 0, 0, -OUT, 0), jaw=(10, 0, 0), shades=(26, 7, 0, 0, -0.6, -2.4))


def squat(a, side=0.0):
    """Knees bent `a` degrees with the feet where they were; `side`: the weight goes over one foot."""
    down = 46 * (1 - math.cos(math.radians(a))) * PX
    return dict(hips=(0, 0, 0, side, 0, -down), thigh_l=(-a, side * 2.4, 0), shin_l=(2 * a, 0, 0), thigh_r=(-a, side * 2.4, 0), shin_r=(2 * a, 0, 0))


def swish(k, lift=0.0):
    return dict(tail=(0, lift, k), fluke=(0, lift * 0.6, k * 1.5))


FLEX = dict(arm_l=(0, 56, 0), fore_l=(0, -30, 0), hand_l=(0, 14, 0), arm_r=(0, -78, 0), fore_r=(0, -84, 0), hand_r=(0, -14, 0))


def clips():
    f = lambda p, a, off=0.0: math.sin((p + off) * 2 * math.pi) * a

    def idle(p):
        # All the time in the world: he rolls from hip to hip, the palm goes out ("what can you do?"), the fist beats time.
        return over(squat(12 + f(2 * p, 5), f(p, 3)), swish(f(p, 20, .1), f(2 * p, 5)), dict(
            chest=(2 + f(2 * p, 3), f(p, -6), f(p, 9, .1)), head=(3 + f(2 * p, 3.4, .2), f(p, 8, -.05), f(p, -14, .1)), shades=(f(2 * p, 3, .1), 0, 0), jaw=(3 + f(2 * p, 4), 0, 0),
            tie_l=(f(2 * p, 7), f(p, 5, .2), 0), tie_r=(f(2 * p, 7, .1), f(p, 5, .2), 0),
            arm_l=(f(p, 6), 4 + f(p, 9), 0), fore_l=(f(p, 8), -8 + f(2 * p, 8), 0), hand_l=(f(2 * p, 12, -.2), -12 + f(p, 10), 0),
            arm_r=(f(p, 6), -14 + f(2 * p, 4, .3), 0), fore_r=(-24 + f(2 * p, 14), 0, 0), hand_r=(f(2 * p, 9), 0, 0)))

    def gloat(p):
        # The beach body: both arms up and flexed, hips going, jaw wide.
        q, h = abs(math.sin(p * 4 * math.pi)), f(p, 1)
        return over(squat(20 - 16 * q, h * 5), swish(h * 34, 14 * q), FLEX, dict(
            hips=(0, 0, 0, 0, 0, 2.6 * q), chest=(-8 + 8 * q, h * -9, 0), head=(-10 + 10 * q, h * 13, h * 10), jaw=(16 * q, 0, 0), shades=(0, h * 6, 0, 0, 0, 2.2 * q),
            fore_l=(0, 10 * q, 0), fore_r=(0, -12 * q, 0), tie_l=(-26 * q, 0, 0), tie_r=(-26 * q, 0, 0)))
    # The roar of his painting: chest out, both fists up, the whole mouth open.
    roar = over(squat(18), FLEX, swish(20, 16), dict(hips=(0, 0, 0, 0, 2, -2), chest=(-18, -6, 8), head=(-10, 6, -8), jaw=(38, 0, 0, 0, 0, -1.4), shades=(-10, 0, 0, 0, 0, 2.4), tie_l=(-50, 20, 0), tie_r=(-50, -20, 0),
                                                     thigh_l=(-14, 14, 0), thigh_r=(0, -16, 0)))
    shake = lambda k: over(roar, dict(head=(0, -4 * k, 5 * k), jaw=(4 * k, 0, 0), fore_l=(0, 9 * k, 0), fore_r=(0, 9 * k, 0), tie_l=(0, 9 * k, 0), tie_r=(0, 9 * k, 0), tail=(0, 0, 10 * k), fluke=(0, 0, 18 * k)))
    gather = over(squat(36), swish(-20), dict(chest=(28, 0, 0), head=(-10, 0, 0), jaw=(4, 0, 0), arm_l=(30, -6, 0), fore_l=(-20, -50, 0), arm_r=(40, -4, 0), fore_r=(-50, 0, 0)))
    attack = once(24, [(0, {}), (5, gather), (10, shake(1)), (13, shake(-1)), (16, shake(1)), (20, shake(-1)), (24, shake(0))])
    # He skims it like a flat stone: wound right round behind him, then the whole arm whips across.
    wind = over(squat(22, 3), swish(-30, 8), dict(
        hips=(0, 0, -16), chest=(4, 6, -42), head=(0, -4, 44), jaw=(14, 0, 0), arm_l=(-30, 34, 0), fore_l=(0, -20, 0), arm_r=(30, -70, -20), fore_r=(0, -30, 0), hand_r=(0, -20, 0), tie_l=(0, 20, 0), tie_r=(0, 20, 0)))
    skim = over(squat(30, -4), swish(40, 12), dict(
        hips=(0, 0, 18, 0, -7, 0), chest=(22, -6, 40), head=(-14, 4, -36), jaw=(26, 0, 0), shades=(-8, 0, 0, 0, 0, 1.4), arm_l=(20, 50, 0), fore_l=(0, -40, 0), arm_r=(-76, -40, 30), fore_r=(-20, 0, 0), hand_r=(-10, 0, 0),
        tie_l=(-40, -24, 0), tie_r=(-40, -24, 0)))
    after = over(squat(18), swish(-10), dict(chest=(12, 0, 14), head=(-4, 0, -10), arm_r=(-20, -10, 10), arm_l=(8, 10, 0), jaw=(8, 0, 0)))
    throw = once(15, [(0, shake(0)), (3, wind), (5, skim), (7, over(skim, dict(chest=(4, 0, 8), arm_r=(6, 14, 8)))), (11, after), (15, {})])
    knock = over(DAZE, swish(-30, 24), dict(
        hips=(0, 0, 0, 0, 4, 1), chest=(-22, -8, 14), head=(-18, 10, 12), jaw=(26, 0, 0), shades=(-20, 20, 0, 2, 0, 9), arm_l=(10, 70, 0), fore_l=(0, -50, 0), arm_r=(10, -80, 0), fore_r=(0, -40, 0), tie_l=(-60, 20, 0), tie_r=(-60, 10, 0),
        thigh_l=(-28, 10, 0), shin_l=(20, 0, 0), thigh_r=(-8, -12, 0), shin_r=(8, 0, 0)))
    limp = dict(arm_l=(-8, -20, 0), fore_l=(0, -126, 0), hand_l=(16, 8, 0), arm_r=(-12, 14, 0), fore_r=(0, 0, 0), hand_r=(14, 0, 0))
    buckle = over(DAZE, squat(32), dict(chest=(18, 6, -8), head=(4, -10, -6), arm_l=(16, 0, 0), fore_l=(0, -60, 0), arm_r=(16, 0, 0)))
    hit = once(12, [(0, DAZE), (2, knock), (6, buckle), (9, over(DAZE, squat(10), dict(head=(-4, 5, 0)))), (12, DAZE)])

    def dizzy(p):
        # Soaked: shoulders down, arms hanging, his head going round with the shades half off.
        return over(DAZE, limp, squat(20 + f(2 * p, 8), f(p, 5)), swish(f(p, 12), -14), dict(
            chest=(16 + f(p, 5, .25), f(p, 10), f(p, 6)), head=(-10 + f(p, 8, .3), f(p, 17, .1), f(p, 14, .2)), shades=(0, f(p, 8, -.1), 0),
            arm_l=(-10 + f(p, 12, .2), f(p, 6), 0), arm_r=(-10 + f(p, 12, .7), f(p, 6), 0), tie_l=(-16 + f(p, 10), f(p, 12), 0), tie_r=(-16 + f(p, 10), f(p, 12), 0), jaw=(8 + f(2 * p, 5), 0, 0)))
    sat = lambda k=0.0, up=0.0: over(DAZE, swish(26, 10), dict(
        hips=(-8, 0, 0, 0, 3, -15 + up), thigh_l=(-74 + k, 26, 0), shin_l=(6 - k, 0, 0), thigh_r=(-70 + k, -26, 0), shin_r=(4, 0, 0),
        chest=(16 + k, 6, 0), head=(-6 + k, 10, 8), jaw=(12, 0, 0), arm_l=(-20, -6, 0), fore_l=(-10, -112, 0), arm_r=(-20, -4, 0), fore_r=(-16, 0, 0), tie_l=(-24, 8, 0), tie_r=(-24, 8, 0)))
    reel = over(DAZE, swish(40, 20), dict(hips=(0, 0, 0, -3, 3, -2), chest=(-14, -16, 22), head=(-10, -12, 0), jaw=(20, 0, 0), arm_l=(0, 60, 0), fore_l=(0, -40, 0), arm_r=(0, -96, 0), fore_r=(0, -40, 0),
                                          tie_l=(-40, -20, 0), tie_r=(-40, -20, 0), thigh_l=(-40, 12, 0), shin_l=(46, 0, 0), thigh_r=(4, -8, 0), shin_r=(10, 0, 0)))
    defeat = once(34, [(0, DAZE), (3, knock), (9, reel), (16, sat(12, 1)), (19, sat(-12, 4)), (23, sat(6)), (28, sat(-2)), (34, sat())])
    return {'idle': cycle(56, 4, idle), 'attack': attack, 'throw': throw, 'hit': hit, 'dizzy': cycle(40, 4, dizzy), 'defeat': defeat, 'gloat': cycle(24, 2, gloat)}


if __name__ == '__main__':
    ends(build, BONES, clips(), 'fin_rig')
