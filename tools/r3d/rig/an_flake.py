"""No Two Alike, the flyer: a snowflake as sharp as his tongue, his six arms turning round a face that does not. Run: blender -b --python an_flake.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from antarctica_plan import *  # noqa: E402,F403

BLUE, BLUE_DK, TIP, FACE = '#3f6df0~wet', '#2a45b8~wet', '#8ff0ff~wet', '#c9e6ff~wet'
BONES = {
    'body': ((128, 170, 0), (128, 128, 0), None),
    'ring': ((128, 128, -8), (128, 96, -8), 'body'),
    'top': ((128, 128, 10), (128, 84, 12), 'body'),
    'tie': ((128, 160, 34), (128, 190, 38), 'top'),
}
C = (128, 128)


def build():
    m = BossModel('an_flake')
    m.part('ring')
    for k in range(6):
        a = TAU * (k + .5) / 6
        d, e = (math.sin(a), -math.cos(a)), (math.cos(a), math.sin(a))
        P = lambda u, v, z=-8: (C[0] + d[0] * u + e[0] * v, C[1] + d[1] * u + e[1] * v, z)
        m.tube([(*P(34, 0), 12), (*P(74, 0), 10), (*P(100, 0), 9)], BLUE, 6)
        spike(m, P(98, 0), P(126, 0), 13, TIP, 6)
        for v in (-1, 1):
            m.tube([(*P(66, 0), 7), (*P(88, v * 24), 6)], BLUE_DK, 5)
            spike(m, P(86, v * 22), P(98, v * 36), 8, TIP, 5)
            m.tube([(*P(46, v * 4), 6.4), (*P(56, v * 21), 6)], BLUE, 5)
    m.part('body')
    m.ball((128, 128, -10), (34, 34, 14), BLUE_DK, 6, 4)
    m.part('top')
    ring = lambda r, z: [(128 + math.sin(TAU * j / 12) * r * (1.06 if j % 2 == 0 else 1), 128 - math.cos(TAU * j / 12) * r * (1.06 if j % 2 == 0 else 1), z) for j in range(12)]
    m.rings([[(128, 128, -4)], ring(44, 0), ring(50, 12), ring(44, 26), [(128, 128, 34)]], lambda i, j: BLUE if i == 1 else (FACE if i > 1 else BLUE_DK))
    face = type('F', (), {'front': lambda s, x, y, out=0.0: (x, y, 34 - ((x - 128) ** 2 + (y - 128) ** 2) * .0042 + out)})()
    eyes(m, 128, 116, 32, 19, 16.5, tilt=28)
    grin(m, face, 128, 144, 23, 15, 5, 1.2, 0.12)
    cap(m, 128, 84, 12, 0.98, 6)
    m.part('tie')
    m.ball((128, 172, 31), (8, 7, 6), NAVY_LT, 6, 4)
    for s in (-1, 1):
        m.plate([(128 + s * 2, 173, 33), (128 + s * 9, 175, 32), (128 + s * 21, 200, 36), (128 + s * 5, 199, 37)][::s], 5, NAVY, 0)
    return m


def moves():
    made = clips('fly', over_the_top=0.7, throw=(dict(body=(-20, 0, 0, 0, 5, 2), top=(-10, 0, -14)), dict(body=(26, 0, 0, 0, -8, -1), top=(10, 0, 10))))
    # Six arms alike: a turn of 60 degrees ends where it began, so the ring never seems to jump back.
    for name, turns in (('idle', 1), ('fly', 2), ('dizzy', -1)):
        long, frames = made[name]
        for f, pose in frames.items():
            pose.update(key(ring=(0, 60 * turns * f / long, 0)))
    for name, spin in (('attack', 360), ('hit', -120), ('defeat', -300)):
        long, frames = made[name]
        for f in list(frames):
            frames[f].update(key(ring=(0, spin * f / long, 0)))
    return made


if __name__ == '__main__':
    ends(build, BONES, moves())
