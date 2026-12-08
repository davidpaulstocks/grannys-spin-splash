#!/usr/bin/env python3
"""Cuts public/sprites/ui/cage.webp into cage_back.png and cage_front.png (two aligned layers, same size).

The game draws cage_back, then the bandleader, then cage_front, so the creature stands INSIDE the cage:
  back  = the whole cage, a little darker and cooler;
  front = the dome and ring, the near half of the base (everything from floorY down) and only some of the bars
          (frontBarsX, bars that cross the creature; the others stay in the back layer as the far bars).
Settings: tools/cage-layers.json.  Usage: python3 tools/split-cage.py   (npm run bandleaders runs it)
"""

import json
import os
import subprocess

from PIL import Image, ImageChops, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def lane_x(x0, y, cfg):
    """Where the bar that stands at x0 at the cage's widest is at height y (bars lean in over the dome)."""
    cx = cfg["centreX"]
    t = (y - cfg["domeTopY"]) / (cfg["domeFullY"] - cfg["domeTopY"])
    t = max(0.0, min(1.0, t))
    spread = cfg["domeTopSpread"] + (1 - cfg["domeTopSpread"]) * (t ** 0.5)
    return cx + (x0 - cx) * spread


def main():
    with open(os.path.join(ROOT, "tools", "cage-layers.json")) as f:
        cfg = json.load(f)
    cage = Image.open(os.path.join(ROOT, cfg["source"])).convert("RGBA")
    w, h = cage.size
    r, g, b, a = cage.split()
    tint = cfg["backTint"]
    back = Image.merge("RGBA", (r.point(lambda v: int(v * tint[0])), g.point(lambda v: int(v * tint[1])),
                                b.point(lambda v: int(v * tint[2])), a))

    mask = Image.new("L", (w, h), 0)
    px = mask.load()
    for y in range(h):
        for x in range(w):
            if y >= cfg["floorY"] or y < cfg["domeKeepAboveY"]:
                px[x, y] = 255
                continue
            half = cfg["barHalfWidth"] * (0.5 + 0.5 * (lane_x(cfg["centreX"] + 1, y, cfg) - cfg["centreX"]))
            for x0 in cfg["frontBarsX"]:
                if abs(x - lane_x(x0, y, cfg)) <= cfg["barHalfWidth"]:
                    px[x, y] = 255
                    break
    mask = mask.filter(ImageFilter.GaussianBlur(1.2))
    front = cage.copy()
    front.putalpha(ImageChops.multiply(a, mask))
    out = os.path.join(ROOT, "public", "sprites", "ui")
    back.save(os.path.join(out, "cage_back.png"))
    front.save(os.path.join(out, "cage_front.png"))
    print("wrote cage_back and cage_front", cage.size)
    subprocess.run(["bash", "tools/sprite-optimise.sh"], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)


if __name__ == "__main__":
    main()
