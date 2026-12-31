"""Alp Blaster, the shooter: an alphorn stood on its own mouth, the bell a great round roar with a snowball in it. Run: blender -b --python mt_horn.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mountains_plan import *  # noqa: E402,F403

BIND = '#ffcf5a'
BONES = {
    'body': ((128, 204, 0), (128, 150, 0), None),
    'top': ((128, 132, -20), (128, 60, -24), 'body'),
    'tail': ((128, 62, -26), (150, 8, -20), 'top'),
    'arm_l': ((80, 158, 6), (44, 180, 26), 'body'),
    'arm_r': ((176, 158, 6), (212, 180, 26), 'body'),
    'leg_l': ((104, 206, -6), (98, 238, 4), 'body'),
    'leg_r': ((152, 206, -6), (158, 238, 4), 'body'),
}


def build():
    m = BossModel('mt_horn')
    m.part('body')
    # The bell, open to the eye: rings turned about a line coming forward, then back down the throat.
    turn = []
    for z, r, y in ((-34, 0, 158), (-32, 30, 157), (-8, 40, 160), (18, 50, 164), (40, 64, 168), (50, 71, 169), (53, 66, 169), (42, 54, 169), (20, 40, 168), (4, 0, 168)):
        turn.append([(128, y, z)] if r == 0 else [(128 + math.sin(TAU * j / 16) * r, y - math.cos(TAU * j / 16) * r * 0.92, z) for j in range(16)])
    m.rings(turn, lambda i, j: DARK if i > 6 else (BIND if i in (4, 5) else (WOOD if (j // 2) % 2 else WOOD_LT)))
    for k in range(8):  # edelweiss painted round the rim
        a = TAU * (k + 0.5) / 8
        m.ball((128 + math.sin(a) * 68, 169 - math.cos(a) * 62.5, 54), (5.4, 5.4, 2.4), WHITE if k % 2 else RED, 6, 2)
    for i in range(7):  # teeth over the roar
        a = math.radians(-66 + i * 22)
        x, y = 128 + math.sin(a) * 58, 169 - math.cos(a) * 53
        fang(m, x, y, 48, 15, 19, '#fff6dc', 7)
    for i in range(5):
        a = math.radians(-44 + i * 22)
        fang(m, 128 + math.sin(a) * 57, 169 + math.cos(a) * 52, 48, 14, -14, '#fff6dc', 7)
    m.ball((128, 186, 26), (21, 20, 19), SNOW, 9, 6)  # the next one
    m.ball((122, 179, 38), (6, 5, 4), FROST, 5, 3)
    eyes(m, 128, 96, 34, 23, 18, tilt=26)
    m.ball((128, 100, 12), (42, 21, 24), WOOD, 10, 5)
    m.part('top')  # the pipe, bent back and up
    m.tube(spline([(128, 150, -26, 30), (128, 112, -28, 25), (128, 74, -30, 20), (130, 48, -28, 16)], 4), lambda i, j: BIND if i % 5 == 3 else (WOOD if j % 2 else WOOD_LT), 9)
    scrap(m, 128, 76, -29, 21, 42, 1.0, 1.0)
    m.part('tail')
    m.tube(spline([(130, 52, -28, 16), (136, 26, -24, 12), (152, 8, -18, 9), (172, 2, -12, 8)], 4), lambda i, j: BIND if i % 5 == 3 else WOOD, 8)
    m.tube([(172, 2, -12, 12), (180, 0, -10, 13)], BRASS, 8)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')
        limbs(m, (X(48), 156, 2), (X(76), 160, 16), (X(84), 186, 34), 7, WOOD_DK, RED, 1.9)
        m.part(f'leg_{n}')
        m.tube([(X(26), 206, -8, 8), (X(28), 230, -4, 7)], WOOD_DK, 6)
        climber(m, X(29), 246, -4, s, 1.05)
    return m


def toot(p, busy):
    k = (0.7, 1.2, 0.8)[busy]
    return dict(top=(bend(2 * p, 5 * k), bend(p, 5 * k), 0), tail=(bend(2 * p, 9 * k, -.1), bend(p, 12 * k, .1), 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=4, lean=4, stride=34, tail=8, own=toot, throw=(
        dict(body=(-20, 0, 0, 0, 3, -2), top=(-22, 0, 0), tail=(-34, 0, 0), arm_l=(-10, 50, 0), arm_r=(-10, -50, 0)),
        dict(body=(20, 0, 0, 0, -6, 2), top=(18, 0, 0), tail=(30, 0, 0), arm_l=(30, 20, 0), arm_r=(30, -20, 0)))))
