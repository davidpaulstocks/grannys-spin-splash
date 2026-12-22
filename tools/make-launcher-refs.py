"""Builds reference montages for the launcher sheets: the six blasters of each sheet (rear-view pictures from
public/sprites/rig/) in a 3 x 2 grid on white, _art_inbox/launchers/refs/ref_NN.jpg, and sheets.json (ids per sheet).
Upload a montage to Gemini and ask it to turn each blaster into a catapult-style launcher with the same theme and colours.
Reads the id order from _art_inbox/launchers/order.txt (one id per line). Run from the project root."""
import json
import os
from PIL import Image

ORDER = [l.split("\t")[1] for l in open("_art_inbox/launchers/guns.tsv").read().split("\n") if l]
os.makedirs("_art_inbox/launchers/refs", exist_ok=True)
CELL = (500, 600)
sheets = {}
for s in range(0, len(ORDER), 6):
    ids = ORDER[s:s + 6]
    canvas = Image.new("RGB", (CELL[0] * 3, CELL[1] * 2), "white")
    for i, gid in enumerate(ids):
        p = f"public/sprites/rig/{gid}.webp"
        if not os.path.exists(p):
            continue
        im = Image.open(p).convert("RGBA")
        im.thumbnail((CELL[0] - 40, CELL[1] - 40))
        x = (i % 3) * CELL[0] + (CELL[0] - im.width) // 2
        y = (i // 3) * CELL[1] + (CELL[1] - im.height) // 2
        canvas.paste(im, (x, y), im)
    n = s // 6 + 1
    canvas.save(f"_art_inbox/launchers/refs/ref_{n:02d}.jpg", quality=88)
    sheets[n] = ids
json.dump(sheets, open("_art_inbox/launchers/sheets.json", "w"), indent=1)
print(len(sheets), "sheets")
