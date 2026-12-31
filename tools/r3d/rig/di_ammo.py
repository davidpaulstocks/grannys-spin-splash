"""Curly, a fodder roller: an ammonite, a ribbed coil of a shell that bowls along with its owner hanging on. Run: blender -b --python di_ammo.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dino_plan import *  # noqa: E402,F403

SHELL, SHELL_D, SHELL_L, PEARL = '#e8a45c', '#b9683c', '#ffd49a', '#ffe9cf'
SKIN, SKIN_D, SKIN_L = '#2fb5b0', '#1d8792', '#7fe0d2'
C = (128, 128, -34)
BONES = {
    'body': ((128, 226, 0), (128, 140, 0), None),
    'ball': ((128, 128, -34), (128, 60, -34), 'body'),
    'top': ((128, 156, 40), (128, 120, 50), 'body'),
    'tie': ((128, 186, 62), (128, 220, 64), 'top'),
    'arm_l': ((96, 190, 48), (50, 210, 60), 'top'),
    'arm_r': ((160, 190, 48), (206, 210, 60), 'top'),
    'leg_l': ((110, 200, 44), (84, 236, 60), 'top'),
    'leg_r': ((146, 200, 44), (172, 236, 60), 'top'),
}


def build():
    m = RigModel('di_ammo')
    m.part('ball')
    # The coil lies in a plane turned a little to the eye, so its spiral is read from the front.
    n, turns = 30, 2.35
    cu, su = math.cos(0.5), math.sin(0.5)
    pts = []
    for i in range(n + 1):
        k = i / n
        a = -0.4 + TAU * turns * k
        r = 6 + 66 * k ** 1.25
        x, y = math.sin(a) * r, -math.cos(a) * r
        pts.append((C[0] + x * cu, C[1] + y, C[2] + 8 - x * su, 7 + 23 * k ** 1.1))
    m.tube(pts, lambda i, j: (SHELL_D if i % 2 else SHELL) if j % 8 not in (2, 3) else SHELL_L, 8, 1.15)
    for s in (-1, 1):
        m.ball((C[0] + s * 14 * su, C[1], C[2] + 8 + s * 14 * cu), (12, 12, 10), PEARL, 8, 4)
    m.part('top')
    m.ball((128, 162, 34), (47, 40, 40), SKIN, 12, 7)
    m.ball((128, 178, 58), (28, 17, 14), SKIN_L, 9, 4)
    spots(m, Egg((128, 162, 34), (47, 40, 40)), ((92, 176, 6), (166, 180, 7), (128, 132, 6), (98, 188, 4)), SKIN_D)
    # A hood of shell over his brow.
    m.ball((128, 134, 28), (45, 15, 36), PEARL, 11, 4)
    eyes(m, 128, 152, 64, 23, 18, look=(0, 3), tilt=22)
    m.ball((128, 181, 71), (13, 8, 5), MAW, 8, 3)
    fang(m, 122, 175, 75, 6, 6)
    fang(m, 134, 175, 75, 6, 6)
    m.part('tie')
    hide(m, 128, 192, 58, 28, 32, False)
    for s, a, l in ((-1, 'arm_l', 'leg_l'), (1, 'arm_r', 'leg_r')):
        X = lambda d: 128 + s * d
        m.part(a)
        for end in ([(X(32), 184, 50, 11), (X(58), 200, 60, 9), (X(80), 192, 66, 7), (X(88), 172, 64, 5), (X(78), 162, 62, 2.6)], [(X(34), 192, 34, 10), (X(64), 214, 36, 8), (X(90), 218, 34, 6), (X(104), 206, 30, 3)]):
            m.tube(spline(end, 6), lambda i, j: SKIN_L if j in (0, 1) else SKIN, 6)
        m.part(l)
        for end in ([(X(16), 200, 56, 11), (X(26), 222, 68, 9), (X(44), 236, 76, 6), (X(56), 228, 80, 3)], [(X(26), 198, 34, 11), (X(46), 226, 40, 9), (X(66), 236, 44, 6), (X(78), 232, 46, 3)]):
            m.tube(spline(end, 5), lambda i, j: SKIN_L if j in (0, 1) else SKIN_D, 6)
    return m


def turn(deg):
    """The coil turned about its own axle, as a wheel is."""
    e = Matrix.Rotation(math.radians(deg), 3, Vector((math.sin(0.5), -math.cos(0.5), 0))).to_euler('XYZ')
    return tuple(math.degrees(a) for a in e)


def bowl(p, busy):
    a = dict(arm_l=(bend(2 * p, 10), bend(p, 14), 0), arm_r=(bend(2 * p, 10, .4), bend(p, 14, .5), 0), leg_l=(bend(2 * p, 16), 0, bend(p, 12)), leg_r=(bend(2 * p, 16, .5), 0, bend(p, 12, .5)))
    return lay(a, dict(ball=turn(360 * p if busy == 1 else bend(p, 24))))


if __name__ == '__main__':
    ends(build, BONES, clips('roll', up=10, lean=4, own=bowl, over_the_top=0.5, throw=(
        dict(body=(-14, 0, 0, 0, 0, -2), ball=turn(-110), top=(-12, 0, 0), arm_l=(0, 40, 0), arm_r=(0, -40, 0)), dict(body=(14, 0, 0, 0, -6, 4), ball=turn(60), top=(12, 0, 0), arm_l=(30, -20, 0), arm_r=(30, 20, 0)))))
