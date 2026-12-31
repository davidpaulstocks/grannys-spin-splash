#!/usr/bin/env python3
"""The wheel's pointer: Granny's painted jet the right way up over a gold needle that points down at the
winning card. Reads public/sprites/wheel/jet.webp, writes public/sprites/wheel/jet_pointer.webp (512 square)."""
from PIL import Image, ImageDraw

SIDE, JET, OVER = 512, 392, 4  # the picture, the jet's side in it, how finely the needle is drawn
INK, GOLD, SHINE = (31, 33, 56, 255), (255, 201, 60, 255), (255, 240, 176, 255)
ROOT = "public/sprites/wheel/"

big = Image.new("RGBA", (SIDE * OVER, SIDE * OVER))
d = ImageDraw.Draw(big)
at = lambda pts: [(x * OVER, y * OVER) for x, y in pts]
d.polygon(at([(256 - 66, 356), (256 + 66, 356), (256, 510)]), fill=INK)
d.polygon(at([(256 - 53, 364), (256 + 53, 364), (256, 488)]), fill=GOLD)
d.polygon(at([(256 - 40, 364), (256 - 14, 364), (256 - 4, 462)]), fill=SHINE)
out = big.resize((SIDE, SIDE), Image.LANCZOS)
jet = Image.open(ROOT + "jet.webp").convert("RGBA").resize((JET, JET), Image.LANCZOS)
out.alpha_composite(jet, ((SIDE - JET) // 2, 0))
out.save(ROOT + "jet_pointer.webp", quality=88, method=6)
