#!/bin/sh
# Rebuilds public/sprites/carnival/standins/ from our own Blender script (no AI, no download).
set -e
cd "$(dirname "$0")/../.."
raw=$(mktemp -d)
"${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" --background --factory-startup --python-exit-code 1 --python tools/standins/render_standins.py -- "$raw"
python3 tools/standins/finish.py "$raw" public/sprites/carnival/standins
rm -r "$raw"
