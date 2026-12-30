"""Triple Trouble, the bruiser: three pins strapped into one belt, who cannot agree which way to go. The big one snarls, the left one grins, the right one is worried. 8 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bowlkit import *  # noqa: E402,F403

BONES = {
    'body': bone((128, 224, 0), (128, 170, 0)),
    'big': bone((128, 200, -6), (128, 30, -6), 'body'),
    'left': bone((78, 206, 8), (62, 70, 8), 'body'),
    'right': bone((178, 206, 8), (194, 70, 8), 'body'),
    'arm_l': bone((48, 158, 14), (18, 190, 22), 'left'),
    'arm_r': bone((208, 158, 14), (238, 190, 22), 'right'),
    'foot_l': bone((84, 226, 6), (80, 244, 18)),
    'foot_r': bone((172, 226, 6), (176, 244, 18)),
}


def one(m, name, cx, top, foot, r, cz, mood):
    m.part(name)
    f = pin(m, cx, top, foot, r, cz, 9)
    y = f.at[1]
    k = r / 40
    if mood == 'glad':
        eyes(m, f, y - 14 * k, 12 * k, 10 * k, tilt=14, cx=cx, lite=True)
        sneer(m, f, cx, y + 9 * k, 16 * k, 9 * k, 3, lite=True)
    elif mood == 'sad':
        eyes(m, f, y - 14 * k, 12 * k, 11 * k, tilt=-16, look=(-2, 3), cx=cx, thick=.7, lite=True)
        m.lie(f, [(cx - 10, y + 14, 2.4), (cx - 4, y + 8, 2.4), (cx + 4, y + 8, 2.4), (cx + 10, y + 14, 2.4)], MOUTH, 2.4, 4)
    else:
        eyes(m, f, y - 17 * k, 14 * k, 13 * k, tilt=24, cx=cx, lite=True)
        sneer(m, f, cx, y + 10 * k, 21 * k, 9 * k, 5, lite=True)
    return f


def build():
    m = BossModel('triple_pin')
    one(m, 'big', 128, 8, 214, 46, -8, 'mad')
    one(m, 'left', 72, 62, 220, 34, 12, 'glad')
    one(m, 'right', 184, 62, 220, 34, 12, 'sad')
    m.part('big')
    bow(m, 128, 106, 30, 1.2, 4)
    m.part('body')  # the belt that holds them, and a buckle with a star
    loop = [(128 + math.sin(a) * 92, 204, math.cos(a) * 50, 1) for a in (2 * math.pi * j / 18 for j in range(13))]
    for dy, c in ((-5, RUST), (6, RUST_DK)):
        m.tube([(x, y + dy, z, 8) for x, y, z, _ in loop], c, 4, 1.0, True)
    m.box((128, 204, 54), (34, 30, 8), GOLD, 0)
    m.box((128, 204, 58), (20, 17, 4), RUST_DK, 0)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 82, 158, 18, 6), (128 + s * 98, 170, 24, 5.4), (128 + s * 104, 184, 26, 5.4)], INK, 5)
        hand(m, 128 + s * 105, 191, 27, 1.2, s, True)
    for s, n in ((-1, 'foot_l'), (1, 'foot_r')):
        m.part(n)
        m.tube([(128 + s * 46, 216, 6, 8), (128 + s * 48, 234, 8, 8)], INK, 5)
        shoe(m, 128 + s * 50, 238, 12, s, 1.45, RUST, CREAM, 7)
    return m


def clips():
    def idle(p):  # each nods to its own time
        return dict(body=(0, sw(p, 2), sw(p, 3)), big=(sw(p, 4), sw(p, 5, .2), 0), left=(sw(p, 5, .4), sw(p, 9, .5), 0), right=(sw(p, 5, .8), sw(p, 9, .85), 0),
                    arm_l=(sw(p, 8), sw(p, 10), 0), arm_r=(sw(p, 8, .5), sw(p, 10, .6), 0))

    def lurch(k, lean):
        def f(p):  # a three-headed stagger: left pin leads, big follows, right is dragged
            s = sw(p, 1)
            return dict(body=(lean, -s * 11 * k, s * 14 * k, 0, 0, 4 * k * (1 - abs(sw(p, 1, .25)))), left=(sw(p, 12, .05), sw(p, 17 * k, .1), 0), big=(sw(p, 9, .25), sw(p, 13 * k, .3), 0), right=(sw(p, 12, .45), sw(p, 19 * k, .5), 0),
                        foot_l=(s * 32 * k, 0, 0, 0, -s * 5, max(0., s) * 7 * k), foot_r=(-s * 32 * k, 0, 0, 0, s * 5, max(0., -s) * 7 * k), arm_l=(-s * 40 * k, 20, 0), arm_r=(s * 40 * k, -20, 0))
        return f

    def dizzy(p):
        return dict(body=(sw(p, 7), sw(p, 8, .25), sw(p, 12)), left=(sw(p, 18), sw(p, 22, .25), 0), big=(sw(p, 14, .33), sw(p, 16, .58), 0), right=(sw(p, 18, .66), sw(p, 22, .91), 0),
                    arm_l=(sw(p, 20), 24, 0), arm_r=(sw(p, 20, .5), -24, 0), foot_l=(0, 0, 10), foot_r=(0, 0, -10))
    limbs = dict(big=(-24, 0, 0, 0, 3, 3), left=(-14, -34, 0), right=(-14, 34, 0), arm_l=(20, 90, 0), arm_r=(20, -90, 0))
    attack = once(18, [  # they knock heads and swing together
        (0, dict(body=(0, 0, 0))),
        (6, dict(body=(-18, 0, -20, 0, 2, 2), big=(-10, 0, 0), left=(-20, -14, 0), right=(-20, 14, 0), arm_l=(20, 120, 0), arm_r=(20, -120, 0))),
        (9, dict(body=(24, 0, 14, 0, -4, 1), big=(18, 0, 0), left=(16, 16, 0), right=(16, -16, 0), arm_l=(80, 20, 0), arm_r=(80, -20, 0))),
        (18, dict(body=(0, 0, 0))),
    ])
    # A strike at last: the belt gives and the three of them fly apart.
    defeat = once(24, [
        (0, dict(body=(0, 0, 0))),
        (2, dict(body=(8, 0, 0, 0, 0, -2), left=(0, 8, 0), right=(0, -8, 0))),
        (6, dict(body=(-20, 0, 0, 0, 0, 4), big=(-90, 0, 20, 0, 4, 16), left=(-50, -100, 0, -14, 0, 14), right=(-50, 100, 0, 14, 0, 14), arm_l=(0, 90, 0), arm_r=(0, -90, 0), foot_l=(-60, 0, 0, -8, 0, 8), foot_r=(-60, 0, 0, 8, 0, 8))),
        (12, dict(body=(-10, 0, 60, 0, 0, 2), big=(-250, 0, 40, 0, 6, 26), left=(-120, -250, 0, -28, 0, 16), right=(-120, 250, 0, 28, 0, 16), arm_l=(30, 40, 0), arm_r=(30, -40, 0), foot_l=(-200, 0, 0, -18, 0, 12), foot_r=(-200, 0, 0, 18, 0, 12))),
        (18, dict(body=(0, 0, 110, 0, 0, -4), big=(-400, 0, 60, 0, 6, 20), left=(-150, -390, 0, -38, 0, 8), right=(-150, 390, 0, 38, 0, 8), foot_l=(-330, 0, 0, -26, 0, 2), foot_r=(-330, 0, 0, 26, 0, 2))),
        (24, dict(body=(0, 0, 130, 0, 0, -6), big=(-450, 0, 60, 0, 6, 8), left=(-160, -450, 0, -42, 0, 0), right=(-160, 450, 0, 42, 0, 0), foot_l=(-360, 0, 0, -30, 0, 0), foot_r=(-360, 0, 0, 30, 0, 0))),
    ])
    return {'idle': cycle(36, 3, idle), 'walk': cycle(20, 2, lurch(.9, 4)), 'run': cycle(12, 1, lurch(1.25, 12)), 'hit': recoil(limbs, back=-14), 'dizzy': cycle(30, 2, dizzy), 'defeat': defeat, 'attack': attack}


if __name__ == '__main__':
    build().export_rig(out(), BONES, clips())
