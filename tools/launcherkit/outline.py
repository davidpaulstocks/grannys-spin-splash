"""Turns a painting's darkest line navy (docs/LAUNCHER_PIPELINE.md, step 7).

The style's line is one thick dark navy outline. The Gemini app often returns a card whose line is a dark
plum or near-black instead, and repairing that there costs a picture of the day's allowance each time. This
does it in the cutter, by one fixed rule with nothing to estimate: a pixel that is very dark and nearly
colourless is ink, and ink is navy. Such a pixel keeps its own darkness and takes navy's colour; a pixel a
little less dark (the soft edge of a line) is moved part of the way. Nothing else is touched: not a dark
red, brown, green or blue (they have colour), not anything lighter than a line.

What it does NOT repair is a line that came back light or clearly brown (brighter than DARK in any channel,
as one kettle card's 78, 63, 60 was): that is still repaired by the painter, with the one-part edit.

    python3 tools/launcherkit/outline.py <raw picture> <out.png>     look at what it would do to one raw

Used by cardcut.py on every card (the rig views come back navy), unless the card block of the launcher's
fixes.json entry says "outline": false.
"""
import sys

import numpy as np
from PIL import Image

NAVY = np.array([12.0, 14.0, 34.0])  # the painted line of an approved card (about 10, 11, 31)
FULL, DARK = 50.0, 80.0  # ink at or under FULL in its brightest channel is moved all the way, none at DARK
GREY, GREY_END = 22.0, 34.0  # its channels lie within GREY of one another (all the way), none by GREY_END


def navy(rgb):
    """`rgb` (uint8, h x w x 3) with its ink navy, and the share of the picture's pixels that moved visibly."""
    p = rgb.astype(np.float32)
    hi, lo = p.max(axis=2), p.min(axis=2)
    weight = np.clip((DARK - hi) / (DARK - FULL), 0.0, 1.0) * np.clip((GREY_END - (hi - lo)) / (GREY_END - GREY), 0.0, 1.0)
    target = NAVY[None, None, :] * (hi / NAVY.max())[..., None]  # navy at the pixel's own darkness
    out = np.clip(p + weight[..., None] * (target - p), 0, 255).round().astype(np.uint8)
    moved = float((np.abs(out.astype(np.int16) - rgb.astype(np.int16)).max(axis=2) > 8).mean())
    return out, moved


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src = np.asarray(Image.open(sys.argv[1]).convert("RGB"))
    done, share = navy(src)
    Image.fromarray(done).save(sys.argv[2])
    print(f"{share * 100:.1f}% of the picture's pixels moved toward navy")
