"""Scoffer: a cream tea that bites back. The scone's top is its jaw, the jam its gums, the cream its teeth. 7 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_cricket import *  # noqa: E402,F403

BAKE, BAKE_DK, BAKE_LT, CREAMY, JAM, JAM_LT = '#e6a557', '#bd7331', '#f7cb84', '#fffaf0', '#c22b48~wet', '#ff7f94'
BONES = {
    'body': ((128, 204, 0), (128, 160, 0), None),
    'lid': ((128, 138, -54), (128, 60, -40), 'body'),
    'berry': ((128, 52, 0), (128, 20, 0), 'lid'),
    'arm_l': ((56, 162, 8), (30, 192, 22), 'body'),
    'arm_r': ((200, 162, 8), (226, 192, 22), 'body'),
    'leg_l': ((102, 206, 0), (96, 244, 14), 'body'),
    'leg_r': ((154, 206, 0), (160, 244, 14), 'body'),
}


def build():
    m = BossModel('cr_scone')
    m.part('body')
    m.lathe(128, [(154, 0), (155, 66), (162, 75), (178, 76), (194, 70), (206, 56), (209, 0)], lambda i, j: (BAKE_LT, BAKE_LT, BAKE, BAKE, BAKE_DK, BAKE_DK)[min(i, 5)], 15, 0, 0.92)
    m.lathe(128, [(144, 0), (146, 64), (152, 72), (158, 70), (160, 0)], JAM, 14, 0, 0.92)
    for j in range(8):  # lower teeth: dollops of cream, in points
        a = math.radians(-70 + j * 20)
        x, z = 128 + math.sin(a) * 64, math.cos(a) * 59
        m.tube([(x, 152, z, 9.5), (x, 143, z, 6.5), (x, 136, z, 1.6)], CREAMY, 5)
    for x, y, r in ((74, 160, 8), (150, 160, 9), (178, 158, 7)):  # jam running over
        a = math.asin((x - 128) / 78)
        m.tube([(x, y - 4, math.cos(a) * 68, r), (x, y + 12, math.cos(a) * 70, r * 0.8)], JAM, 5)
    m.part('lid')
    on = Face(m.lathe(128, [(44, 0), (46, 26), (54, 50), (68, 67), (88, 75), (106, 75), (116, 68), (118, 0)], lambda i, j: (BAKE_DK, BAKE_DK, BAKE, BAKE, BAKE_LT, BAKE_LT, BAKE_LT)[min(i, 6)], 16, 0, 0.92))
    m.lathe(128, [(114, 0), (115, 66), (120, 71), (127, 66), (128, 0)], CREAMY, 14, 0, 0.92)
    for j in range(5):  # upper teeth
        a = math.radians(-46 + j * 23)
        x, z = 128 + math.sin(a) * 63, math.cos(a) * 58
        m.tube([(x, 122, z, 9), (x, 132, z, 5.5), (x, 139, z, 1.4)], CREAMY, 5)
    cross_eyes(m, on, 88, 27, 16.5, tilt=22, brow='#5a2c22')
    for x, y in ((90, 60), (164, 66), (124, 54), (182, 90), (76, 96)):  # raisins
        m.ball(on.front(x, y, -1.5), (5.4, 4.4, 4), '#5a2c3a', 5, 3)
    m.part('berry')  # a strawberry for a hat
    m.tube([(128, 50, 2, 17), (128, 36, 2, 19), (128, 20, 2, 8)][::-1], '#e8413c', 8)
    for j in range(6):
        a = TURN * j / 6
        spike(m, (128 + math.sin(a) * 4, 21, 2 + math.cos(a) * 4), (128 + math.sin(a) * 21, 25, 2 + math.cos(a) * 21), 5, '#5fae4c')
    m.tube([(128, 20, 2, 3), (133, 9, 2, 2)], '#4b8f3f', 5)
    for x, y in ((120, 34), (134, 38), (127, 45), (139, 29)):
        m.ball((x, y, 20), (1.7, 2.3, 1.4), PATCH, 3, 2)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        limbs(m, s, n, 128 + s * 70, 164, 8, 24, BAKE_DK, CREAMY, 7, 11.5)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        pad_leg(m, s, 128 + s * 25, 128 + s * 31, 204, 248, BAKE_DK, 0.95)
    return m


def clips():
    def chomp(clip, p):
        k = {'idle': 7, 'walk': 16, 'run': 24, 'dizzy': 10}[clip]
        return dict(lid=(-max(0.0, sw(p, k)) - 2, sw(p, 3), 0), berry=(sw(p, 8, .2), sw(p, 10, .3), 0))
    c = walkers({'berry': (0, 0, 0, 0), 'lid': (0, 0, 0, 0)}, hop=True, lean=5, rise=5, arms=16, roll=5, head=False, extra=chomp, strike=once(18, [
        (0, {}),
        (6, dict(body=(-16, 0, 0, 0, 0, -2), lid=(-46, 0, 0), berry=(-20, 0, 0), arm_l=(0, 80, 0), arm_r=(0, -80, 0))),
        (9, dict(body=(22, 0, 0, 0, -4, 3), lid=(6, 0, 0), berry=(20, 0, 0), arm_l=(30, 30, 0), arm_r=(30, -30, 0))),
        (18, {}),
    ]))
    for clip, at in (('hit', ((2, -40, 5), (5, 4, 1))), ('defeat', ((3, -54, 9), (8, -20, 4), (15, -60, 8), (24, -30, 0)))):
        for f, a, up in at:
            c[clip][1][f]['lid'] = ((a, 0, 0), (0, 0, up))
            c[clip][1][f]['berry'] = ((a, a, 0), (0, 0, up * 1.6))
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
