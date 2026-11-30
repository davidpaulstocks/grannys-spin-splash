"""
Cuts a decorative frame painted on pure white into a transparent WebP: `npm run frame`.

The Shop's swirl frame for an upright phone is painted by the owner as one tall 9:16 picture on white
(`_art_inbox/ui/flourish_tall`). This removes the white outside the frame, the big empty middle and the
white gaps between its ribbons, keeps every detached droplet, crops to the frame and writes
`public/sprites/ui/title_flourish_tall.webp`. The white removal is the granny cutter's
(`tools/cut-granny.py`), with a lower floor for what counts as an enclosed gap.

    python3 tools/cut-frame.py [source] [output]
"""

import importlib.util
import os
import sys

from PIL import ImageChops, ImageFilter, Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_SOURCE = os.path.join(ROOT, "_art_inbox", "ui", "flourish_tall.jpg")
DEFAULT_OUTPUT = os.path.join(ROOT, "public", "sprites", "ui", "title_flourish_tall.webp")

OUTPUT_WIDTH = 720  # the upright view is 720 wide; a frame of soft swirls holds up at 2x from this
GAP_MIN_FRACTION = 0.00025  # enclosed white this big (a share of the picture) is a gap between ribbons
WEBP_QUALITY = 78


def load_granny_cutter():
    """The granny cutter's functions, loaded by path because its file name has a hyphen."""
    spec = importlib.util.spec_from_file_location("cut_granny", os.path.join(ROOT, "tools", "cut-granny.py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main():
    source = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_SOURCE
    output = sys.argv[2] if len(sys.argv) > 2 else DEFAULT_OUTPUT
    cutter = load_granny_cutter()
    cutter.HOLE_MIN_FRACTION = GAP_MIN_FRACTION
    rgb = Image.open(source).convert("RGB")
    background = cutter.border_background(rgb)
    holes = cutter.enclosed_holes(rgb, background)
    gone = ImageChops.lighter(background, holes.filter(ImageFilter.MaxFilter(3)))
    # Pull the edge in 1 px (eats the pale fringe), then soften it.
    alpha = ImageChops.invert(gone).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
    rgba = rgb.convert("RGBA")
    rgba.putalpha(alpha)
    box = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
    if box is None:
        raise SystemExit(f"{source}: nothing left after removing the white")
    frame = rgba.crop(box)
    height = round(frame.height * OUTPUT_WIDTH / frame.width)
    frame = frame.resize((OUTPUT_WIDTH, height), Image.LANCZOS)
    os.makedirs(os.path.dirname(output), exist_ok=True)
    frame.save(output, "WEBP", quality=WEBP_QUALITY, alpha_quality=90, method=6)
    print(f"{os.path.relpath(output, ROOT)}: {frame.width}x{frame.height}, {os.path.getsize(output) / 1024:.1f} KB")


if __name__ == "__main__":
    main()
