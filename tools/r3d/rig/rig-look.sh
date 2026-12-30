#!/bin/sh
# Flat stills of every key frame of a rig's clips, tiled into one sheet: tools/r3d/rig/rig-look.sh <id> <out.png> [yaw]
# (Blender's workbench, not the game: it shows the shapes and the poses.)
set -e
here=$(cd "$(dirname "$0")" && pwd)
dir=$(mktemp -d)
R3D_LOOK="$dir" R3D_YAW="${3:-25}" PYTHONDONTWRITEBYTECODE=1 /opt/homebrew/bin/blender -b --factory-startup --python "$here/$1.py" -- "$dir/x.glb" >/dev/null 2>&1
python3 "$here/look-sheet.py" "$dir" "$1" "$2"
rm -rf "$dir"
