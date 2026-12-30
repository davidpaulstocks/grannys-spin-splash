"""The Magpie Pincher: the Crowling's body plan in black and white, with a robber's mask and a swag sack.
Run: blender -b --python magpie.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import crowling as C  # noqa: E402

C.PURPLE, C.PURPLE_DK, C.PURPLE_LT, C.BELLY = '#2b2b35', '#1c1c24', '#f1efe6', '#f4f2ea'
C.ORANGE, C.ORANGE_DK = '#f2b132', '#d98a1c'

if __name__ == '__main__':
    C.build('magpie').export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), C.BONES, C.CLIPS)
