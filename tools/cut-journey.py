#!/usr/bin/env python3
"""`python3 tools/cut-journey.py`: cuts the tour card's pictures out of the painted tall map.

The Carnival's end-of-place moment (docs/CARNIVAL_WIN_MOMENT.md) shows the hop from the place just
freed to the next one on a small card. For each of the 24 hops this writes, to `public/sprites/map/`:

  journey_<n>.webp     the map around the two places, in colour (960 x 600)
  journey_<n>_p.webp   the same window as a pencil drawing on paper (720 x 450), for what is not yet freed

and `src/scenes/carnival/win/journeyCrops.data.ts`, which says which window of the map each picture
is (so the game can place the bus, the colour and the next villain). `n` is the journey index of the
place just freed (0 is the Garden, so journey_0 is Garden to Kitchen).

The window always holds both landmarks whole, with room above the upper one for the villain who
waits there, at the card's 1.6:1 shape. A pair that stands one above the other needs a window wider
than the map: the sides are then left as paper.

Reads the stitched map (`public/sprites/map/map_<n>.webp`, `tools/stitch-map.py`) and the places from
`src/entities/world/mapPlaces.data.ts`. `--preview` also writes a contact sheet to `_art_inbox/map/`.
"""

import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
MAP_DIR = ROOT / "public" / "sprites" / "map"
PLACES_TS = ROOT / "src" / "entities" / "world" / "mapPlaces.data.ts"
DATA_TS = ROOT / "src" / "scenes" / "carnival" / "win" / "journeyCrops.data.ts"
PREVIEW = ROOT / "_art_inbox" / "map" / "journey-preview.jpg"

# The card's picture, px, and the pencil drawing's share of that size.
CROP_W, CROP_H = 960, 600
PENCIL_SCALE = 0.75
ASPECT = CROP_W / CROP_H
# A landmark's footprint on the map, px (a little generous), and the room kept above the upper place.
LANDMARK_W, LANDMARK_H = 340, 300
HEADROOM = 110
MIN_WINDOW_W = 900
PAPER = (245, 242, 232)  # Cloud
GRAPHITE = (60, 60, 74)
PENCIL_BLUR = 9
PENCIL_GAMMA = 1.6
# Where a window is wider than the map, the map's sides fade to paper over this many map px.
EDGE_FEATHER = 130
# Every picture melts into the card's paper at its edges over this many picture px (no mask is needed in the game).
CARD_FEATHER = 22
COLOUR_QUALITY = 80
PENCIL_QUALITY = 62


def read_places() -> list[tuple[str, float, float]]:
    """The tall map's places, in journey order, as (id, x share, y share)."""
    source = PLACES_TS.read_text()
    block = re.search(r"MAP_PLACES: readonly MapPlace\[\] = \[(.*?)\];", source, re.S)
    if not block:
        sys.exit("MAP_PLACES not found in mapPlaces.data.ts")
    return [
        (name, float(x), float(y))
        for name, x, y in re.findall(r"id: '(\w+)', x: ([\d.]+), y: ([\d.]+)", block.group(1))
    ]


def read_map() -> Image.Image:
    """The stitched tall map, joined from its slices."""
    meta = json.loads((MAP_DIR / "map.json").read_text())
    whole = Image.new("RGB", (meta["width"], meta["height"]), PAPER)
    y = 0
    for index, height in enumerate(meta["slices"]):
        whole.paste(Image.open(MAP_DIR / f"map_{index}.webp").convert("RGB"), (0, y))
        y += height
    return whole


def window_for(a: tuple[float, float], b: tuple[float, float], map_w: int) -> tuple[int, int, int, int]:
    """The window (x, y, w, h in map px) that holds both places; x may be negative where it is wider than the map."""
    need_w = abs(b[0] - a[0]) + LANDMARK_W
    need_h = abs(b[1] - a[1]) + LANDMARK_H + HEADROOM
    w = max(MIN_WINDOW_W, need_w, need_h * ASPECT)
    h = w / ASPECT
    cx = (a[0] + b[0]) / 2
    # The room above the upper place is the villain's: the pair sits that much below the middle.
    cy = (a[1] + b[1]) / 2 - HEADROOM / 2
    x = cx - w / 2
    x = (map_w - w) / 2 if w >= map_w else min(max(0, x), map_w - w)
    return round(x), round(cy - h / 2), round(w), round(h)


def cut(whole: Image.Image, win: tuple[int, int, int, int]) -> Image.Image:
    """The window of the map on paper, the map's sides feathered into the paper where the window overhangs them."""
    x, y, w, h = win
    card = Image.new("RGB", (w, h), PAPER)
    box = (max(0, x), max(0, y), min(whole.width, x + w), min(whole.height, y + h))
    piece = whole.crop(box)
    mask = Image.new("L", piece.size, 255)
    if x < 0 or x + w > whole.width:
        mask = Image.fromarray(edge_alpha(piece.width, piece.height, EDGE_FEATHER, sides_only=True))
    card.paste(piece, (box[0] - x, box[1] - y), mask)
    return card


def edge_alpha(width: int, height: int, feather: int, sides_only: bool = False) -> np.ndarray:
    """An alpha that is solid in the middle and eases to nothing at the edges (only the left and right ones if `sides_only`)."""
    def ease(n: int) -> np.ndarray:
        d = np.minimum(np.arange(n), np.arange(n)[::-1]).astype(np.float32)
        t = np.clip(d / max(1, feather), 0, 1)
        return t * t * (3 - 2 * t)

    across = ease(width)[None, :]
    down = np.ones((height, 1), np.float32) if sides_only else ease(height)[:, None]
    return (across * down * 255).astype(np.uint8)


