"""Loo Roll Larry, the first bruiser: a mummy who ran out of bandage and finished himself off with loo roll. Run: blender -b --python de_mummy.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert_plan import *  # noqa: E402,F403

WRAP, WRAP_D, WRAP_L, CARD, SKIN_, SKIN_D = '#f3ecff', '#bfb2da', '#ffffff', '#c98d58', '#58b88a', '#358468'
BONES = {
    'body': ((128, 200, 0), (128, 120, 0), None),
    'top': ((128, 104, 4), (128, 40, 4), 'body'),
    'sheet': ((170, 40, -20), (216, 90, -30), 'top'),
    'tie': ((128, 118, 36), (128, 156, 42), 'body'),
    'arm_l': ((86, 132, 8), (60, 142, 60), 'body'),
    'arm_r': ((170, 132, 8), (196, 142, 60), 'body'),
    'leg_l': ((108, 200, 0), (102, 240, 8), 'body'),
    'leg_r': ((148, 200, 0), (154, 240, 8), 'body'),
    'tail': ((156, 196, -20), (196, 240, -36), 'body'),
}


def wound(m, y0, y1, r, z=0.0, depth=0.84, cx=128.0, n=5, tilt=4.0, segs=11):
    """Layers of bandage round a body, each a little askew."""
    h = (y1 - y0) / n
    for k in range(n):
        y = y0 + h * k
        q = r(y + h / 2)
        t = tilt * (1 if k % 2 else -1)
        ring = lambda rr, yy: [(cx + math.sin(TAU * j / segs) * rr, yy + t * math.sin(TAU * j / segs + k), z + math.cos(TAU * j / segs) * rr * depth) for j in range(segs)]
        m.rings([[(cx, y, z)], ring(q - 1.5, y - 1), ring(q + 1.5, y + 2), ring(q + 1.5, y + h * 0.8), ring(q - 2, y + h + 1.5), [(cx, y + h, z)]], lambda i, j, k=k: WRAP_D if i >= 3 else (WRAP if k % 2 else WRAP_L))


def build():
    m = RigModel('de_mummy')
    m.part('body')
    wound(m, 116, 208, lambda y: 50 - abs(y - 160) * 0.2, 0, 0.8, n=5, segs=9)
    m.part('tie')
    bib(m, 128, 120, 38, 46, 44, 0.45)
    m.part('top')
    # His head is a fat roll: the cardboard tube shows at the top, the sheets spiral out.
    m.lathe(128, [(34, 0), (34, 15), (24, 16), (22, 18), (22, 30), (24, 44), (28, 48), (104, 48), (108, 44), (108, 0)], lambda i, j: '#3a2438' if i == 0 else (CARD if i < 3 else (WRAP_D if i in (4, 8) else WRAP)), 14, 4, 0.94)
    # Where the paper has torn: green skin, a goggling eye bigger than the other, a grin.
    m.ball((128, 62, 42), (43, 17, 11), SKIN_, 10, 4)
    eye(m, 107, 62, 48, 17, -1, look=(0, 1), tilt=24, white='#fff7c9')
    eye(m, 149, 62, 48, 14, 1, look=(0, 1), tilt=24, white='#fff7c9')
    m.ball((128, 90, 45), (24, 10, 7), DARK, 10, 4)
    fangs(m, 128, 83, 51, 38, 4, 9)
    fang(m, 134, 99, 51, 9, -10)
    m.part('sheet')
    # The loose end, perforated, streaming behind.
    pts = [(172, 34, -14), (190, 32, -34), (206, 52, -46), (212, 78, -44), (224, 104, -52)]
    for k, (a, b) in enumerate(zip(pts, pts[1:])):
        w = 19
        v = [(a[0], a[1] - w * .3, a[2] + w * .4), (b[0], b[1] - w * .3, b[2] + w * .4), (b[0] - 6, b[1] + w * .9, b[2] - w * .2), (a[0] - 6, a[1] + w * .9, a[2] - w * .2)]
        v += [(x - 1, y, z - 4) for x, y, z in v]
        m.raw(v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], WRAP_L if k % 2 else WRAP)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        # Straight out in front, as they do.
        a, b = Vector((128 + s * 42, 132, 8)), Vector((128 + s * 60, 136, 66))
        for k in range(3):
            p, q = a.lerp(b, k / 3), a.lerp(b, (k + 1.1) / 3)
            m.tube([(*p, 11.4 - k * 0.4), (*q, 11.8 - k * 0.4)], WRAP if k % 2 else WRAP_L, 7)
        m.ball((128 + s * 62, 137, 74), (11, 11, 10), SKIN_, 7, 4)
        for t in range(3):
            m.tube([(128 + s * (54 + t * 8), 134, 78, 4.2), (128 + s * (52 + t * 11), 146 - (t == 1) * 2, 92, 3.4)], SKIN_ if t % 2 else SKIN_D, 5)
        m.raw([(128 + s * 52, 144, 40), (128 + s * 58, 144, 50), (128 + s * 58, 172, 46), (128 + s * 52, 168, 40)], [(0, 1, 2, 3)], WRAP_D, False)
    for s, nm in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(nm)
        m.tube([(128 + s * 22, 198, 0, 17), (128 + s * 23, 214, 1, 15)], WRAP_L, 8)
        m.tube([(128 + s * 23, 212, 1, 13), (128 + s * 24, 232, 2, 13)], WRAP, 8)
        foot(m, 128 + s * 24, 246, 0, s, SKIN_, 1.25, 2)
    m.part('tail')
    m.tube([(150, 194, -30, 5), (170, 212, -42, 9), (182, 234, -40, 9), (206, 244, -44, 8)], WRAP, 4, 0.25)
    return m


def trail(p, busy):
    return dict(sheet=(bend(2 * p, 12), bend(p, 16, .15), bend(2 * p, 14, .3)))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=3, lean=4, stride=34, arms=9, tail=12, own=trail, over_the_top=0.6, throw=(
        dict(body=(-10, 0, 0), top=(-12, 0, 0), arm_l=(78, 0, 0), arm_r=(78, 0, 0)),
        dict(body=(24, 0, 0, 0, -6, -1), top=(10, 0, 0), arm_l=(-34, 0, 0), arm_r=(-34, 0, 0), sheet=(0, -30, 0)))))
