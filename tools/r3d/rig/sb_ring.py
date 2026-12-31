"""Ring Leader, the hopper: a blown-up pink swim ring round his own middle, the hole in it a mouth full of teeth. Run: blender -b --python sb_ring.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speedboat_plan import *  # noqa: E402,F403

PINK_, PINK_DK, CREAM_ = '#ff4f9a~wet', '#d42f78~wet', '#fff3e0~wet'
BONES = {
    'body': ((128, 214, 0), (128, 124, 0), None),
    'top': ((128, 60, 0), (128, 24, 0), 'body'),
    'leg_l': ((100, 196, 0), (94, 232, 6), 'body'),
    'leg_r': ((156, 196, 0), (162, 232, 6), 'body'),
    'arm_l': ((48, 126, 10), (18, 104, 24), 'body'),
    'arm_r': ((208, 126, 10), (238, 104, 24), 'body'),
    'tail': ((190, 178, 24), (214, 196, 34), 'body'),
}
C = (128, 124)


def build():
    m = BossModel('sb_ring')
    m.part('body')
    n = 20
    # The ring stands up to face the eye; eight welded bands, each fattest at its middle.
    fat = lambda j: 31 if j % 5 in (2, 3) else 29
    m.tube([(C[0] + math.sin(a) * 58, C[1] - math.cos(a) * 56, 0, fat(j)) for j, a in ((j, TAU * (j + .5) / n) for j in range(n))],
           lambda i, j: PINK_ if (i // 2) % 2 == 0 else CREAM_, 10, 0.86, True)
    # The hole is his mouth: dark, a tongue, teeth all round it. The eyes sit up on the fat of the ring.
    m.rings(spun(0, C[0], C[1], [(-12, 0), (-12, 36), (-2, 36), (-4, 0)], 12), MAW_)
    m.ball((C[0], 142, 2), (20, 14, 9), TONGUE_, 8, 4)
    for k, a in enumerate((-58, -30, 0, 30, 58, 128, 156, 204, 232)):
        t = math.radians(a)
        spike(m, (C[0] + math.sin(t) * 37, C[1] - math.cos(t) * 36, 8), (C[0] + math.sin(t) * (16 if k < 5 else 21), C[1] - math.cos(t) * (15 if k < 5 else 20), 13), 8.5, WHITE, 4)
    eyes(m, C[0], 74, 25, 24, 20, tilt=24)
    for s in (-1, 1):  # the rope they all have round them
        m.tube([(C[0] + s * 70, 62, 8, 3), (C[0] + s * 92, 92, 14, 3), (C[0] + s * 94, 146, 14, 3), (C[0] + s * 78, 182, 8, 3)], DECK, 4)
    m.part('top')
    lamp(m, 128, 42, 4, 1.2, 0, 24)
    m.part('tail')  # the valve
    m.tube([(186, 174, 20, 8), (198, 184, 28, 6), (206, 190, 32, 6)], '#ffd6e6~rubber', 7)
    m.ball((212, 195, 35), (8, 8, 6), PINK_DK, 7, 4)
    for s, k in ((-1, 'l'), (1, 'r')):
        m.part(f'leg_{k}')
        m.tube([(128 + s * 27, 192, 0, 11), (128 + s * 30, 200, 1, 11), (128 + s * 31, 208, 2, 11), (128 + s * 32, 216, 3, 11)], lambda i, j: '#2f6fd0' if i % 2 else DECK, 6)
        stand(m, s, 128 + s * 32, 128 + s * 33, 214, '#f1b98d', PINK_DK, 7)
        m.part(f'arm_{k}')
        arm(m, (128 + s * 80, 128, 6), (128 + s * 100, 138, 16), (128 + s * 110, 112, 30), 8, '#f1b98d', '#ffd4ae')
    return m


if __name__ == '__main__':
    ends(build, BONES, clips('hop', up=7, lean=4, tail=30))
