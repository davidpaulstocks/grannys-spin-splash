"""Big Swell, the mini-boss: the one wave in the harbour that got up and followed them, its crest curled over like a quiff. Run: blender -b --python sb_wave.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speedboat_plan import *  # noqa: E402,F403

SEA_, SEA_DK, SEA_LT, FOAM_, FOAM_DK = '#2389e0~wet', '#125aa8~wet', '#5cc4f2~wet', '#fbfff8~wet', '#c4ecea~wet'
BONES = {
    'body': ((128, 226, -10), (118, 150, -10), None),
    'top': ((102, 108, -8), (120, 60, -6), 'body'),
    'tail': ((158, 48, 0), (206, 74, 4), 'top'),
    'jaw': ((122, 166, 24), (122, 194, 44), 'body'),
    'arm_l': ((56, 160, 0), (26, 138, 24), 'body'),
    'arm_r': ((186, 168, 0), (226, 138, 24), 'body'),
    'leg_l': ((84, 222, 10), (60, 236, 24), 'body'),
    'leg_r': ((172, 222, 10), (196, 236, 24), 'body'),
}
#: The wave's middle line from the foot to the tip of the curl: x, y, half its width, half its depth.
LINE = [(130, 236, 104, 46), (126, 206, 94, 46), (116, 172, 80, 42), (106, 138, 68, 36), (102, 104, 59, 31), (110, 74, 51, 27), (130, 52, 43, 24), (158, 42, 34, 20), (186, 50, 25, 16), (204, 70, 17, 12), (210, 92, 7, 6)]


def water(m, a, b, sides=14):
    """The skin of the wave between two of the line's points; streaks run up it to the crest."""
    rows = []
    for i in range(a, b + 1):
        x, y, w, d = LINE[i]
        p, q = LINE[max(0, i - 1)], LINE[min(len(LINE) - 1, i + 1)]
        t = Vector((q[0] - p[0], q[1] - p[1], 0)).normalized() if i else Vector((0, -1, 0))
        n = Vector((-t.y, t.x, 0))
        rows.append([(x + n.x * math.cos(k) * w, y + n.y * math.cos(k) * w, math.sin(k) * d) for k in (TAU * j / sides for j in range(sides))])
    m.rings(rows, lambda i, j: SEA_LT if j in (1, 3, 5) else (SEA_DK if j > 7 else SEA_))


def build():
    m = BossModel('sb_wave')
    m.part('body')
    water(m, 0, 4)
    eyes(m, 112, 128, 34, 31, 26, tilt=24)
    m.ball((122, 176, 42), (50, 24, 10), MAW_, 12, 5)
    m.ball((122, 188, 48), (27, 10, 8), TONGUE_, 8, 3)
    fangs(m, 122, 157, 50, 82, 7, 17, 7, FOAM_)
    m.part('top')
    water(m, 4, 7)
    for k, (x, y, r) in enumerate(((44, 98, 15), (54, 72, 17), (74, 48, 18), (100, 26, 19), (130, 12, 19))):  # the white of the crest
        m.ball((x, y, 0), (r, r * .9, r * 1.1), FOAM_ if k % 2 else FOAM_DK, 7, 4)
    lamp(m, 96, 36, 22, 1.5, -24)
    m.part('tail')
    water(m, 7, 10, 10)
    for k, (x, y, z, r) in enumerate(((160, 12, 0, 17), (188, 24, 0, 16), (212, 44, 4, 16), (222, 72, 6, 14), (212, 98, 8, 13), (196, 104, 6, 8))):
        m.ball((x, y, z), (r, r * .9, r * 1.1), FOAM_ if k % 2 else FOAM_DK, 7, 4)
    m.part('jaw')
    m.tube([(74, 176, 40, 8), (94, 194, 50, 10), (122, 200, 53, 11), (150, 194, 50, 10), (170, 176, 40, 8)], SEA_LT, 6)
    fangs(m, 122, 194, 58, 60, 5, -13, -7, FOAM_)
    for s, n, x0, y0 in ((-1, 'l', 44, 170), (1, 'r', 196, 176)):
        m.part(f'arm_{n}')
        x1 = 24 if s < 0 else 230
        m.tube(spline([(x0, y0, 6, 17), ((x0 + x1) / 2 + s * 8, y0 + 4, 18, 13), (x1, y0 - 26, 30, 12)], 3), SEA_, 7)
        for dx, dy, dz in ((0, -8, 4), (9, -2, 2), (-9, -1, 6), (2, 2, 14)):
            m.ball((x1 + dx, y0 - 40 + dy, 32 + dz), 14, FOAM_ if dx > 0 else FOAM_DK, 6, 4)
        m.part(f'leg_{n}')
        for k, (d, r) in enumerate(((24, 17), (50, 20), (78, 18), (102, 13))):
            m.ball((128 + s * d, 228, 46 - k * 11), (r, r * .8, r), FOAM_ if k % 2 else FOAM_DK, 6, 4)
    return m


def swell(p, busy):
    k = (0.8, 1.2, 1.2)[busy]
    return dict(top=(0, bend(p, 5 * k), bend(p, 6 * k, -.1)), tail=(0, bend(p, 12 * k, -.2), bend(p, 7 * k, -.1)), jaw=(4 + bend(2 * p, 6 * k), 0, 0), leg_l=(0, 0, 0, bend(2 * p, 2), 0, 0), leg_r=(0, 0, 0, -bend(2 * p, 2), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', lean=4, up=6, tail=6, own=swell, over_the_top=0.7, throw=(
        dict(body=(-20, 0, 0, 0, 4, 1), top=(-14, -10, 0), tail=(0, -24, 0), jaw=(20, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -60, 0)),
        dict(body=(22, 0, 0, 0, -5, -1), top=(14, 14, 0), tail=(0, 30, 0), arm_l=(40, -10, 0), arm_r=(40, 10, 0)))))
