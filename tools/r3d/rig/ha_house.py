"""Home Creepy Home, the big one: a crooked dolls' house got up on its own two feet, lamps lit behind its eyes, the front door its mouth and the
doormat its tongue. Run: blender -b --python ha_house.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haunted_plan import *  # noqa: E402,F403

WALL, WALL_DK, TRIM_, SLATE, SLATE_DK, SLATE_LT, BRICK, STONE = '#8fa8e6', '#6a7fc4', '#fff4da', '#7d4bb8', '#56308a', '#a277dc', '#e07a5a', '#c9c3d8'
BONES = {
    'body': ((128, 200, 0), (128, 120, 0), None),
    'top': ((128, 104, 0), (128, 20, 0), 'body'),
    'puff': ((186, 26, -8), (196, -14, -8), 'top'),
    'jaw': ((128, 196, 40), (128, 206, 74), 'body'),
    'door': ((102, 170, 44), (152, 170, 44), 'body'),
    'arm_l': ((52, 144, 6), (14, 166, 22), 'body'),
    'arm_r': ((204, 144, 6), (242, 166, 22), 'body'),
    'leg_l': ((94, 206, 0), (86, 236, 10), 'body'),
    'leg_r': ((162, 206, 0), (170, 236, 10), 'body'),
}


def roof(m, x, y, w, h, d, lean=0.0, z=0.0, over_=8):
    """A steep slate roof over a gable that faces the eye."""
    a = [(x - w, y, z + d), (x + w, y, z + d), (x + lean, y - h, z + d), (x - w, y, z - d), (x + w, y, z - d), (x + lean, y - h, z - d)]
    m.raw(a, [(0, 2, 1), (3, 4, 5), (0, 3, 5, 2), (1, 2, 5, 4), (0, 1, 4, 3)], [WALL_DK, WALL_DK, SLATE, SLATE, SLATE_DK])
    for s in (-1, 1):
        for k in range(4):  # courses of slates, each lifted over the last
            t0, t1 = k / 4 - 0.02, (k + 1) / 4 + 0.05
            p = lambda t, out, zz: (x + s * (w + over_) * (1 - t) + lean * t + s * out, y + over_ * h / w * (1 - t) - h * t - out * .8, zz)
            v = [p(t0, 7, z + d + 9), p(t1, 2, z + d + 9), p(t1, 2, z - d - 7), p(t0, 7, z - d - 7), p(t0, 1, z + d + 9), p(t1, -3, z + d + 9), p(t1, -3, z - d - 7), p(t0, 1, z - d - 7)]
            m.raw(v, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], (SLATE, SLATE_LT)[k % 2])
    m.ball((x + lean, y - h - 8, z + d + 6), (6, 9, 6), BRASS, 7, 4)


def window(m, x, y, z, w, h, s, look=0):
    """A lit window that is an eye: a blind half down, a round coal behind the glass."""
    m.box((x, y, z), (w + 12, h + 12, 10), TRIM_, 2)
    m.box((x, y, z + 3), (w, h, 8), GLOW_LT, 0)
    m.ball((x - s * 5, y + 5, z + 7), (9.5, 12, 4.4), INK, 8, 4)
    m.ball((x - s * 5 - 3, y, z + 11), 3, WHITE, 5, 2)
    m.box((x + s * 2, y - h * .5 - 4, z + 8), (w * 1.75, 13, 14), INK, 0, (0, 0, -s * 24))
    for k in (-1, 1):  # shutters hung askew
        m.box((x + k * (w * .5 + 13), y + 3, z), (13, h + 12, 6), SLATE_DK, 1, (0, 0, k * 6))


def build():
    m = BossModel('ha_house')
    m.part('body')
    # Walls wider at the top than the bottom: the whole house leans in to look at you.
    a = [(48, 98), (208, 98), (196, 206), (60, 206)]
    v = [(x, y, 42) for x, y in a] + [(x, y, -40) for x, y in a]
    m.raw(v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], [WALL, WALL_DK, WALL, WALL_DK, STONE, WALL_DK])
    for y in (116, 134, 152, 170, 188):  # boards
        k = (y - 98) / 108 * 12
        m.strip((50 + k, y, 42), (206 - k, y, 42), 2.6, WALL_DK, 0.8)
    for s in (-1, 1):
        X = lambda d: 128 + s * d
        m.tube([(X(80), 98, 40, 5), (X(68), 206, 40, 5)], TRIM_, 5)
        window(m, X(40), 126, 44, 34, 36, s)
    m.box((128, 206, 4), (156, 14, 100), STONE, 3)  # its step
    m.box((128, 178, 41), (62, 54, 8), TRIM_, 2)
    m.box((128, 180, 43), (48, 48, 8), GUM, 0)
    fangs(m, 128, 156, 50, 44, 4, 14, 0, TRIM_)
    batbow(m, 128, 222, 56, 0.95)
    m.part('jaw')  # the doormat
    m.plate([(108, 196, 48), (148, 196, 48), (151, 202, 76), (128, 206, 84), (105, 202, 76)][::-1], 6, TONGUE, 1)
    m.part('door')  # the door, thrown open, its knocker a brass bat
    m.box((97, 180, 64), (6, 46, 44), '#ff8a3d', 2, (0, 0, 0))
    m.ball((93, 180, 80), (4, 5, 5), BRASS, 6, 3)
    m.part('top')
    roof(m, 128, 100, 88, 84, 40, 6)
    m.ball((131, 70, 44), (13, 13, 5), TRIM_, 10, 3)
    m.ball((131, 70, 47), (9.4, 9.4, 4.4), GLOW, 9, 3)
    for k in (0, 90):
        m.box((131, 70, 51), (20, 2.6, 2), TRIM_, 0, (0, 0, k))
    # One turret and one chimney, neither of them straight.
    m.tube([(58, 96, 14, 21), (52, 56, 14, 22)], WALL, 8)
    m.tube([(53, 60, 14, 28), (50, 38, 14, 16), (44, 8, 14, 1.6)], lambda i, j: SLATE_LT if (i + j) % 2 else SLATE, 8)
    m.ball((54, 74, 34), (7, 9, 4), GLOW_LT, 7, 3)
    m.box((184, 44, -8), (24, 50, 24), BRICK, 2, (0, 0, 7))
    m.box((187, 18, -8), (32, 10, 32), STONE, 2, (0, 0, 7))
    m.part('puff')  # and what comes out of it
    m.tube(spline([(188, 16, -8, 8), (184, -2, -8, 13), (196, -20, -8, 15), (210, -34, -8, 4)], 4), SPOOK, 8)
    for s in (-1, 1):
        m.ball((192 + s * 6, -14, 6), (3, 4.4, 2.4), '#1f5a52', 5, 3)
    for s, n in ((-1, 'l'), (1, 'r')):
        X = lambda d: 128 + s * d
        m.part(f'arm_{n}')  # drainpipes, a white glove on each
        arm(m, (X(74), 142, 6), (X(98), 164, 20), (X(108), 146, 38), 8, STONE, '#fffaf0', 1.9)
        for d in (-1, 0, 1):
            m.tube([(X(108) + d * 7, 138, 42, 6), (X(110) + d * 11, 124, 46, 5)], '#fffaf0', 5)
        m.part(f'leg_{n}')
        leg(m, s, X(34), X(40), 206, 246, OAK, 10, 1.35)
    return m


def creak(p, busy):
    k = (0.7, 1.4, 1.0)[busy]
    return dict(jaw=(bend(2 * p, 9 * k), 0, 0), door=(0, 0, 10 * k * (1 + bend(p, 1))), puff=(bend(p, 9), 0, bend(p, 14, .2)), top=(-4 * k * max(0.0, bend(2 * p, 1)), 0, 0))


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=5, lean=3, stride=30, arms=30, tail=0, own=creak, over_the_top=0.55))
