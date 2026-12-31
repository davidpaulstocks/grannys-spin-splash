"""Poltertea, the carrier: a cup and saucer that will not stay on the shelf, its tea boiling over in the shape of a ghost. Run: blender -b --python ha_tea.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haunted_plan import *  # noqa: E402,F403

CHINA, CHINA_DK, ROSE, ROSE_DK, GILT = '#fff6ee~wet', '#e2cfe4~wet', '#ff7fb0~wet', '#d94f8c~wet', '#ffce4f~gold'
BONES = {
    'body': ((128, 176, 0), (128, 110, 0), None),
    'top': ((128, 92, 0), (128, 40, 0), 'body'),
    'tail': ((128, 206, 0), (128, 226, 0), 'body'),
    'spoon': ((186, 210, 20), (236, 176, 30), 'tail'),
    'arm_l': ((74, 74, 4), (34, 48, 20), 'top'),
    'arm_r': ((168, 74, 4), (214, 48, 20), 'top'),
}


def build():
    m = BossModel('ha_tea')
    m.part('body')
    cup = Face(m.lathe(128, [(88, 0), (88, 58), (84, 68), (88, 73), (94, 70), (112, 70), (118, 70), (146, 64), (170, 50), (188, 32), (192, 24), (198, 22), (204, 30), (206, 0)],
                             lambda i, j: GILT if i in (1, 2, 3, 11) else (ROSE if i == 5 else (CHINA if j % 18 else CHINA_DK)), 18, 0))
    eyes(m, 128, 124, 60, 24, 18, tilt=26)
    m.ball(cup.front(128, 158, 0), (19, 13, 7), GUM, 10, 4)
    m.ball(cup.front(128, 165, 4), (11, 5.5, 4), TONGUE, 7, 3)
    for k in (-1, 1):
        fang(m, 128 + k * 9, 146, cup.front(128 + k * 9, 148, 5)[2], 9, 11, WHITE)
        for j in range(5):  # a rose each side of its face
            a = TAU * j / 5
            m.ball(cup.front(128 + k * 52 + math.sin(a) * 5.4, 148 - math.cos(a) * 5.4, 0), (4.8, 4.8, 3), ROSE_DK, 5, 2)
    m.tube(spline([(196, 106, 0, 7), (220, 98, 0, 8), (236, 118, 0, 8), (222, 146, 0, 7.4), (188, 154, 0, 6)], 4), GILT, 7)  # the handle
    m.part('top')  # the tea, up on its hind legs
    m.ball((128, 88, 0), (56, 9, 56), '#7ff0b4~wet', 12, 4)
    m.tube(spline([(128, 92, 0, 40), (124, 70, 0, 33), (120, 44, 2, 27), (126, 20, 2, 20), (146, 6, 0, 10), (164, 12, -4, 2)], 7), lambda i, j: SPOOK if j % 9 < 7 else SPOOK_LT, 10)
    for s in (-1, 1):
        m.ball((121 + s * 10, 42, 26), (5.4, 7.6, 4), '#1f5a52', 6, 4)
    m.ball((121, 56, 31), (8, 6, 4), '#1f5a52', 7, 3)
    for x, y, z, r in ((82, 60, 20, 5), (172, 40, 10, 6), (90, 26, -6, 4)):
        m.ball((x, y, z), r, SPOOK_LT, 6, 4)
    for s, n in ((-1, 'l'), (1, 'r')):
        m.part(f'arm_{n}')
        m.tube(spline([(122 + s * 26, 72, 6, 10), (122 + s * 52, 64, 14, 9), (122 + s * 74, 44, 22, 8), (122 + s * 80, 30, 24, 7.6)], 4), SPOOK, 7)
        for d in (-1, 0, 1):
            m.tube([(122 + s * 80, 30, 24, 5), (122 + s * 80 + d * 9, 16 + abs(d) * 4, 28, 3)], SPOOK_LT, 5)
    m.part('tail')  # the saucer
    m.lathe(128, [(204, 0), (204, 40), (210, 60), (202, 92), (206, 97), (214, 90), (224, 56), (230, 36), (234, 36), (234, 0)], lambda i, j: GILT if i in (3, 4) else (ROSE if i == 5 and j % 2 else CHINA), 20)
    batbow(m, 128, 214, 92, 0.8)
    m.part('spoon')
    m.tube([(176, 206, 34, 4), (214, 188, 44, 3.4), (240, 172, 50, 4.6)], GILT, 6)
    m.ball((170, 206, 34), (15, 6, 11), GILT, 8, 4)
    return m


def slop(p, busy):
    k = (0.7, 1.3, 1.2)[busy]
    return dict(top=(bend(p, 7 * k, .2), 0, bend(p, 10 * k, .35)), tail=(-bend(p, 5 * k), 0, bend(p, 8 * k, .3)), spoon=(0, bend(p, 16 * k, .1), bend(2 * p, 6)))


if __name__ == '__main__':
    ends(build, BONES, clips('fly', flap=20, tail=6, own=slop, over_the_top=0.8, throw=(
        dict(body=(-24, 0, 0, 0, 3, 3), top=(-26, 0, 0), arm_l=(0, 40, 0), arm_r=(0, -40, 0)),
        dict(body=(30, 0, 0, 0, -6, -1), top=(42, 0, 0), arm_l=(50, 0, 0), arm_r=(50, 0, 0), tail=(-16, 0, 0)))))
