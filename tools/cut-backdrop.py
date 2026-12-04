"""
Cuts a world's two backdrop paintings into the pictures the game loads: `npm run backdrops -- <id> [<id> ...]`.

A world has a wide painting (16:9) and a tall one (9:16), saved in `_art_inbox/worlds` as `<id>_bg` and
`<id>_bg_tall` (any picture extension). This covers each to the size the game ships (1600x900 and
900x1600), cropping the middle if the painting is not exactly that shape, writes
`public/sprites/worlds/<id>_bg.webp` and `<id>_bg_tall.webp`, then remakes every world's small picture
(`tools/make-world-thumbs.py`).

    python3 tools/cut-backdrop.py castle beach
"""

import os
import subprocess
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INBOX = os.path.join(ROOT, "_art_inbox", "worlds")
OUT = os.path.join(ROOT, "public", "sprites", "worlds")
EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp")
SHAPES = {"_bg": (1600, 900), "_bg_tall": (900, 1600)}
WEBP_QUALITY = 76


def find(name):
    """The inbox file called `name` with any picture extension, or None."""
    for ext in EXTENSIONS:
        candidate = os.path.join(INBOX, name + ext)
        if os.path.isfile(candidate):
            return candidate
    return None


def cover(source, out, size):
    """Scales the painting to cover `size`, crops the middle and writes it as WebP."""
    picture = Image.open(source).convert("RGB")
    scale = max(size[0] / picture.width, size[1] / picture.height)
    resized = picture.resize((round(picture.width * scale), round(picture.height * scale)), Image.LANCZOS)
    left = (resized.width - size[0]) // 2
    top = (resized.height - size[1]) // 2
    resized.crop((left, top, left + size[0], top + size[1])).save(out, "WEBP", quality=WEBP_QUALITY, method=6)
    print(f"  {os.path.basename(out)}  {os.path.getsize(out) / 1024:.0f} KB")


def main():
    worlds = sys.argv[1:]
    if not worlds:
        sys.exit("usage: python3 tools/cut-backdrop.py <world id> [<world id> ...]")
    for world in worlds:
        for suffix, size in SHAPES.items():
            source = find(world + suffix)
            if source is None:
                sys.exit(f"{world}{suffix}: not found in {INBOX}")
            cover(source, os.path.join(OUT, f"{world}{suffix}.webp"), size)
    subprocess.run([sys.executable, os.path.join(ROOT, "tools", "make-world-thumbs.py")], check=True)


if __name__ == "__main__":
    main()
