"""Tumble dryer: a cream washing-machine block on wheels with steel arms and a fierce face in its glass door."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from creature import *  # noqa: E402,F403

CREAM, SHADE, STEEL_B, GLOW, GLOW_D = '#ece3d0', '#cfc4ac', '#a9b2c0', '#f09a4a', '#c4622e'
m = Creature('tumble_dryer').part('body')
m.box((128, 124, 0), (150, 176, 120), CREAM, 8)
m.box((128, 44, 0), (150, 28, 122), SHADE, 8)
for x, r in ((94, 8), (118, 8)):
    m.ball((x, 44, 62), (r, r, 4), STEEL_B, 8, 4)
m.box((170, 44, 62), (22, 10, 4), '#7a7468', 1.5)
# The door: a steel ring, the glass, and the face in it.
m.ball((128, 134, 60), (60, 60, 12), STEEL_B, 14, 6)
m.ball((128, 134, 66), (46, 46, 14), GLOW_D, 12, 5)
m.ball((128, 136, 74), (38, 38, 8), GLOW, 12, 6)
class Disc:
    def front(self, x, y, out=0.0):
        return (x, y, 82 + out)
face = Disc()
m.eyes(face, ((113, 128), (143, 128)), 10, (0, 1), 0.55)
m.part('ok_face')
m.tube([(100, 112, 84, 3), (112, 120, 86, 3.4)], INK, 4)
m.tube([(156, 112, 84, 3), (144, 120, 86, 3.4)], INK, 4)
m.smile(face, 128, 150, 20, 9, INK, 3.4)
m.box((128, 153, 86), (24, 7, 4), WHITE, 1.5)
m.part('body')
for s, n in ((-1, 'arm_l'), (1, 'arm_r')):
    m.limb(n, 128 + s * 76, 120, 0)
    m.tube(spline([(128 + s * 76, 120, 0, 7), (128 + s * 92, 140, 4, 6), (128 + s * 88, 170, 8, 6)], 5), STEEL_B, 5)
    m.ball((128 + s * 88, 178, 8), 8, STEEL_B, 6, 4)
for x in (76, 180):
    m.tube([(x, 206, 10, 6), (x, 222, 14, 6)], STEEL_B, 5)
    m.ball((x, 232, 16), (11, 11, 8), '#4a4e5c', 6, 4)
finish(m)
