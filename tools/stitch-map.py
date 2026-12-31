#!/usr/bin/env python3
"""`npm run map`: joins the painted map panels into one tall map and one wide map and cuts each into slices.

The panels are painted in the owner's Flow project and wait in `_art_inbox/map/vivid/` (git-ignored; kept in
the main checkout, or name another folder with `--inbox <dir>`) as `map-1-a.jpg` (home and town, the bottom of
the map) to `map-4-a.jpg` (the sky, the top). They are the colourful repaint of 2026-12-31: the first set
(`map-panel-<n>.jpg`) faded to white mist at every edge, which made the whole map look washed out from the
air, so nothing here lays mist any more. Neighbours are joined by a cross-fade along a ragged line, after the
colours on both sides of the seam have been drawn toward each other, so no straight edge shows. The landmarks
stand exactly where they stood on the first set, and the overlap is unchanged, so `mapPlaces.data.ts` holds.
Sideways screens get a second, wide map of the same journey running left to right (`mapwide-<n>-a.jpg`,
written as `mapwide_<n>.webp` and `mapwide.json`, slices being widths).

A phone's graphics chip may refuse a texture taller than 4096 px (some, 2048), so the joined map is
written as slices no taller than MAX_SLICE_HEIGHT, top slice first, to `public/sprites/map/`, with
`map.json` saying how tall each is. Also writes `preview-<n>.jpg` beside the panels: each slice with a
ruled grid, for reading off where the places are.
"""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
INBOX = ROOT / "_art_inbox" / "map" / "vivid"
if "--inbox" in sys.argv:
    INBOX = Path(sys.argv[sys.argv.index("--inbox") + 1])
OUT = ROOT / "public" / "sprites" / "map"

PANELS_TOP_TO_BOTTOM = ["map-4-a.jpg", "map-3-a.jpg", "map-2-a.jpg", "map-1-a.jpg"]
# The wide map for sideways screens: the same journey, left (home) to right (the sky).
PANELS_LEFT_TO_RIGHT = ["mapwide-1-a.jpg", "mapwide-2-a.jpg", "mapwide-3-a.jpg", "mapwide-4-a.jpg"]
# Width the map is shipped at: an upright phone's 720 logical px at the 1.5x handheld render cap.
SHIP_WIDTH = 1080
# Height the wide map is shipped at: a sideways screen's 720 logical px at the same 1.5x.
SHIP_HEIGHT_WIDE = 1080
# How far neighbouring panels overlap, as a share of a panel's height.
OVERLAP_SHARE = 0.07
# The size every panel is brought to before joining: the first set's, so the joined map keeps its size.
PANEL_SHORT, PANEL_LONG = 1536, 2752
# How far from a seam (a share of a panel's height) its neighbours' colours are drawn together, and how much.
MATCH_SHARE = 0.2
MATCH_STRENGTH = 0.8
# How ragged the join is: how far the fade wanders, as a share of the overlap.
RAGGED = 0.7
RAGGED_SEED = 7
# Skies painted out where a panel's sky would show as a pale stripe against its neighbour's ground or sea. Each is
# (panel, box as left, top, right, bottom shares, the colour at the box's top and at its bottom, how the paint fades
# across the box from left to right, only the bluish and pale pixels or every pixel).
PAINT_OUTS = {
    "map-1-a.jpg": [((0, 0, 1, 0.1), (112, 160, 62), (128, 176, 66), (1, 1), True)],
    "mapwide-2-a.jpg": [((0, 0, 0.3, 0.13), (70, 135, 52), (112, 170, 62), (1, 0), True)],
    "mapwide-4-a.jpg": [
        ((0, 0.15, 0.17, 0.36), (28, 112, 178), (36, 150, 200), (1, 0), False),
        ((0, 0, 0.17, 0.16), (60, 160, 226), (150, 208, 238), (0.9, 0), False),
    ],
}
# The finishing grade over the whole map.
SATURATION, CONTRAST = 1.06, 1.04
MAX_SLICE_HEIGHT = 2048
WEBP_QUALITY = 82
GRID_STEP = 0.1


