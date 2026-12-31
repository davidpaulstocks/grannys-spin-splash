"""Lord Knuckles, the sneak: a skeleton's hand out for a walk on its fingertips, a frilled cuff for a collar and somebody's ring. Run: blender -b --python ha_hand.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from haunted_plan import *  # noqa: E402,F403

LACE, LACE_DK, VELVET, VELVET_DK = '#fdf6ff', '#cfc0e6', '#c0417f', '#7d2458'
BONES = {
    'body': ((128, 150, 0), (128, 90, 0), None),
    'cuff': ((128, 76, -8), (128, 20, -14), 'body'),
    'f1': ((84, 140, 10), (52, 190, 30), 'body'),
    'g1': ((50, 180, 34), (44, 236, 40), 'f1'),
    'f2': ((112, 150, 16), (100, 196, 52), 'body'),
    'g2': ((100, 184, 52), (98, 238, 62), 'f2'),
    'f3': ((144, 150, 16), (156, 196, 52), 'body'),
    'g3': ((156, 184, 52), (158, 238, 62), 'f3'),
    'f4': ((172, 140, 10), (204, 190, 30), 'body'),
    'g4': ((206, 180, 34), (212, 236, 40), 'f4'),
    'arm_r': ((178, 112, 0), (226, 96, 14), 'body'),
}


def bone(m, a, b, r):
    """A long bone: a shaft with a knob at each end."""
    k = lambda t: tuple(p + (q - p) * t for p, q in zip(a, b))
    m.tube([(*a, r * 1.3), (*k(.18), r * 1.28), (*k(.5), r * .7), (*k(.84), r * 1.16), (*b, r * 1.16)], BONE, 5)


def build():
    m = BossModel('ha_hand')
    m.part('body')
    # The back of the hand: a knobbly plate with a face on it.
    on = m.egg((128, 116, 0), (60, 46, 30), BONE, 12, 6)
    for x in (84, 113, 143, 172):
        m.ball((x, 146 if 100 < x < 160 else 138, 14), (15, 14, 15), BONE, 7, 4)
    for x in (100, 128, 156):  # the hollows between its long bones
        m.ball(on.front(x, 140, -3.4), (4, 13, 4), BONE_DK, 4, 2)
    for s in (-1, 1):  # deep sockets, a green spark of an eye in each
        X = lambda d: 128 + s * d
        m.ball(on.front(X(26), 102, -3), (22, 21, 8), '#4a3a6a', 11, 4)
        p = on.front(X(25), 103, 5)
        m.ball(p, (14, 15, 6), SPOOK, 9, 4)
        m.ball((p[0] - s * 4, p[1] + 2, p[2] + 5), (6, 8, 3), INK, 7, 3)
        m.ball((p[0] - s * 4 - 2, p[1] - 1, p[2] + 7.4), 2, WHITE, 4, 2)
        m.box((X(28), 82, 32), (48, 12, 12), INK, 0, (0, 0, -s * 24))
    grin(m, on, 128, 127, 20, 9, 4, 3.2)
    m.part('cuff')
    m.tube([(128, 92, -6, 42), (128, 62, -10, 36), (128, 20, -16, 41)], lambda i, j: VELVET if j % 2 else VELVET_DK, 10, 0.72)
    for y, r, n in ((82, 44, 9),):  # lace, in loops
        m.tube([(128 + math.sin(TAU * j / (2 * n)) * r * (1.14 if j % 2 else .96), y + (5 if j % 2 else -2), -8 + math.cos(TAU * j / (2 * n)) * r * .72 * (1.14 if j % 2 else .96), 6) for j in range(2 * n)], lambda i, j: LACE if i % 2 else LACE_DK, 4, 1.0, True)
    m.ball((128, 14, -16), (36, 7, 27), '#3a1f4e', 9, 2)
    for y in (32, 48):
        m.ball((128, y, 13 + (y - 32) * .05), (5, 5, 4), BRASS, 6, 3)
    batbow(m, 128, 68, 26, 0.62)
    for i, (x0, y0, z0, x1, y1, z1, x2, z2, r) in enumerate(((84, 142, 12, 50, 180, 34, 42, 40, 10), (113, 152, 18, 100, 186, 52, 97, 62, 10.5), (143, 152, 18, 156, 186, 52, 159, 62, 10.5), (172, 142, 12, 206, 180, 34, 214, 40, 10))):
        m.part(f'f{i + 1}')
        bone(m, (x0, y0, z0), (x1, y1, z1), r)
        if i == 2:  # a ring on it, far too big
            q = (150, 170, 36)
            m.tube([(q[0] + math.sin(TAU * j / 9) * 14, q[1] + math.cos(TAU * j / 9) * 5, q[2] + math.cos(TAU * j / 9) * 13, 3.6) for j in range(9)], BRASS, 4, 1.0, True)
            m.ball((q[0] + 1, q[1] + 6, q[2] + 17), (9, 8, 6), '#ff4f7b~wet', 7, 4)
        m.part(f'g{i + 1}')
        bone(m, (x1, y1, z1), (x2, 218, z2), r * .86)
        m.tube([(x2, 216, z2, r * .8), (x2, 232, z2 + 3, r * .84), (x2, 243, z2 + 8, r * .3)], BONE, 5)
    m.part('arm_r')  # the thumb, stuck out like a tail
    bone(m, (176, 114, 2), (206, 92, 10), 10)
    bone(m, (208, 90, 10), (232, 66, 18), 8)
    m.ball((236, 60, 20), (8, 9, 8), BONE, 7, 4)
    return m


def creep(p, busy):
    """Drumming its fingers: two and two, each knuckle folding as it lifts."""
    k = (0.0, 1.0, 0.3)[busy]
    out = dict(cuff=(bend(2 * p, 5), 0, bend(p, 9, .2)))
    if busy == 0:  # it drums them, little finger to first
        for i in range(4):
            up = max(0.0, bend(p, 1, i * .1)) ** 3
            out[f'f{i + 1}'], out[f'g{i + 1}'] = (-22 * up, 0, 0), (12 * up, 0, 0)
        return out
    for i in range(4):
        s = bend(p, 1, (0, .5, 0, .5)[i] + i * .04)
        up = max(0.0, bend(p, 1, (0, .5, 0, .5)[i] + i * .04 + .25))
        out[f'f{i + 1}'] = (s * 30 * k - 18 * up * k, 0, 0)
        out[f'g{i + 1}'] = (-s * 14 * k + 34 * up * k, 0, 0)
    return out


SPLAY = dict(f1=(-50, 30, 0), f2=(-60, 12, 0), f3=(-60, -12, 0), f4=(-50, -30, 0), g1=(-20, 0, 0), g2=(-24, 0, 0), g3=(-24, 0, 0), g4=(-20, 0, 0), cuff=(20, 0, 0))
FIST = dict(f1=(-40, 0, 0), f2=(-46, 0, 0), f3=(-46, 0, 0), f4=(-40, 0, 0), g1=(80, 0, 0), g2=(84, 0, 0), g3=(84, 0, 0), g4=(80, 0, 0), cuff=(-10, 0, 0))


def held(name):
    return {'hit': SPLAY, 'fall': FIST, 'wind': dict(f2=(-70, 0, 0), g2=(30, 0, 0), f1=(-24, 0, 0)), 'out': dict(f2=(-84, 0, 0), g2=(-40, 0, 0), f1=(16, 0, 0), f4=(16, 0, 0))}.get(name, {})


if __name__ == '__main__':
    ends(build, BONES, clips('walk', up=6, lean=4, arms=18, own=creep, extra=held, over_the_top=0.8, throw=(
        dict(body=(-26, 0, 6, 0, 0, 3), arm_r=(0, -30, 0)), dict(body=(20, 0, -6, 0, -5, 0), arm_r=(0, 24, 0)))))