def on_paper(picture: Image.Image) -> Image.Image:
    """The picture with its edges melted into the card's paper."""
    paper = Image.new("RGB", picture.size, PAPER)
    paper.paste(picture, (0, 0), Image.fromarray(edge_alpha(picture.width, picture.height, CARD_FEATHER)))
    return paper


def pencil(picture: Image.Image) -> Image.Image:
    """A painting as a pencil drawing on paper: its lines kept, its washes gone (a colour dodge of the grey picture by its own blur)."""
    grey = picture.convert("L")
    soft = ImageChops.invert(grey).filter(ImageFilter.GaussianBlur(PENCIL_BLUR))
    g = np.asarray(grey).astype(np.float32)
    s = np.asarray(soft).astype(np.float32)
    light = (np.clip(g * 255 / (255 - s + 1), 0, 255) / 255) ** PENCIL_GAMMA
    out = np.zeros((picture.height, picture.width, 3), np.float32)
    for c in range(3):
        out[..., c] = PAPER[c] * light + GRAPHITE[c] * (1 - light)
    return Image.fromarray(out.astype(np.uint8))


def write_data(windows: list[tuple[int, int, int, int]], places: list[tuple[str, float, float]]) -> None:
    rows = "\n".join(
        f"  {{ x: {x}, y: {y}, w: {w}, h: {h} }}, // {places[i][0]} to {places[i + 1][0]}"
        for i, (x, y, w, h) in enumerate(windows)
    )
    DATA_TS.parent.mkdir(parents=True, exist_ok=True)
    DATA_TS.write_text(
        "/**\n"
        " * Written by `tools/cut-journey.py`: do not edit by hand. The tour card's pictures\n"
        " * (`public/sprites/map/journey_<n>.webp` in colour, `journey_<n>_p.webp` in pencil) and the window of\n"
        " * the painted tall map each one shows, in map px (`MAP_ART`); row n is the hop from place n to n + 1.\n"
        " * A window wider than the map (x below 0) has paper at its sides.\n"
        " */\n\n"
        "/** One window of the tall map. */\n"
        "export interface JourneyWindow {\n"
        "  readonly x: number;\n"
        "  readonly y: number;\n"
        "  readonly w: number;\n"
        "  readonly h: number;\n"
        "}\n\n"
        "/** The colour picture's size, px, and the pencil picture's share of it. */\n"
        f"export const JOURNEY_CROP = {{ width: {CROP_W}, height: {CROP_H}, pencilScale: {PENCIL_SCALE} }} as const;\n\n"
        "export const JOURNEY_WINDOWS: readonly JourneyWindow[] = [\n"
        f"{rows}\n"
        "];\n"
    )


def main() -> None:
    places = read_places()
    whole = read_map()
    points = [(x * whole.width, y * whole.height) for _, x, y in places]
    windows: list[tuple[int, int, int, int]] = []
    sheet: list[Image.Image] = []
    total = 0
    for i in range(len(places) - 1):
        win = window_for(points[i], points[i + 1], whole.width)
        windows.append(win)
        full = cut(whole, win)
        colour = on_paper(full.resize((CROP_W, CROP_H), Image.LANCZOS))
        drawn = pencil(colour).resize((round(CROP_W * PENCIL_SCALE), round(CROP_H * PENCIL_SCALE)), Image.LANCZOS)
        a = MAP_DIR / f"journey_{i}.webp"
        b = MAP_DIR / f"journey_{i}_p.webp"
        colour.save(a, "WEBP", quality=COLOUR_QUALITY, method=6)
        drawn.save(b, "WEBP", quality=PENCIL_QUALITY, method=6)
        total += a.stat().st_size + b.stat().st_size
        print(f"{i:2d} {places[i][0]:>10} to {places[i + 1][0]:<10} window {win}  {a.stat().st_size // 1024} + {b.stat().st_size // 1024} KB")
        if "--preview" in sys.argv:
            tile = colour.copy()
            tile.paste(drawn.resize((CROP_W // 2, CROP_H // 2)), (0, 0))
            draw = ImageDraw.Draw(tile)
            for p in (points[i], points[i + 1]):
                px = (p[0] - win[0]) / win[2] * CROP_W
                py = (p[1] - win[1]) / win[3] * CROP_H
                draw.ellipse((px - 9, py - 9, px + 9, py + 9), outline=(255, 0, 80), width=4)
            sheet.append(tile.resize((CROP_W // 3, CROP_H // 3)))
    write_data(windows, places)
    print(f"{len(windows)} hops, {total / 1024 / 1024:.2f} MB in all; wrote {DATA_TS.relative_to(ROOT)}")
    if sheet:
        cols = 4
        w, h = sheet[0].size
        board = Image.new("RGB", (cols * w, ((len(sheet) + cols - 1) // cols) * h), (30, 30, 30))
        for n, tile in enumerate(sheet):
            board.paste(tile, ((n % cols) * w, (n // cols) * h))
        PREVIEW.parent.mkdir(parents=True, exist_ok=True)
        board.save(PREVIEW, quality=85)
        print(f"preview: {PREVIEW.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