def paint_out(panel: Image.Image, jobs: list) -> Image.Image:
    """Paints the listed boxes of a panel over in a flat wash that keeps the light and dark of what was there."""
    picture = np.asarray(panel, float).copy()
    height, width = picture.shape[:2]
    for (left, top, right, bottom), above, below, (start, end), sky_only in jobs:
        x0, x1, y0, y1 = int(left * width), int(right * width), int(top * height), int(bottom * height)
        part = picture[y0:y1, x0:x1]
        down = np.linspace(0, 1, y1 - y0)[:, None]
        wash = np.array(above) * (1 - down[..., None]) + np.array(below) * down[..., None]
        light = part.mean(axis=2, keepdims=True)
        wash = wash * (0.85 + 0.15 * light / max(light.mean(), 1))
        across = np.linspace(0, 1, x1 - x0)[None, :]
        ease = across * across * (3 - 2 * across)
        mask = (start * (1 - ease) + end * ease) * np.clip((1 - down) * 3, 0, 1)
        if sky_only:
            red, green, blue = part[..., 0], part[..., 1], part[..., 2]
            sky = ((blue > green * 0.86) & (light[..., 0] > 105)) | (np.minimum(red, blue) > 190)
            soft_sky = Image.fromarray((sky * 255).astype("uint8")).filter(ImageFilter.MaxFilter(7))
            mask = mask * np.asarray(soft_sky.filter(ImageFilter.GaussianBlur(4)), float) / 255
        picture[y0:y1, x0:x1] = part * (1 - mask[..., None]) + wash * mask[..., None]
    return Image.fromarray(picture.clip(0, 255).astype("uint8"))


def ragged_fade(width: int, height: int, seed: int) -> np.ndarray:
    """The share of the lower panel at each pixel of an overlap: 0 at its top, 1 at its bottom, the line wandering."""
    noise = np.random.default_rng(seed).random((5, 24)) * 255
    field = Image.fromarray(noise.astype("uint8")).resize((width, height), Image.BICUBIC)
    wander = (np.asarray(field, float) / 255 - 0.5) * RAGGED
    ramp = np.linspace(0, 1, height)[:, None]
    # The wander dies away at the overlap's own edges, so the panels always meet cleanly there.
    share = np.clip((ramp + wander * np.sin(np.pi * ramp) - 0.5) * 1.8 + 0.5, 0, 1)
    share = share * share * (3 - 2 * share)
    return np.where(ramp < 0.02, 0, np.where(ramp > 0.98, 1, share))[..., None]


def soft(strip: np.ndarray) -> np.ndarray:
    """A strip's colours with every detail blurred away, one row of them across its width."""
    row = Image.fromarray(strip.mean(axis=0, keepdims=True).clip(0, 255).astype("uint8"))
    return np.asarray(row.resize((12, 1), Image.BOX).resize((row.width, 1), Image.BICUBIC), float)


def match_colours(upper: np.ndarray, lower: np.ndarray, overlap: int) -> None:
    """Draws the colours of two neighbours together toward the seam they share, fading out away from it."""
    above, below = soft(upper[-overlap:]), soft(lower[:overlap])
    middle = (above + below) / 2
    reach = int(upper.shape[0] * MATCH_SHARE)
    ease = (np.linspace(0, 1, reach) ** 2)[:, None, None] * MATCH_STRENGTH
    upper[-reach:] += (middle - above) * ease
    lower[:reach] += (middle - below) * ease[::-1]


def join(panels: list[Image.Image]) -> Image.Image:
    """Stacks the panels top to bottom, each melting into the next along a ragged line."""
    width, height = panels[0].size
    overlap = int(height * OVERLAP_SHARE)
    step = height - overlap
    pictures = [np.asarray(panel, float).copy() for panel in panels]
    for upper, lower in zip(pictures, pictures[1:]):
        match_colours(upper, lower, overlap)
    whole = np.zeros((step * (len(panels) - 1) + height, width, 3))
    whole[:height] = pictures[0]
    for index, picture in enumerate(pictures[1:], start=1):
        top = step * index
        share = ragged_fade(width, overlap, RAGGED_SEED + index)
        seam = whole[top : top + overlap] * (1 - share) + picture[:overlap] * share
        whole[top : top + height] = picture
        whole[top : top + overlap] = seam
    joined = Image.fromarray(whole.clip(0, 255).astype("uint8"))
    joined = ImageEnhance.Contrast(ImageEnhance.Color(joined).enhance(SATURATION)).enhance(CONTRAST)
    return joined.filter(ImageFilter.UnsharpMask(radius=2, percent=40, threshold=3))


def build(names: list[str], prefix: str, wide: bool) -> bool:
    """Joins one set of panels and writes its slices, its json and its ruled previews. False if a panel is missing."""
    missing = [name for name in names if not (INBOX / name).exists()]
    if missing:
        print(f"Skipping {prefix}: missing in {INBOX}: {', '.join(missing)}")
        return False
    size = (PANEL_LONG, PANEL_SHORT) if wide else (PANEL_SHORT, PANEL_LONG)
    panels = [Image.open(INBOX / name).convert("RGB").resize(size, Image.LANCZOS) for name in names]
    panels = [paint_out(panel, PAINT_OUTS.get(name, [])) for name, panel in zip(names, panels)]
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
