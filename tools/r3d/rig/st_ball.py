"""Own Goal: a scuffed leather football with a temper, on two little booted legs. It hops, and at a run it rolls right over. 6 bones."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a_stadium import *  # noqa: E402,F403

HIDE, HIDE_DK, SEAM = '#f3ead6~leather', '#2b2f4c~leather', '#8c7f78'
C, R = (128, 118, 0), 88.0
BONES = {
    'body': ((128, 206, 0), (128, 160, 0), None),
    'ball': ((128, 118, 0), (128, 60, 0), 'body'),
    'arm_l': ((48, 132, 10), (22, 168, 24), 'body'),
    'arm_r': ((208, 132, 10), (234, 168, 24), 'body'),
    'leg_l': ((102, 194, 0), (96, 240, 14), 'body'),
    'leg_r': ((154, 194, 0), (160, 240, 14), 'body'),
}


def patches():
    """The twelve dark five-sided patches of a football: where each looks, turned so the face has clear leather."""
    g = (1 + math.sqrt(5)) / 2
    raw = [(0, a, b * g) for a in (-1, 1) for b in (-1, 1)] + [(a, b * g, 0) for a in (-1, 1) for b in (-1, 1)] + [(b * g, 0, a) for a in (-1, 1) for b in (-1, 1)]
    turn = math.radians(31.7)
    out = []
    for x, y, z in raw:
        y, z = y * math.cos(turn) - z * math.sin(turn), y * math.sin(turn) + z * math.cos(turn)
        n = math.sqrt(x * x + y * y + z * z)
        out.append((x / n, y / n, z / n))
    return out


def build():
    m = BossModel('st_ball')
    m.part('ball')
    on = m.egg(C, (R, R, R), HIDE, 16, 10)
    for d in patches():
        if d[2] > 0.75:  # the one between the eyes would hide the face: a darn goes there instead
            continue
        a = Vector(d)
        u = a.cross(Vector((0.3, 1, 0.2))).normalized()
        w = a.cross(u)
        ring = [Vector(C) + (a + (u * math.cos(t) + w * math.sin(t)) * 0.36).normalized() * (R + 1.2) for t in (TURN * j / 5 for j in range(5))]
        top = Vector(C) + a * (R + 2.4)
        low = Vector(C) + a * (R - 8)
        pts = [tuple(p) for p in (*ring, top, low)]
        m.raw(pts, [(j, (j + 1) % 5, 5) for j in range(5)] + [((j + 1) % 5, j, 6) for j in range(5)], HIDE_DK)
    cross_eyes(m, on, 100, 30, 17, tilt=22)
    grin(m, on, 128, 142, 42, 24, 5, 1.4, 0.12)
    # A stitched darn over one eye and a plaster on the cheek: he has been kicked about.
    m.tube([(*on.front(150 + i * 7, 58 + i * 5, 0.4), 1.8) for i in range(5)], SEAM, 4)
    for i in range(4):
        m.strip(on.front(152 + i * 7, 52 + i * 5, 1.6), on.front(157 + i * 7, 69 + i * 5, 1.6), 2.6, SEAM)
    for turn in (38, -38):
        p = on.front(76, 146, 1)
        m.box(p, (26, 9, 4), '#f2b58a', 1, (0, -34, turn))
    m.part('body')
    m.ball((128, 196, 0), (30, 12, 22), BOOT, 8, 4)
    for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
        m.part(n)
        m.tube([(128 + s * 76, 130, 8, 8), (128 + s * 96, 148, 18, 7.5), (128 + s * 102, 164, 24, 7)], SKY, 6)
        m.ball((128 + s * 104, 172, 26), (12.5, 12, 12), CREAM, 7, 5)
    for s, n in ((-1, 'leg_l'), (1, 'leg_r')):
        m.part(n)
        leg(m, s, 128 + s * 25, 128 + s * 31, 196, 247, SKY, 10, BOOT, 1.1)
    return m


def clips():
    def spin(clip, p):
        if clip == 'run':
            return dict(ball=(360 * p, 0, 0))
        return dict(ball=(sw(p, 5 if clip == 'idle' else 9, .1), 0, sw(p, 10)))
    c = walkers({'ball': (0, 0, 0, 0)}, hop=True, lean=5, rise=5, arms=14, roll=5, head=False, extra=spin, strike=once(18, [
        (0, {}),
        (5, dict(body=(0, 0, 0, 0, 0, -3), ball=(50, 0, 0), arm_l=(0, 70, 0), arm_r=(0, -70, 0))),
        (9, dict(body=(10, 0, 0, 0, -3, 6), ball=(-40, 0, 0), arm_l=(30, 100, 0), arm_r=(30, -100, 0), leg_l=(-40, 0, 0), leg_r=(-40, 0, 0))),
        (18, {}),
    ]))
    # Beaten, he spins off as if kicked.
    n, keys = c['defeat']
    for f, a in ((3, -120), (8, -300), (15, -520), (24, -720)):
        r, mv = keys[f].get('ball', ((0, 0, 0), (0, 0, 0)))
        keys[f]['ball'] = ((a, 20, 0), mv)
    keys[11] = {**keys[8], 'ball': ((-410, 10, 0), (0, 0, 0))}
    keys[19] = {**keys[15], 'ball': ((-620, 10, 0), (0, 0, 0))}
    return c


if __name__ == '__main__':
    done(build, BONES, clips())
