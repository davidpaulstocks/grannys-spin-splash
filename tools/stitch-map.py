#!/usr/bin/env python3
"""`npm run map`: joins the four painted map panels into one tall map and cuts it into slices.

The panels are painted in the owner's Flow project (docs/DRY_SPELL_PLAN.md, section 4) and wait in
`_art_inbox/map/` as `map-panel-1.jpg` (home and town, the bottom of the map) to `map-panel-4.jpg`
(the sky, the top). Each fades to mist at the edges it shares with a neighbour, so they are joined
with a cross-fade and a soft band of mist over each seam.

A phone's graphics chip may refuse a texture taller than 4096 px (some, 2048), so the joined map is
written as slices no taller than MAX_SLICE_HEIGHT, top slice first, to `public/sprites/map/`, with
`map.json` saying how tall each is. Also writes `_art_inbox/map/preview-<n>.jpg`: each slice with a
ruled grid, for reading off where the places are.
"""

import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
INBOX = ROOT / "_art_inbox" / "map"
OUT = ROOT / "public" / "sprites" / "map"

PANELS_TOP_TO_BOTTOM = ["map-panel-4.jpg", "map-panel-3.jpg", "map-panel-2.jpg", "map-panel-1.jpg"]
# Width the map is shipped at: an upright phone's 720 logical px at the 1.5x handheld render cap.
SHIP_WIDTH = 1080
# How far neighbouring panels overlap, as a share of a panel's height.
OVERLAP_SHARE = 0.07
# The band of mist laid over each seam: its height as a share of a panel's height and its strength.
MIST_SHARE = 0.10
MIST_STRENGTH = 0.55
MIST_COLOUR = (245, 242, 232)  # Cloud
MAX_SLICE_HEIGHT = 2048
WEBP_QUALITY = 82
GRID_STEP = 0.1


def fade_mask(width: int, height: int, top_to_bottom: bool) -> Image.Image:
    """A vertical ramp, 0 to 255 (or 255 to 0), `height` tall."""
    ramp = Image.linear_gradient("L").resize((width, height))
    return ramp if top_to_bottom else ramp.transpose(Image.FLIP_TOP_BOTTOM)


def mist_band(width: int, height: int) -> Image.Image:
    """A band of mist, strongest along its middle and clear at its top and bottom edges."""
    half = fade_mask(width, height // 2, True)
    alpha = Image.new("L", (width, height))
    alpha.paste(half, (0, 0))
    alpha.paste(half.transpose(Image.FLIP_TOP_BOTTOM), (0, height - height // 2))
    alpha = alpha.point(lambda value: int(value * MIST_STRENGTH))
    band = Image.new("RGBA", (width, height), MIST_COLOUR + (0,))
    band.putalpha(alpha)
    return band


def join(panels: list[Image.Image]) -> Image.Image:
    """Stacks the panels top to bottom with a cross-fade and mist at each seam."""
    width, height = panels[0].size
    overlap = int(height * OVERLAP_SHARE)
    step = height - overlap
    whole = Image.new("RGB", (width, step * (len(panels) - 1) + height))
    whole.paste(panels[0], (0, 0))
    for index, panel in enumerate(panels[1:], start=1):
        top = step * index
        mask = Image.new("L", (width, height), 255)
        mask.paste(fade_mask(width, overlap, True), (0, 0))
        whole.paste(panel, (0, top), mask)
        mist_height = int(height * MIST_SHARE)
        band = mist_band(width, mist_height)
        whole.paste(band, (0, top + overlap // 2 - mist_height // 2), band)
    return whole


def main() -> int:
    missing = [name for name in PANELS_TOP_TO_BOTTOM if not (INBOX / name).exists()]
    if missing:
        print(f"Missing in {INBOX}: {', '.join(missing)}")
        return 1
    panels = [Image.open(INBOX / name).convert("RGB") for name in PANELS_TOP_TO_BOTTOM]
    whole = join(panels)
    scale = SHIP_WIDTH / whole.width
    whole = whole.resize((SHIP_WIDTH, round(whole.height * scale)), Image.LANCZOS)

    count = -(-whole.height // MAX_SLICE_HEIGHT)
    slice_height = -(-whole.height // count)
    OUT.mkdir(parents=True, exist_ok=True)
    heights = []
    for index in range(count):
        top = index * slice_height
        piece = whole.crop((0, top, SHIP_WIDTH, min(top + slice_height, whole.height)))
        piece.save(OUT / f"map_{index}.webp", "WEBP", quality=WEBP_QUALITY, method=6)
        heights.append(piece.height)

        preview = piece.copy()
        draw = ImageDraw.Draw(preview)
        lines = int(1 / GRID_STEP)
        for line in range(1, lines):
            x = round(piece.width * line * GRID_STEP)
            draw.line([(x, 0), (x, piece.height)], fill=(255, 0, 80), width=2)
        # Horizontal rules are at tenths of the WHOLE map's height, labelled with that share.
        for line in range(1, lines * count):
            share = line * GRID_STEP / count
            y = round(whole.height * share) - top
            if 0 <= y < piece.height:
                draw.line([(0, y), (piece.width, y)], fill=(255, 0, 80), width=2)
                draw.rectangle([(0, y - 22), (86, y)], fill=(255, 255, 255))
                draw.text((4, y - 20), f"{share:.3f}", fill=(0, 0, 0))
        preview.save(INBOX / f"preview-{index}.jpg", quality=80)

    (OUT / "map.json").write_text(
        json.dumps({"width": SHIP_WIDTH, "height": whole.height, "slices": heights}, indent=2) + "\n"
    )
    sizes = ", ".join(f"{(OUT / f'map_{i}.webp').stat().st_size // 1024} KB" for i in range(count))
    print(f"Map {SHIP_WIDTH} x {whole.height}, {count} slices ({sizes})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
