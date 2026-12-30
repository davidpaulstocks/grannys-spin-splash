"""The rat (rodent body plan). Run: blender -b --python rat.py -- out.glb"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import a_rodent as A  # noqa: E402

if __name__ == '__main__':
    A.build('rat').export_rig(os.path.abspath(sys.argv[sys.argv.index('--') + 1]), A.BONES, A.clips('rat' == 'mole'))
