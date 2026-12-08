#!/usr/bin/env python3
"""`npm run map`: joins the painted map panels into one tall map and one wide map and cuts each into slices.

The panels are painted in the owner's Flow project (docs/DRY_SPELL_PLAN.md, section 4) and wait in
`_art_inbox/map/` as `map-panel-1.jpg` (home and town, the bottom of the map) to `map-panel-4.jpg`
(the sky, the top). Each fades to mist at the edges it shares with a neighbour, so they are joined
with a cross-fade and a soft band of mist over each seam. Sideways screens get a second, wide map of
the same journey running left to right (`mapwide-panel-1.jpg` to `mapwide-panel-4.jpg`, written as
`mapwide_<n>.webp` and `mapwide.json`, slices being widths).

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
# The wide map for sideways screens: the same journey, left (home) to right (the sky).
PANELS_LEFT_TO_RIGHT = ["mapwide-panel-1.jpg", "mapwide-panel-2.jpg", "mapwide-panel-3.jpg", "mapwide-panel-4.jpg"]
# Width the map is shipped at: an upright phone's 720 logical px at the 1.5x handheld render cap.
SHIP_WIDTH = 1080
# Height the wide map is shipped at: a sideways screen's 720 logical px at the same 1.5x.
SHIP_HEIGHT_WIDE = 1080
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


def build(names: list[str], prefix: str, wide: bool) -> bool:
    """Joins one set of panels and writes its slices, its json and its ruled previews. False if a panel is missing."""
    missing = [name for name in names if not (INBOX / name).exists()]
    if missing:
        print(f"Skipping {prefix}: missing in {INBOX}: {', '.join(missing)}")
        return False
    panels = [Image.open(INBOX / name).convert("RGB") for name in names]
    # The wide map is joined left to right: turn it on its side, join it like the tall one, turn it back.
    if wide:
        panels = [panel.transpose(Image.TRANSPOSE) for panel in panels]
    whole = join(panels)
    if wide:
        whole = whole.transpose(Image.TRANSPOSE)
        scale = SHIP_HEIGHT_WIDE / whole.height
        whole = whole.resize((round(whole.width * scale), SHIP_HEIGHT_WIDE), Image.LANCZOS)
    else:
        scale = SHIP_WIDTH / whole.width
        whole = whole.resize((SHIP_WIDTH, round(whole.height * scale)), Image.LANCZOS)

    long_side = whole.width if wide else whole.height
    count = -(-long_side // MAX_SLICE_HEIGHT)
    step = -(-long_side // count)
    OUT.mkdir(parents=True, exist_ok=True)
    lengths = []
    lines = int(1 / GRID_STEP)
    for index in range(count):
        start = index * step
        end = min(start + step, long_side)
        box = (start, 0, end, whole.height) if wide else (0, start, whole.width, end)
        piece = whole.crop(box)
        piece.save(OUT / f"{prefix}_{index}.webp", "WEBP", quality=WEBP_QUALITY, method=6)
        lengths.append(end - start)

        # The preview: rules at tenths across the short side, and along the long side at shares of the WHOLE map.
        preview = piece.copy()
        draw = ImageDraw.Draw(preview)
        for line in range(1, lines):
            if wide:
                y = round(piece.height * line * GRID_STEP)
                draw.line([(0, y), (piece.width, y)], fill=(255, 0, 80), width=2)
            else:
                x = round(piece.width * line * GRID_STEP)
                draw.line([(x, 0), (x, piece.height)], fill=(255, 0, 80), width=2)
        for line in range(1, lines * count):
            share = line * GRID_STEP / count
            at = round(long_side * share) - start
            if not 0 <= at < (end - start):
                continue
            if wide:
                draw.line([(at, 0), (at, piece.height)], fill=(255, 0, 80), width=2)
                draw.rectangle([(at, 0), (at + 86, 22)], fill=(255, 255, 255))
                draw.text((at + 4, 2), f"{share:.3f}", fill=(0, 0, 0))
            else:
                draw.line([(0, at), (piece.width, at)], fill=(255, 0, 80), width=2)
                draw.rectangle([(0, at - 22), (86, at)], fill=(255, 255, 255))
                draw.text((4, at - 20), f"{share:.3f}", fill=(0, 0, 0))
        preview.save(INBOX / f"preview-{prefix}-{index}.jpg", quality=80)

    (OUT / f"{prefix}.json").write_text(
        json.dumps({"width": whole.width, "height": whole.height, "slices": lengths}, indent=2) + "\n"
    )
    sizes = ", ".join(f"{(OUT / f'{prefix}_{i}.webp').stat().st_size // 1024} KB" for i in range(count))
    print(f"{prefix}: {whole.width} x {whole.height}, {count} slices ({sizes})")
    return True


def main() -> int:
    tall = build(PANELS_TOP_TO_BOTTOM, "map", wide=False)
    wide = build(PANELS_LEFT_TO_RIGHT, "mapwide", wide=True)
    return 0 if tall and wide else 1


if __name__ == "__main__":
    sys.exit(main())
