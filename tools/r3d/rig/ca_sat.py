"""Sat Nag, the Bunch's shooter: a satellite navigator hopping on the sucker that never sticks, sure that everybody else took the wrong turning. Run: blender -b --python ca_sat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from car_plan import *  # noqa: E402,F403

CASE_, CASE_LT, SCREEN, LINE_, SUCK = '#4b4f86', '#6f74b0', '#8fe6d2~wet', '#fdf6dc', '#ff7e92~rubber'
BONES = {
    'body': ((128, 226, 0), (128, 170, 0), None),
    'top': ((128, 158, 6), (128, 80, 10), 'body'),
    'arrow': ((128, 58, 10), (128, 14, 10), 'top'),
    'arm_l': ((60, 118, 0), (34, 160, 16), 'top'),
    'arm_r': ((196, 118, 0), (222, 160, 16), 'top'),
    'tie': ((128, 172, 20), (128, 206, 26), 'body'),
}


def build():
    m = RigModel('ca_sat')
    m.part('body')
    # The sucker he hops on, and the bendy neck.
    m.lathe(128, [(204, 12), (212, 24), (226, 46), (238, 58), (240, 50), (232, 0)], SUCK, 16)
    m.lathe(128, [(196, 0), (196, 17), (206, 17), (208, 0)], CASE_, 12)
    neck = [(128, 204, 0, 9.5), (128, 190, -8, 9.5), (128, 174, -10, 9.5), (128, 158, -2, 9.5)]
    m.tube(neck, CASE_, 9)
    for k in range(4):
        y, z = 198 - k * 11, (-3, -8, -9.5, -6)[k]
        m.lathe(128, [(y - 3, 0), (y - 3, 12), (y + 2, 12), (y + 2, 0)], CASE_LT, 9, z)
    m.part('top')
    m.box((128, 108, 4), (146, 98, 30), CASE_, 11)
    m.box((128, 108, 19), (126, 78, 4), INK, 2)
    m.box((128, 108, 20.4), (120, 72, 4), SCREEN, 2)
    # The map on his face: a road that forks behind his eyes, a park, his arrow of scorn for a nose.
    m.disc([(72, 143, 23), (72, 124, 23), (92, 128, 23), (106, 143, 23)], '#5fbf83')
    m.disc([(184, 73, 23), (184, 92, 23), (164, 84, 23), (156, 73, 23)], '#f7d774')
    for a, b, w in (((112, 143), (128, 118), 11), ((128, 118), (150, 100), 9), ((150, 100), (187, 104), 9), ((128, 118), (100, 88), 9), ((100, 88), (69, 90), 9)):
        m.strip((*a, 23), (*b, 23), w, LINE_, 0.8)
    eyes(m, 128, 100, 25, 28, 18, look=(0, 3), tilt=22)
    m.tube([(103, 137, 26, 2.6), (118, 130, 27, 3), (138, 130, 27, 3), (153, 137, 26, 2.6)], INK, 5)
    fangs(m, 128, 131, 27, 30, 4, 8, 0)
    # Knobs, a speaker and a charging light on the case.
    for k in range(3):
        m.ball((206 - 5, 86 + k * 16, 10), (4, 5, 6), CASE_LT, 6, 3)
    m.ball((66, 150, 18), (3.4, 3.4, 3), '#7fd9a8', 6, 3)
    m.part('arrow')
    # TURN AROUND.
    m.plate([(128, 8, 14), (152, 36, 14), (138, 36, 14), (138, 58, 14), (118, 58, 14), (118, 36, 14), (104, 36, 14)], 12, PRESS, 2)
    m.part('tie')
    bow(m, 128, 176, 14, 0.8)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        # Charger leads for arms, a plug in each fist.
        m.part(n)
        X = lambda d: 128 + s * d
        m.tube(spline([(X(70), 118, 2, 5.4), (X(88), 124, 6, 5.4), (X(96), 144, 14, 5.4), (X(94), 158, 20, 5.4)], 6), INK, 6)
        m.lathe(X(94), [(152, 8), (160, 14), (178, 15), (182, 0)], CASE_LT, 9, 22)
        m.lathe(X(94), [(178, 9), (190, 8), (192, 0)], CHROME, 8, 22)
        m.ball((X(94), 194, 22), (5, 4, 5), PRESS, 6, 3)
    return m


def nag(p, busy):
    k = (1, 1.4, 1.2)[busy]
    return dict(arrow=(0, 0, 360 * p if busy == 2 else bend(p, 60 * k)))


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=6, lean=4, own=nag, throw=(
        dict(body=(-8, 0, 0, 0, 0, -2), top=(-30, 0, 0), arm_l=(0, 60, 0), arm_r=(0, -60, 0), arrow=(-40, 0, 0)),
        dict(body=(12, 0, 0, 0, -3, 2), top=(26, 0, 0), arm_l=(40, 20, 0), arm_r=(40, -20, 0), arrow=(70, 0, 0)))))
