"""The Tip, the miniboss: an iceberg whose cave is its mouth, sulking because they only ever see the top of him. A penguin has planted the crew's flag on
his head. Run: blender -b --python an_berg.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from antarctica_plan import *  # noqa: E402,F403

SIDE, SIDE_DK, SIDE_LT, DEEP, DEEP_DK, TOP_ = '#6ab8ec~wet', '#3d82cc~wet', '#b4e8ff~wet', '#1f8fa8~wet', '#17627f~wet', '#f8fdff'
BONES = {
    'body': ((128, 226, 0), (128, 140, 0), None),
    'top': ((120, 62, 0), (120, 20, 0), 'body'),
    'tail': ((152, 30, 0), (152, -10, 0), 'top'),
    'jaw': ((128, 184, 40), (128, 200, 72), 'body'),
    'arm_l': ((42, 150, 6), (14, 184, 26), 'body'),
    'arm_r': ((214, 150, 6), (242, 184, 26), 'body'),
    'leg_l': ((92, 222, 0), (86, 240, 6), 'body'),
    'leg_r': ((164, 222, 0), (170, 240, 6), 'body'),
}


def rock(m, rows, n, seed, pick, lift=0.0):
    """A faceted crag: `rows` of (y, half wide, half deep, slide to the right), every corner knocked a little."""
    out = []
    for i, (y, w, d, dx) in enumerate(rows):
        if w <= 0:
            out.append([(128 + dx, y, 0)])
            continue
        ring = []
        for j in range(n):
            a = TAU * (j + .5 * (i % 2)) / n
            k = 1 + .09 * math.sin(j * 2.7 + i * 1.9 + seed) + .05 * math.sin(j * 5.1 - i + seed)
            ring.append((128 + dx + math.sin(a) * w * k, y + lift * math.sin(j * 1.9 + seed) * (3 if i < 3 else 6), math.cos(a) * d * k))
        out.append(ring)
    m.rings(out, pick)


def build():
    m = BossModel('an_berg')
    m.part('body')
    # What is under water first: darker, ragged, wider than anyone thinks; then the ice, then the snow on it.
    rock(m, [(196, 0, 0, 0), (196, 104, 62, 0), (212, 100, 62, 0), (228, 84, 54, 0), (240, 52, 36, 0), (244, 0, 0, 0)], 11, .4, lambda i, j: DEEP if (i + j) % 3 else DEEP_DK, 1)
    rock(m, [(66, 0, 0, -6), (66, 46, 34, -6), (92, 70, 46, -2), (128, 86, 52, 0), (166, 98, 56, 0), (204, 106, 60, 0), (206, 0, 0, 0)], 12, 1.3, lambda i, j: (SIDE_LT, SIDE, SIDE_DK, SIDE)[(j * 2 + i) % 4], 1)
    for x, y, w, h, t in ((46, 126, 22, 60, -8), (206, 118, 24, 66, 9), (70, 98, 20, 44, -12)):  # crags leaning on his sides
        rows = [[(x + math.sin(math.radians(t)) * u + math.sin(TAU * j / 6) * r, y + v, math.cos(TAU * j / 6) * r * 1.2 + 4) for j in range(6)] for u, v, r in ((h * .5, -h * .5, w * .45), (h * .2, -h * .2, w * .85), (-h * .4, h * .8, w * 1.1))]
        m.rings([[(x + math.sin(math.radians(t)) * h * .7, y - h * .72, 4)], *rows, [(x, y + h * .85, 4)]], lambda i, j: TOP_ if i == 0 else (SIDE_LT if j in (0, 5) else SIDE_DK))
    # The cave: a dark arch with icicles for teeth.
    m.ball((128, 172, 48), (56, 30, 18), MAW_, 14, 6)
    m.ball((128, 190, 56), (28, 12, 12), TONGUE_, 9, 4)
    for k in range(7):
        t = (k - 3) / 3
        fang(m, 128 + t * 45, 149 + 9 * t * t, 64 - abs(t) * 12, 15, (27, 19, 24, 15)[abs(k - 3)], TOP_, 9)
    eyes(m, 128, 118, 58, 32, 26, tilt=24)
    for s in (-1, 1):  # snowdrift brows sit on the black ones
        m.tube([(128 + s * 6, 98, 68, 6), (128 + s * 32, 84, 66, 10), (128 + s * 62, 76, 52, 6)], TOP_, 6)
    m.part('jaw')
    m.tube([(74, 178, 44, 9), (98, 199, 58, 11), (128, 205, 62, 12), (158, 199, 58, 11), (182, 178, 44, 9)], SIDE_LT, 7)
    for k in range(5):
        t = (k - 2) / 2
        fang(m, 128 + t * 34, 199 - 8 * t * t, 66 - abs(t) * 8, 12, -17 + 4 * abs(t), TOP_, 8)
    m.part('top')
    rock(m, [(10, 0, 0, 12), (18, 18, 16, 10), (42, 34, 28, 2), (70, 60, 44, -6), (84, 58, 44, -6), (84, 0, 0, -6)], 10, 2.2, lambda i, j: TOP_ if i < 4 else SIDE_LT, 1)
    cap(m, 104, 30, 18, 1.5, -14)
    m.part('tail')  # the flag, and who planted it
    m.tube([(170, 40, 10, 2.8), (170, -32, 10, 2.8)], '#7a4a34', 5)
    m.plate([(172, -32, 12), (208, -26, 12), (198, -17, 12), (208, -8, 12), (172, -4, 12)], 4, NAVY, 0)
    m.ball((188, -18, 13), (6, 6, 3), GOLD_, 6, 3)
    m.ball((152, 24, 14), (15, 20, 14), '#34437e~wet', 8, 5)
    m.ball((152, 28, 20), (10, 14, 10), '#fff4dc', 7, 4)
    m.ball((152, 2, 16), (12, 11, 11), '#34437e~wet', 8, 5)
    for s in (-1, 1):
        m.ball((152 + s * 5, 0, 26), (3.6, 4, 2), WHITE, 5, 3)
        m.ball((152 + s * 4.4, 1, 28), (1.8, 2.2, 1.2), INK, 4, 2)
    spike(m, (152, 5, 25), (152, 7, 37), 4, BEAK, 5)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # two slabs of ice for fists
        m.tube([(X(84), 150, 6, 15), (X(104), 164, 18, 13)], SIDE_DK, 6)
        m.box((X(110), 180, 26), (36, 38, 36), lambda q: SIDE_LT if q[1] > .5 or q[2] > .7 else SIDE, 7, (8, s * 12, s * 14))
        m.box((X(110), 160, 26), (28, 8, 28), TOP_, 3, (8, s * 12, s * 14))
        m.part(f'leg_{n}')
        for d in (22, 52, 82):  # the wash about his foot
            m.ball((X(d), 240, 40 - d * .3), (20, 8, 16), SNOW_, 7, 3)
    return m


def loom(p, busy):
    k = (0.7, 1.1, 1.3)[busy]
    return dict(jaw=(5 + bend(2 * p, 7 * k), 0, 0), body=(0, 0, bend(p, 5 * k)), arm_l=(bend(p, 9 * k), 0, 0), arm_r=(bend(p, 9 * k, .5), 0, 0), leg_l=(0, 0, 0, bend(p, 2), 0, 0), leg_r=(0, 0, 0, -bend(p, 2), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', lean=3, up=5, tail=12, own=loom, over_the_top=0.5, throw=(
        dict(body=(-14, 0, 14), arm_r=(-30, -96, 0), arm_l=(0, 30, 0), top=(-10, 0, 0), jaw=(18, 0, 0)),
        dict(body=(18, 0, -14, 0, -3, 0), arm_r=(70, 10, 0), arm_l=(20, 0, 0), top=(10, 0, 0), jaw=(24, 0, 0)))))
