"""Glare, the one that throws: an orange desk lamp on claws, its bulb an angry eye and paper balls in its clip. Run: blender -b --python of_lamp.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from office_plan import *  # noqa: E402,F403

ENAMEL, ENAMEL_DK, ENAMEL_LT = '#f0803a', '#c25a22', '#ffa364'
BULB, BULB_LT = '#ffe58a', '#fff6cf'
BONES = {
    'body': ((128, 226, 0), (128, 204, 0), None),
    'arm1': ((128, 206, -6), (128, 150, -34), 'body'),
    'neck': ((128, 148, -36), (128, 98, -4), 'arm1'),
    'top': ((128, 96, -4), (128, 90, 40), 'neck'),
    'arm_l': ((100, 212, 14), (56, 204, 30), 'body'),
    'arm_r': ((156, 212, 14), (200, 200, 30), 'body'),
    'leg_l': ((98, 224, 0), (74, 236, 12), 'body'),
    'leg_r': ((158, 224, 0), (182, 236, 12), 'body'),
    'tie': ((128, 158, 0), (128, 190, 6), 'arm1'),
}


def rod(m, a, b, r, colour):
    m.tube([(*a, r), (*b, r)], colour, 6)


def spring(m, a, b, r):
    pts = []
    n = 26
    for i in range(n + 1):
        k = i / n
        t = k * math.pi * 2 * 6
        pts.append((a[0] + (b[0] - a[0]) * k + math.cos(t) * r, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k + math.sin(t) * r, 1.6))
    m.tube(pts, METAL_LT, 3)


def build():
    m = RigModel('of_lamp')
    m.part('body')
    m.lathe(128, [(202, 13), (206, 26), (214, 43), (226, 48), (232, 44)], ENAMEL, 16, 0, 0.9)
    m.lathe(128, [(218, 47.5), (223, 49.5)], ENAMEL_DK, 16, 0, 0.9)
    m.ball((128, 214, 34), (9, 6, 6), TIE, 7, 4)
    for n in ('arm1', 'neck'):
        m.part(n)
        a, b = (Vector(BONES[n][0]), Vector(BONES[n][1]))
        for k in (-1, 1):
            o = Vector((k * 9, 0, 0))
            rod(m, a + o, b + o, 4.2, METAL)
        spring(m, a + (b - a) * 0.12, a + (b - a) * 0.72, 6)
        m.side_lathe(b[1], [(112, 0), (112, 9), (144, 9), (144, 0)], ENAMEL_DK, 9, b[2])
    m.part('tie')
    tie(m, 128, 156, 4, 0.72)
    m.part('top')
    # The shade, open to the eye, its rim turned out; the bulb inside is the face.
    o, d = (128, 88, -34), Vector((0, 0.06, 1)).normalized()

    def ring(t, r):
        c = Vector(o) + d * t
        return [tuple(c)] if r <= 0 else [(c[0] + math.sin(a) * r, c[1] - math.cos(a) * r, c[2]) for a in (2 * math.pi * j / 18 for j in range(18))]
    m.rings([ring(t, r) for t, r in ((-16, 0), (-14, 14), (0, 19), (8, 21), (30, 44), (60, 66), (66, 69), (68, 65), (58, 60), (34, 40), (30, 0))],
            lambda i, j: ENAMEL_DK if i in (0, 1, 2, 5) else (ENAMEL_LT if i == 6 else (BULB_LT if i >= 7 else ENAMEL)))
    m.ball((128, 90, 20), (37, 37, 30), BULB, 12, 7)
    eyes(m, 128, 84, 44, 17, 13, look=(0, 2), tilt=26, white=WHITE)
    m.tube([(108, 111, 40, 2.6), (118, 107, 46, 2.8), (128, 111, 48, 2.8), (138, 107, 46, 2.8), (148, 111, 40, 2.6)], INK, 4)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        # The flex for arms, a plug's glove on each; one holds a balled-up memo.
        end = (128 + s * 76, 200, 32)
        limb(m, [(128 + s * 32, 214, 16, 6.5), (128 + s * 56, 224, 28, 6), (*end, 6.5)], RUBBER)
        fist(m, end[0] + s * 3, end[1] - 4, end[2] + 2, 11, WHITE)
        if s > 0:
            m.ball((end[0] + 6, end[1] - 24, end[2] + 6), (17, 16, 16), PAPER, 6, 4, 20)
            for a, b in (((-8, -30, 18), (6, -22, 21)), ((4, -34, 16), (14, -24, 16))):
                m.tube([(end[0] + a[0] + 4, end[1] + a[1], end[2] + a[2], 1.2), (end[0] + b[0] + 4, end[1] + b[1], end[2] + b[2], 1.2)], RULE, 3)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        for z in (-22, 22):
            m.tube([(128 + s * 26, 226, z * 0.8, 8), (128 + s * 46, 226, z * 1.3, 7), (128 + s * 54, 240, z * 1.6, 4)], ENAMEL_DK, 6)
    return m


def nod(p, busy):
    k = (1, 1.6, 2.2)[busy]
    return dict(arm1=(bend(p, 5 * k), bend(p, 3 * k, .2), 0), neck=(bend(p, -7 * k, .1), 0, 0), top=(bend(p, 8 * k, .2), 0, bend(p, 7 * k)))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=6, lean=2, stride=30, arms=20, own=nod, over_the_top=0.6, throw=(
        dict(arm1=(-24, 0, 0), neck=(-20, 0, 0), top=(20, 0, 10), arm_r=(-40, -100, 0), arm_l=(0, 30, 0), body=(-4, 0, 0)),
        dict(arm1=(26, 0, 0), neck=(24, 0, 0), top=(-30, 0, -8), arm_r=(70, -20, 0), arm_l=(0, -10, 0), body=(6, 0, 0, 0, 0, 2))),
        extra=lambda n: dict(arm1=(-20, 0, 8), neck=(-30, 0, -8)) if n in ('fall', 'hit') else {}))
