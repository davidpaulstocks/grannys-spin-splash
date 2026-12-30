"""Chef Chop-Chop, the Kitchen's villain, with a skeleton: a fat chef in a stained double-breasted jacket, apron,
red neckerchief, puffy hat and curled moustache, a frying pan in one hand and his cleaver in the other. Drawn by
hand in code after our painting (public/sprites/visitors/chef_*.webp), in its pixels (256 box, x right, y down, z
toward the eye). His head sits where his weak point is (villains.data.ts); his pan is what he throws.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rigkit import *  # noqa: E402,F403

COAT, COAT_DK, APRON, STAIN = '#f3ead6', '#e2d5b8', '#fbf5e6', '#cdae78'
SKIN, SKIN_DK, NOSE, HAIR = '#f2b48c', '#dd9468', '#e8806a', '#2b2430'
SCARF, SCARF_DK, TROUSER, SHOE = '#c8323c', '#9c222e', '#3d3b4c', '#24222e'
IRON, IRON_DK, BLADE, HANDLE = '#4a4d5e', '#33354a', '#c6cedb~gold', '#8a5230~wood'

BONES = {
    'root': ((128, 206, 0), (128, 180, 0), None),
    'body': ((128, 200, 0), (128, 130, 0), 'root'),
    'belly': ((128, 150, 4), (128, 180, 40), 'body'),
    'apron': ((128, 184, 20), (128, 226, 34), 'body'),
    'head': ((128, 116, 2), (128, 66, 4), 'body'),
    'jaw': ((128, 104, 6), (128, 118, 40), 'head'),
    'stache': ((128, 98, 44), (128, 90, 60), 'head'),
    'brow_l': ((114, 72, 34), (100, 68, 34), 'head'),
    'brow_r': ((142, 72, 34), (156, 68, 34), 'head'),
    'eyes': ((128, 80, 34), (128, 70, 40), 'head'),
    'woozy': ((128, 80, 34), (128, 70, 40), 'head'),
    'wince': ((128, 80, 34), (128, 70, 40), 'head'),
    'stars': ((128, 20, 0), (128, 0, 0), 'head'),
    'hat': ((128, 60, 0), (128, 40, 0), 'head'),
    'puff': ((128, 42, 0), (128, 14, 0), 'hat'),
    'arm_l': ((84, 132, 4), (54, 160, 14), 'body'),
    'fore_l': ((54, 160, 14), (46, 124, 34), 'arm_l'),
    'pan': ((46, 122, 36), (42, 78, 40), 'fore_l'),
    'arm_r': ((172, 132, 4), (202, 160, 14), 'body'),
    'fore_r': ((202, 160, 14), (210, 124, 34), 'arm_r'),
    'cleaver': ((210, 122, 36), (214, 80, 40), 'fore_r'),
    'leg_l': ((106, 200, 0), (98, 236, 8), 'root'),
    'leg_r': ((150, 200, 0), (158, 236, 8), 'root'),
}


def fist(m, x, y, z, s):
    """A fat hand closed round an upright handle: a palm, four knuckles and a thumb."""
    m.ball((x, y, z - 3), (11, 12, 10), SKIN, 7, 4)
    for i in range(3):
        yy = y - 7 + i * 6.5
        m.ball((x - s * 1, yy, z + 5), (10.5, 3.9, 6.5), SKIN, 6, 3)


def build():
    m = RigModel('chef_rig')
    # -- trunk --------------------------------------------------------------------------------------------
    m.part('body')
    m.lathe(128, [(112, 0), (115, 30), (124, 46), (142, 57), (166, 62), (188, 58), (203, 44), (207, 0)], COAT, 14, -4, 0.84)
    neck = [(128 + math.sin(a) * 34, 123 + math.cos(a) * 5, 2 + math.cos(a) * 32, 8.5) for a in (2 * math.pi * j / 12 for j in range(12))]
    m.tube(neck, SCARF, 6, 1.0, True)
    m.ball((128, 133, 43), (9, 8, 7), SCARF_DK, 8, 5)
    for s, dy in ((-1, 0), (1, 4)):
        m.plate([(128 + s * 2, 133, 50), (128 + s * 17, 148 + dy, 60), (128 + s * 11, 160 + dy, 63), (128 + s * 2, 148, 60)], 5, SCARF, 1)
    m.part('belly')
    tum = m.egg((128, 162, 10), (56, 38, 50), COAT, 15, 7)
    m.tube([(*tum.front(150 - (y - 130) * 0.12, y, -0.5), 1.3) for y in range(134, 170, 11)], COAT_DK, 3)
    for y in (144, 158):
        for x in (104, 152):
            m.ball(tum.front(x, y, -0.5), (4.6, 4.6, 3.2), '#fff6e0', 6, 3)
    for x, y, r in ((116, 156, 5), (166, 152, 5)):
        m.ball(tum.front(x, y, -1.6), (r, r * 0.72, 2.4), STAIN, 6, 3, 20)
    # -- the apron: a curved sheet tied round the waist ----------------------------------------------------
    m.part('apron')
    n, rows = 8, []
    for y, r, d in ((168, 61, 56), (186, 62, 59), (204, 67, 60)):
        ang = [math.radians(-82 + 164 * i / (n - 1)) for i in range(n)]
        dip = [6 * math.cos(a) if y > 200 else 0 for a in ang]
        wave = [(2.5 if i % 2 else -2.5) if y > 200 else 0 for i in range(n)]
        out = [(128 + math.sin(a) * (r + w), y + q, math.cos(a) * (d + w)) for a, q, w in zip(ang, dip, wave)]
        back = [(128 + math.sin(a) * (r - 5), y + q, math.cos(a) * (d - 5)) for a, q in zip(ang, dip)][::-1]
        rows.append(out + back)
    m.rings(rows, APRON)
    for x, y, r in ((108, 188, 6), (146, 194, 7)):
        a = math.asin((x - 128) / 62)
        m.ball((x, y, math.cos(a) * 58), (r, r * 0.7, 2.6), STAIN, 6, 3, -15)
    m.part('body')  # its band and the bow at his side
    m.tube([(128 + math.sin(a) * 60.5, 169, math.cos(a) * 55 - 1, 3.6) for a in (2 * math.pi * j / 16 for j in range(16))], COAT_DK, 3, 1.0, True)
    for s in (-1, 1):
        m.ball((60, 170 + s * 9, -8), (11, 5.5, 5), APRON, 6, 4, s * 34)
    # -- legs ----------------------------------------------------------------------------------------------
    for s, n_ in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n_)
        x = 128 + s * 26
        m.tube([(x, 196, 0, 21), (x + s * 5, 218, 2, 17.5), (x + s * 7, 232, 2, 15)], TROUSER, 9)
        m.ball((x + s * 10, 241, 11), (15, 9, 22), SHOE, 9, 4)
    # -- head ----------------------------------------------------------------------------------------------
    m.part('head')
    skull = m.egg((128, 84, 4), (33, 31, 33), SKIN, 13, 7)
    m.ball((128, 100, 6), (38, 19, 32), SKIN, 11, 4)  # jowls
    m.ball((128, 87, 43), (10.5, 10, 11), NOSE, 9, 5)
    for s in (-1, 1):
        m.ball((128 + s * 35, 88, 0), (6.5, 10, 6), SKIN_DK, 7, 4)
        m.ball((128 + s * 25, 95, 30), (9, 7, 6), '#ee9a7c', 7, 4)  # cheeks
        m.ball((128 + s * 30, 72, -3), (7, 15, 18), HAIR, 7, 4)  # hair at the sides
        m.tube([(128 + s * 34, 68, 10, 4), (128 + s * 36, 78, 13, 3), (128 + s * 35, 86, 14, 1.4)], HAIR, 5)
    m.ball((128, 70, -14), (32, 24, 22), HAIR, 8, 4)
    m.ball((128, 107, 28), (19, 9, 11), '#4b1a24', 10, 4)  # the dark of his mouth
    m.box((128, 104, 38), (26, 6.5, 4), WHITE, 0)  # the grin's upper teeth
    m.part('jaw')
    m.ball((128, 117, 13), (28, 10.5, 26), SKIN, 11, 5)
    m.box((128, 110.5, 37), (22, 5, 4), WHITE, 0)
    m.ball((128, 114, 37), (15, 3, 4), '#d97a68', 7, 3)
    m.part('stache')
    for s in (-1, 1):
        pts = [(128 + s * 1, 95, 48, 4.6), (128 + s * 12, 97, 47, 6.2), (128 + s * 25, 99, 42, 5.2), (128 + s * 38, 95, 37, 3.6), (128 + s * 45, 85, 36, 2.4), (128 + s * 40, 78, 37, 1.5)]
        m.tube(spline(pts, 7), HAIR, 6, 0.8)
    for s, n_ in ((-1, 'brow_l'), (1, 'brow_r')):
        m.part(n_)
        a, b, c = skull.front(128 + s * 5, 75, 3), skull.front(128 + s * 16, 68, 3), skull.front(128 + s * 28, 65, 2)
        m.tube(spline([(*a, 4.2), (*b, 5), (*c, 2)], 5), HAIR, 7, 0.8)
    m.part('eyes')
    for s in (-1, 1):
        p = skull.front(128 + s * 14, 79, -2.5)
        m.ball(p, (9.5, 8.5, 5.5), WHITE, 8, 4)
        m.ball((p[0] - s * 1.5, p[1] + 0.6, p[2] + 4.2), (4, 4.6, 2.2), INK, 7, 3)
        m.ball((p[0] - s * 1.5 - 1.2, p[1] - 1.2, p[2] + 6), 1.3, WHITE, 4, 2)
    m.part('woozy')  # dazed: eyes crossed on his nose under heavy lids, one lower than the other, and his tongue out
    for s, big, low in ((-1, 14, -1), (1, 12, 2)):
        p = skull.front(128 + s * 15, 78 + low, -1)
        m.ball(p, (big, big, 7), WHITE, 10, 5)
        m.ball((p[0] - s * 5.6, p[1] + 4, p[2] + 6), (4.8, 5.2, 2.6), INK, 7, 3)
        m.ball((p[0] + s * 0.4, p[1] - 9.4, p[2] + 1.6), (big + 1.4, 6.8, 8), SKIN_DK, 9, 4, s * 10)
    m.ball((137, 116, 44), (8, 11, 5), '#e8707c', 8, 4, -8)
    m.part('wince')  # hit: both eyes screwed shut
    for s in (-1, 1):
        q = [skull.front(128 + s * x, y, 3) for x, y in ((23, 71), (8, 80), (23, 88))]
        m.tube([(*v, 2.9) for v in q], INK, 5)
    m.part('stars')
    star_ring(m, (128, 18, 0), 58, 5, 18, '#ffe04a')
    # -- hat -----------------------------------------------------------------------------------------------
    m.part('hat')
    m.lathe(128, [(35, 0), (36, 27), (39, 30), (58, 33), (63, 33.5), (64, 0)], lambda i, j: COAT_DK if j % 3 == 2 and i == 2 else WHITE, 15, 0)
    m.part('puff')
    m.ball((128, 21, 0), (34, 20, 32), WHITE, 7, 3)
    for i in range(7):
        a = 2 * math.pi * i / 7
        m.ball((128 + math.sin(a) * 27, 23 - 4 * math.cos(a * 2), math.cos(a) * 24), (17, 15, 16), WHITE if i % 2 else '#f4eedd', 7, 3)
    m.ball((121, 9, 6), (18, 11, 17), WHITE, 8, 4)
    m.ball((141, 10, -3), (16, 10, 16), '#f4eedd', 8, 4)
    # -- arms ----------------------------------------------------------------------------------------------
    for s, up, low in ((-1, 'arm_l', 'fore_l'), (1, 'arm_r', 'fore_r')):
        X = lambda dx: 128 + s * dx
        m.part(up)
        m.tube(spline([(X(42), 130, 2, 18), (X(60), 144, 8, 19), (X(74), 158, 14, 17)], 3), COAT, 9)
        m.part(low)
        m.tube([(X(75), 158, 15, 15), (X(77), 148, 21, 14)], COAT_DK, 8)
        m.tube([(X(77), 152, 19, 11.5), (X(80), 138, 27, 10.5), (X(82), 126, 33, 8)], SKIN, 7)
        fist(m, X(82), 122, 36, s)
    # -- what he holds ---------------------------------------------------------------------------------------
    m.part('pan')
    m.tube([(48, 140, 36, 3.6), (46, 122, 37, 3.4), (44, 104, 38, 3)], HANDLE, 6)
    rows = []
    for d, r in ((-5, 0), (-5, 22), (4, 28), (6, 28), (5, 25.5), (-1.5, 20.5), (-1.5, 0)):
        rows.append([(41, 76, 38 + d)] if r == 0 else [(41 + math.sin(a) * r, 76 - math.cos(a) * r, 38 + d) for a in (2 * math.pi * j / 13 for j in range(13))])
    m.rings(rows, lambda i, j: IRON_DK if i in (4, 5) else IRON)
    m.ball((40, 77, 38), (15, 13.5, 2.6), '#fffdf2', 10, 3)  # his egg, always on
    m.ball((43, 75, 40), (6.6, 6.6, 4.6), '#ffb52e', 8, 4)
    m.part('cleaver')
    m.tube([(209, 142, 36, 4), (210, 122, 37, 4), (211, 104, 38, 3.6)], HANDLE, 6)
    m.plate([(199, 56, 40), (238, 50, 40), (241, 98, 40), (202, 104, 40)], 5, BLADE, 1)
    m.plate([(236, 50.5, 39.4), (243, 49.5, 39.4), (246, 97, 39.4), (239.5, 98, 39.4)], 3.4, '#eef2f8~gold', 1)
    m.ball((207, 64, 40), (3, 3, 1.4), INK, 6, 2)
    return m


# -- how he moves -------------------------------------------------------------------------------------------------
HERE = (0, 0, 0)


def clips():
    f = sw

    def idle(p):
        look = f(p, 1, 0.1)
        return dict(
            body=(2 + f(p, 1.5, .25), f(p * 1, 2.6), f(p, 5, .1)), belly=(f(p * 2, 2.5), 0, 0, 0, 0, f(p * 2, 1)),
            head=(6 + f(p, 3, .3), -f(p, 4), look * 13), jaw=(f(p * 2, 2, .2), 0, 0, 0, 0, -0.4 - 0.4 * f(p * 2, 1, .2)),
            stache=(0, f(p * 3, 4), 0), brow_l=(0, 10 + f(p, 5, .4), 0, 0, 0, -0.8), brow_r=(0, -10 + f(p, 9, .15), 0, 0, 0, -0.4 + f(p, 1.6, .15)),
            hat=(f(p, 3, .45), f(p, 4, .55), 0), puff=(f(p, 5, .35), f(p, 7, .45), 0),
            arm_l=(f(p, 5, .3), 4 + f(p, 6, .2), 0), fore_l=(f(p * 2, 6, .1), f(p, 7, .3), 0), pan=(f(p * 2, 8), f(p, 10, .35), 0),
            arm_r=(f(p, 5, .8), -4 + f(p, 5, .7), 0), fore_r=(f(p * 2, 10, .5), f(p, 6, .8), 0), cleaver=(f(p * 2, 9, .4), 0, 0),
            apron=(f(p, 3, .6), f(p, 3, .3), 0))

    def walk(p):
        s, up = f(p, 1), abs(f(p, 1, .25))
        return dict(
            root=(0, 0, 0, 0, 0, 2.4 * up), body=(6, s * 6, s * 9), belly=(up * 5, 0, 0, 0, 0, 1.6 - 3 * up), head=(2, -s * 5, -s * 7),
            brow_l=(0, 12, 0, 0, 0, -0.8), brow_r=(0, -12, 0, 0, 0, -0.8), jaw=(0, 0, 0, 0, 0, -0.5),
            hat=(0, s * 4, 0), puff=(up * 7, f(p, 10, .85), 0), leg_l=(-s * 34, 0, 0, 0, 0, max(0, s) * 3), leg_r=(s * 34, 0, 0, 0, 0, max(0, -s) * 3),
            arm_l=(s * 16, 6, 0), arm_r=(-s * 16, -6, 0), fore_l=(s * 8, 0, 0), fore_r=(-s * 8, 0, 0), apron=(-abs(s) * 14, s * 5, 0))
    angry = dict(brow_l=(0, 20, 0, 0, -0.6, -2), brow_r=(0, -20, 0, 0, -0.6, -2))
    sad = dict(brow_l=(0, -30, 0, -1.5, -0.8, 5), brow_r=(0, 30, 0, 1.5, -0.8, 3), eyes=GONE, woozy=HERE)
    ouch = dict(brow_l=(0, 30, 0, 0, -0.6, -1.2), brow_r=(0, -30, 0, 0, -0.6, -1.2), eyes=GONE, wince=HERE)

    def cocked(i, spin):
        """The pan high over his shoulder, turning in his hand, his whole weight behind it."""
        t = 1 if i % 2 else -1
        return dict(
            angry, root=(0, 0, 0, 0, 0, 0.4), body=(-7, 5 + t * 0.8, 20), belly=(-4, 0, 0, 0, -1, 1), head=(12, -4, -20),
            jaw=(16, 0, 0, 0, 0, -2.7), stache=(0, t * 5, 0), puff=(-6, 10, 0), hat=(-4, 4, 0),
            arm_l=(-10, 36 + t * 2, 0), fore_l=(4, -40, 0), pan=(0, t * 7, spin), arm_r=(16, -26, 0), fore_r=(20, 34, 0), cleaver=(20, 0, 0),
            leg_l=(8, 8, 0), leg_r=(-14, -8, 0), apron=(8, 5, 0))
    wind = once(40, [
        (0, dict(angry, body=(2, 0, 0), head=(4, 0, 0))),
        (4, dict(angry, root=(0, 0, 0, 0, 0, -2.5), body=(16, -4, -14), belly=(8, 0, 0, 0, 0, -2), head=(6, 0, 12), jaw=(0, 0, 0, 0, 0, 0.5),
                 arm_l=(22, -18, 0), fore_l=(30, 0, 0), arm_r=(-10, -14, 0), puff=(14, 0, 0))),
        *[(9 + 3 * i, cocked(i, -120 * i)) for i in range(11)],
    ])
    throw = once(24, [
        (0, cocked(0, -360)),
        (3, dict(angry, root=(0, 0, 0, 0, -3, 1), body=(-12, 8, 30), head=(6, -6, -26), jaw=(20, 0, 0, 0, 0, -3.2), arm_l=(10, 44, 0), fore_l=(-34, -44, 0), pan=(0, 0, 0),
                 arm_r=(-20, -30, 0), fore_r=(30, 10, 0), leg_l=(14, 8, 0), leg_r=(-26, -8, 0), puff=(-16, 8, 0))),
        (6, dict(angry, root=(0, 0, 0, 0, -8, -2), body=(20, -4, -30), belly=(8, 0, 0, 0, -2, 0), head=(-12, 2, 24), jaw=(18, 0, 0, 0, 0, -3.0), arm_l=(-64, 40, 0), fore_l=(100, -40, 0), pan=(20, 0, 0),
                 arm_r=(20, -10, 0), fore_r=(60, 40, 0), leg_l=(24, 6, 0), leg_r=(-30, -8, 0), puff=(26, 0, 0), hat=(8, 0, 0), apron=(-16, 0, 0))),
        (7, dict(angry, root=(0, 0, 0, 0, -8, -2), body=(24, -6, -38), belly=(8, 0, 0, 0, -2, 0), head=(-14, 2, 28), jaw=(14, 0, 0, 0, 0, -2.6), arm_l=(-56, 24, 0), fore_l=(130, -24, 0), pan=GONE,
                 arm_r=(24, -6, 0), fore_r=(70, 44, 0), leg_l=(24, 6, 0), leg_r=(-30, -8, 0), puff=(28, 0, 0), hat=(8, 0, 0), apron=(-18, 0, 0))),
        (11, dict(angry, root=(0, 0, 0, 0, -6, -2), body=(22, -8, -42), head=(-12, 2, 32), jaw=(6, 0, 0, 0, 0, -1.5), arm_l=(-10, -10, 0), fore_l=(150, 0, 0), pan=GONE,
                  arm_r=(16, -6, 0), fore_r=(60, 40, 0), leg_l=(20, 6, 0), leg_r=(-24, -8, 0), puff=(-8, 0, 0), apron=(4, 0, 0))),
        (18, dict(angry, body=(8, 0, 16), head=(2, 0, -12), arm_l=(50, 6, 0), fore_l=(110, 0, 0), pan=GONE, puff=(4, 0, 0))),
        (20, dict(angry, body=(6, 0, 12), head=(2, 0, -8), arm_l=(34, 6, 0), fore_l=(70, 0, 0), pan=(20, 0, 0))),
        (24, dict(body=(2, 0, 0), head=(6, 0, 0), pan=(0, 0, 0))),
    ])
    hit = once(12, [
        (0, dict(eyes=(0, 0, 0))),
        (1, dict(ouch, body=(-10, 0, 0))),
        (2, dict(ouch, root=(0, 0, 0, 0, 4, 1), body=(-22, 8, 12), belly=(14, 0, 0, 0, 0, 3), head=(4, 12, 14), jaw=(18, 0, 0, 0, 0, -2.6), stache=(-24, 0, 0), hat=(-14, 10, 0, 0, 0, 4), puff=(-26, 16, 0),
                 arm_l=(-30, 40, 0), arm_r=(-30, -44, 0), fore_l=(0, -60, 0), fore_r=(0, 60, 0), leg_l=(-14, 0, 0), leg_r=(-24, 0, 0), apron=(-24, 0, 0))),
        (6, dict(ouch, body=(12, -5, -6), belly=(-10, 0, 0, 0, 0, -2), head=(8, -6, -8), jaw=(6, 0, 0, 0, 0, -1.5), hat=(8, -6, 0), puff=(20, -10, 0), stache=(16, 0, 0), arm_l=(6, 12, 0), arm_r=(6, -12, 0), apron=(12, 0, 0))),
        (12, dict(ouch, body=(4, 0, 0), head=(6, 0, 0))),
    ])

    def dizzy(p):
        """Out on his feet: he goes round on the spot, his head rolling after him with its face to the player, his arms dead weight."""
        return dict(
            sad, stars=(0, 0, -360 * p), root=(0, 0, 0, f(p, 2.5), 0, -1.2 + f(p * 2, .5)), body=(5 + f(p, 6, .25), f(p, 13), f(p, 6, .5)), belly=(f(p * 2, 5), 0, 0, 0, 0, f(p * 2, 1.4)),
            head=(2 + f(p, 7, .1), f(p, 24, .86), f(p, 8, .4)), jaw=(10, 0, 0, 0, 0, -3.2 + f(p, .8)), stache=(6, f(p * 2, 6), 0), hat=(-6, 12 + f(p, 7, .3), 0, 1, 0, 0.6), puff=(f(p, 8, .6), 12 + f(p, 16, .6), 0),
            arm_l=(f(p, 12), -16 + f(p, 12, .9), 0), fore_l=(150, 20 + f(p, 12, .85), 0), pan=(10 + f(p, 14, .3), 0, 0), arm_r=(f(p, 12, .5), 16 + f(p, 12, .9), 0), fore_r=(150, -20 + f(p, 12, .85), 0), cleaver=(10 + f(p, 14, .7), 0, 0),
            leg_l=(f(p, 8), 8 + f(p, 4), 0), leg_r=(-f(p, 8), -8 + f(p, 4), 0), apron=(f(p, 6, .4), f(p, 7, .7), 0))

    def gloat(p):
        b = abs(f(p, 1))
        return dict(
            angry, root=(0, 0, 0, 0, 0, b * 3), body=(-12 + b * 5, f(p, 4), f(p, 5)), belly=(b * 8, 0, 0, 0, -b * 1.5, 3 - b * 5), head=(-14 + b * 8, -f(p, 6), 0), jaw=(14, 0, 0, 0, 0, -3.6 - b * 1.6),
            stache=(-8 * b, 0, 0), hat=(-4, f(p, 4), 0), puff=(12 - b * 22, f(p, 6), 0), arm_l=(-10, 14 + b * 16, 0), fore_l=(0, -34 - b * 10, 0), pan=(0, f(p, 24), 0),
            arm_r=(-10, -14 - b * 16, 0), fore_r=(0, 34 + b * 10, 0), cleaver=(0, f(p, 18, .5), 0), leg_l=(0, 6, 0), leg_r=(0, -6, 0), apron=(-10 * b, 0, 0))
    sat = dict(sad, root=(0, 0, 0, 0, 0, -15), leg_l=(-84, 0, -38, 0, -6, 4), leg_r=(-84, 0, 38, 0, -6, 4), belly=(0, 0, 0, 0, 0, -1), hat=(12, 16, 0, 1.5, 0, 0), puff=(26, 14, 0),
               fore_l=(150, 10, 0), arm_l=(0, 14, 0), pan=(-60, 40, 0), arm_r=(0, -14, 0), fore_r=(150, -10, 0), cleaver=(-50, -40, 0), apron=(-44, 0, 0))
    defeat = once(36, [
        (0, dict(sad)),
        (3, dict(sad, root=(0, 0, 0, 0, 0, 5), body=(-22, 8, 14), head=(0, 10, 14), jaw=(22, 0, 0, 0, 0, -3.2), hat=(-20, 12, 0, 0, 0, 5), puff=(-30, 16, 0), arm_l=(-20, 60, 0), fore_l=(0, -70, 0), arm_r=(-20, -60, 0), fore_r=(0, 70, 0),
                 leg_l=(-30, 14, 0), leg_r=(-14, -14, 0), belly=(12, 0, 0, 0, 0, 4), apron=(-30, 0, 0))),
        (9, dict(sad, root=(0, 0, 0, -2, 0, 0), body=(10, -14, -12), head=(12, -12, -14), jaw=(8, 0, 0, 0, 0, -2), hat=(6, -14, 0, 0, 0, 1), puff=(16, -20, 0), arm_l=(10, 34, 0), arm_r=(10, -60, 0), leg_l=(10, 0, 0), leg_r=(-24, 0, 0))),
        (15, dict(sad, root=(0, 0, 0, 2, 0, 1), body=(-14, 16, 10), head=(-6, 14, 12), jaw=(8, 0, 0, 0, 0, -2), hat=(6, 16, 0, 0, 0, 1), puff=(12, 22, 0), arm_l=(-10, 60, 0), arm_r=(-10, -30, 0), leg_l=(-30, 0, 0), leg_r=(6, 0, 0))),
        (21, dict(sat, stars=(0, 0, 0), root=(0, 0, 0, 0, 0, -17), body=(-12, 0, 0), belly=(0, 0, 0, 0, 0, -5), head=(18, 0, 0), jaw=(12, 0, 0, 0, 0, -3))),
        (25, dict(sat, stars=(0, 0, -60), root=(0, 0, 0, 0, 0, -13.5), body=(4, 0, 0), belly=(0, 0, 0, 0, 0, 3), head=(4, 6, 0), jaw=(4, 0, 0, 0, 0, -1))),
        (30, dict(sat, stars=(0, 0, -135), body=(0, 0, 0), head=(10, 12, 0), jaw=(4, 0, 0, 0, 0, -1))),
        (36, dict(sat, stars=(0, 0, -225), body=(2, 0, 0), head=(14, 16, 0), jaw=(4, 0, 0, 0, 0, -1))),
    ])
    return shown_only({'idle': cycle(60, 5, idle), 'walk': cycle(20, 2, walk), 'wind': wind, 'throw': throw, 'hit': hit, 'dizzy': cycle(48, 4, dizzy), 'gloat': cycle(16, 2, gloat), 'defeat': defeat}, 'woozy', 'wince', 'stars')


build().export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), BONES, clips())
