"""Turns a painting's line navy (docs/LAUNCHER_PIPELINE.md, step 7).

The style's line is one thick dark navy outline. The painting tools often return a line that is dark plum,
maroon, brown, slate or black instead, and repairing that there costs a picture of the day's allowance each
time. This does it in the cutter, by two fixed rules with nothing to estimate:

  1. A THIN DARK STROKE IS INK. A dark pixel that belongs to no dark shape thicker than a line, and is much
     darker than what lies around it, is part of the line whatever its hue, and takes navy's colour at its
     own darkness. A broad dark fill (a chocolate pot's shadow, a black scoreboard, a navy wheel) is no stroke
     and keeps its colour; so does a soft dark shading that is only a little darker than its surroundings.
  2. COLOURLESS DARK IS INK. A very dark pixel with almost no colour of its own (near-black) takes navy's
     colour too, broad or thin, so nothing in a picture is pure black (the game's own rule).

What it does NOT repair is a line that came back LIGHT (brighter than DARK in its brightest channel, like
a pink or pale grey line): that is still the painter's to repair, with the one-part edit.

    python3 tools/launcherkit/outline.py <raw picture> <out.png>     look at what it would do to one raw

Used by cardcut.py and rigcut.py on every raw and by the projectile cutter, unless the launcher's fixes.json
entry says "outline": false (in its "card" block for the card, at its top level for the rig views).
"""
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

NAVY = np.array([12.0, 14.0, 34.0])  # the painted line of an approved card (about 10, 11, 31)
DARK = 96.0  # a stroke's pixel is at most this bright in its brightest channel
SOFT = 24.0  # and fades out of the rule over this much brightness below DARK (the line's soft edge)
LINE = 11  # half the width of the thickest stroke that still counts as a line, in px at a raw 1728 px tall
AROUND = 45  # the surroundings a stroke is compared with: a box this many px across (same scale)
CONTRAST = 0.62  # a stroke is at most this share of its surroundings' brightness
FULL, GREY_DARK = 50.0, 80.0  # rule 2: all the way at or under FULL, none at GREY_DARK
GREY, GREY_END = 22.0, 34.0  # rule 2: channels within GREY of one another (all the way), none by GREY_END


def strokes(hi, scale):
    """Rule 1's weight (0 to 1) for every pixel of `hi` (the brightest channel, float)."""
    dark = hi <= DARK
    r = max(2, int(round(LINE * scale)))
    yy, xx = np.ogrid[-r : r + 1, -r : r + 1]
    disc = xx * xx + yy * yy <= r * r
    broad = ndi.binary_opening(dark, structure=disc)  # dark shapes a disc of the line's width fits inside
    box = max(3, int(round(AROUND * scale)) | 1)
    around = ndi.uniform_filter(hi, size=box, mode="nearest")
    thin = dark & ~broad & (hi <= CONTRAST * around)
    return np.where(thin, np.clip((DARK - hi) / SOFT, 0.0, 1.0), 0.0)


def navy(rgb):
    """`rgb` (uint8, h x w x 3) with its line navy, and the share of the picture's pixels that moved visibly."""
    p = rgb.astype(np.float32)
    hi, lo = p.max(axis=2), p.min(axis=2)
    scale = rgb.shape[0] / 1728.0
    colourless = np.clip((GREY_DARK - hi) / (GREY_DARK - FULL), 0.0, 1.0) * np.clip(
        (GREY_END - (hi - lo)) / (GREY_END - GREY), 0.0, 1.0
    )
    weight = np.maximum(strokes(hi, scale), colourless)
    # Navy at the pixel's own darkness, but never lighter than a painted line's soft edge would be.
    target = NAVY[None, None, :] * (np.minimum(hi, 2.2 * NAVY.max()) / NAVY.max())[..., None]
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
