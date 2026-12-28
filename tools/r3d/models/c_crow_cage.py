"""The Baron's crow with an empty golden birdcage."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crow import *  # noqa: E402,F403

m, P = crow('crow_cage', 4, 0.76, False)
m.tube([(128 + math.sin(a) * 9, 164 - math.cos(a) * 9, 10, 2.6) for a in (2 * math.pi * j / 8 for j in range(8))], GOLD, 4, 1, True)
R, Z = 30, 10
for i in range(10):
    a = 2 * math.pi * i / 10
    x, z = math.sin(a), math.cos(a)
    m.tube([(128 + x * 4, 173, Z + z * 4, 2), (128 + x * R * 0.8, 184, Z + z * R * 0.8, 2), (128 + x * R, 200, Z + z * R, 2), (128 + x * R, 238, Z + z * R, 2)], '#ffe08a', 3)
for y, r in ((200, 2.6), (220, 2.4)):
    m.tube([(128 + math.sin(a) * R, y, Z + math.cos(a) * R, r) for a in (2 * math.pi * j / 10 for j in range(10))], GOLD, 4, 1, True)
m.lathe(128, [(236, 0), (237, 33), (246, 34), (248, 0)], GOLD_DK, 12, Z)
m.lathe(128, [(168, 0), (172, 10), (178, 12), (179, 0)], GOLD, 9, Z)
finish(m)
