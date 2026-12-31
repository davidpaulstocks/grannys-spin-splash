"""Blip, the gang's shooter: a glob of lava with a crust gone hard on top and a mouth full of light. Run: blender -b --python di_lava.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dino_plan import *  # noqa: E402,F403

HOT, HOT_L, HOT_D, CRUST, CRUST_L, FLAME = '#ff7a2e~wet', '#ffd04a~wet', '#e4482c~wet', '#4a3340', '#6d4a55', '#ffe27a'
C, R = (128, 164, 0), (68, 60, 58)
BONES = {
    'body': ((128, 226, 0), (128, 150, 0), None),
    'top': ((128, 134, 0), (128, 80, 0), 'body'),
    'jaw': ((128, 176, 40), (128, 196, 64), 'body'),
    'tie': ((128, 198, 62), (128, 226, 64), 'body'),
    'arm_l': ((70, 170, 16), (34, 156, 34), 'body'),
    'arm_r': ((186, 170, 16), (222, 156, 34), 'body'),
    'fire': ((128, 86, 0), (128, 40, 0), 'top'),
}


def build():
    m = RigModel('di_lava')
    m.part('body')
    m.ball(C, R, HOT, 13, 8)
    # Where it has run and pooled round its own foot.
    n = 12
    puddle = lambda k, y: [(128 + math.sin(TAU * j / n) * (86 + 9 * math.sin(j * 2.1)) * k, y, 6 + math.cos(TAU * j / n) * (68 + 8 * math.cos(j * 1.7)) * k) for j in range(n)]
    m.rings([[(128, 212, 6)], puddle(0.72, 218), puddle(1, 230), puddle(0.96, 238), [(128, 238, 6)]], lambda i, j: (HOT, HOT_D, HOT_D, HOT_D)[i])
    for x, y, r in ((74, 214, 12), (184, 210, 14), (150, 222, 8)):
        m.ball((x, y, 40), (r, r * 0.8, r), HOT_L, 7, 4)
    on = Egg(C, R)
    for x, y, r, t in ((78, 158, 17, 20), (176, 152, 19, -24), (184, 184, 12, 10), (82, 192, 12, -14)):
        p = on.front(x, y, -3)
        m.ball(p, (r, r * 0.7, 8), CRUST, 6, 4, t)
    m.part('top')
    # The cooled cap: broken plates with light between them.
    m.ball((128, 122, 0), (55, 34, 48), HOT_L, 11, 6)
    for k in range(7):
        a = TAU * k / 7 + 0.25
        x, z = 128 + math.sin(a) * 38, math.cos(a) * 33
        m.ball((x, 114 + 3 * (k % 2), z), (21, 15, 19), CRUST_L if k % 2 else CRUST, 6, 4, 14 * math.sin(a * 2))
    m.lathe(128, [(74, 0), (76, 12), (84, 24), (104, 34), (110, 0)], CRUST, 8, 0)
    m.ball((128, 78, 0), (12, 5, 12), FLAME, 8, 3)
    eyes(m, 128, 136, 48, 25, 18, look=(0, 3), tilt=22)
    m.part('fire')
    for x, z, h, r, c in ((128, 0, 50, 13, HOT), (116, 6, 34, 9, HOT_L), (141, 5, 30, 8, HOT_L), (128, 9, 30, 7, FLAME)):
        m.tube([(x, 82, z, r * 0.7), (x + (128 - x) * -0.3, 82 - h * 0.4, z, r), (x + 3, 82 - h * 0.75, z, r * 0.6), (x - 3, 82 - h, z, 0.8)], c, 6)
    m.part('jaw')
    m.ball((128, 178, 51), (29, 16, 9), '#7a1f2e', 10, 4)
    m.ball((128, 184, 57), (18, 8, 6), FLAME, 8, 3)
    for k in (-1, 0, 1):
        fang(m, 128 + k * 17, 166, 59, 10, 10, CLAW)
    m.part('tie')
    hide(m, 128, 200, 54, 32, 30, False)
    for s, nm in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(nm)
        X = lambda d: 128 + s * d
        m.tube([(X(54), 172, 14, 15), (X(74), 168, 24, 12), (X(88), 158, 32, 13)], HOT, 7)
        m.ball((X(94), 152, 35), (17, 16, 16), CRUST, 7, 5)
        m.ball((X(90), 146, 46), (6, 5, 5), HOT_L, 5, 3)
        m.ball((X(70), 184, 22), (5, 8, 5), HOT_L, 5, 3)
    return m


def bubble(p, busy):
    k = (1, 1.5, .7)[busy]
    return dict(fire=(bend(2 * p, 10 * k), bend(3 * p, 12 * k), 0, 0, 0, 2.5 * k * bend(3 * p, 1, .2)), jaw=(0, 0, 0, 0, 0, -1.6 * abs(bend(p, k))))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=7, own=bubble, over_the_top=0.55, extra=lambda n: dict(fire=(0, 0, 0, 0, 0, 4)) if n in ('wind', 'out') else (dict(fire=(0, 0, 0, 0, 0, -26)) if n in ('hit', 'fall') else {}), throw=(
        dict(body=(-16, 0, 0, 0, 2, -5), top=(-12, 0, 0, 0, 0, -2), arm_l=(0, 70, 0), arm_r=(0, -70, 0)),
        dict(body=(20, 0, 0, 0, -6, 4), top=(12, 0, 0), arm_l=(50, -10, 0), arm_r=(50, 10, 0)))))
