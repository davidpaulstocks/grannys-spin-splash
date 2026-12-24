"""grab.py [--flow] target: wait up to 45 s for a fresh download in ~/Downloads (under 120 s old) and move it to target.

Two painters may be downloading at once, one from the Gemini app and one from Flow, so each takes only its own
surface's files: without --flow only a file the Gemini app names (Gemini_Generated_Image...), with --flow only
an image that is NOT so named. Nothing else in ~/Downloads is touched.
"""
import glob
import os
import shutil
import sys
import time

from PIL import Image

args = [a for a in sys.argv[1:] if a != "--flow"]
flow = "--flow" in sys.argv[1:]
if len(args) != 1:
    sys.exit(__doc__)
target = args[0]
dl = os.path.expanduser("~/Downloads")
GEMINI = "Gemini_Generated_Image"


def mine(path):
    name = os.path.basename(path)
    if name.endswith(".crdownload"):
        return False
    if name.startswith(GEMINI):
        return not flow
    return flow and name.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))


t0 = time.time()
while time.time() - t0 < 45:
    now = time.time()
    c = [f for f in glob.glob(os.path.join(dl, "*")) if mine(f) and now - os.path.getmtime(f) < 120]
    if c:
        c.sort(key=os.path.getmtime)
        f = c[-1]
        s1 = os.path.getsize(f)
        time.sleep(1.0)
        if os.path.getsize(f) == s1 and s1 > 0:
            if os.path.exists(target):
                print("TARGET EXISTS, not overwriting:", target)
                sys.exit(2)
            shutil.move(f, target)
            im = Image.open(target)
            print("moved", os.path.basename(f), "->", target, im.size, os.path.getsize(target))
            sys.exit(0)
    time.sleep(1)
print("no new download found" + (" (Flow files only: not named Gemini_Generated_Image...)" if flow else " (Gemini files only; pass --flow for a Flow download)"))
sys.exit(1)
