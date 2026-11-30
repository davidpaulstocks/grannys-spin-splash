"""
Makes each world's small picture from its wide backdrop: `npm run thumbs`.

Only the world a player is in has its full backdrop loaded (the rest are fetched when their world is
opened), but Home's world tiles, the Tour map and the results screen show every world. So every world
ships a small picture, `public/sprites/worlds/<id>_thumb.webp`, loaded at start-up: it is what the tiles
show, and what stands in, soft, for the moment a backdrop takes to arrive.

    python3 tools/make-world-thumbs.py          # every world with a wide backdrop
"""

import glob
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORLDS = os.path.join(ROOT, "public", "sprites", "worlds")
SUFFIX = "_bg.webp"
SIZE = (320, 180)  # 16:9; a venue tile is 216x124 and is drawn at 2x at most
WEBP_QUALITY = 72


def main():
    total = 0
    for source in sorted(glob.glob(os.path.join(WORLDS, f"*{SUFFIX}"))):
        world = os.path.basename(source)[: -len(SUFFIX)]
        out = os.path.join(WORLDS, f"{world}_thumb.webp")
        picture = Image.open(source).convert("RGB")
        # Cover the 16:9 box, then crop the middle: the backdrops are 16:9 already, so this is a plain resize.
        scale = max(SIZE[0] / picture.width, SIZE[1] / picture.height)
        resized = picture.resize((round(picture.width * scale), round(picture.height * scale)), Image.LANCZOS)
        left = (resized.width - SIZE[0]) // 2
        top = (resized.height - SIZE[1]) // 2
        resized.crop((left, top, left + SIZE[0], top + SIZE[1])).save(out, "WEBP", quality=WEBP_QUALITY, method=6)
        size = os.path.getsize(out)
        total += size
        print(f"  {world}_thumb.webp  {size / 1024:.1f} KB")
    print(f"  {total / 1024:.1f} KB in all")


if __name__ == "__main__":
    main()
