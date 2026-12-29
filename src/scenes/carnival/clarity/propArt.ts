/** The plaque on the fence, the chest and its shelf, and the rim of light, each drawn into a texture. */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { POST } from './clarity.data';

const WOOD = 0xb9824f;
const WOOD_LIGHT = 0xd9a46a;
const WOOD_DARK = 0x7d5433;

/** The baked plaque's radius, px. */
export const PLAQUE_R = 84;

/** Half the plaque's picture, px. */
export const PLAQUE_HALF = PLAQUE_R + 24;
const PLAQUE_KEY = 'clarity_plaque';
const css = (hex: number): string => `#${hex.toString(16).padStart(6, '0')}`;

/**
 * Paints the round wooden plaque hung on the boards: `lit` of its pegs gold, its rim in `rim`, picture
 * `pic` on it (when it has loaded). One canvas, painted again when any of them changes, so the whole prize
 * is one picture on the stage; its source's `stamp` tells the stage it has changed.
 */
export function paintPlaque(
  scene: Phaser.Scene,
  lit: number,
  rim: number,
  pic: string | null,
): string {
  const k = 1 / BAKED_SCALE;
  const size = Math.ceil(PLAQUE_HALF * 2 * k);
  const t = scene.textures.exists(PLAQUE_KEY)
    ? (scene.textures.get(PLAQUE_KEY) as Phaser.Textures.CanvasTexture)
    : scene.textures.createCanvas(PLAQUE_KEY, size, size);
  if (!t) return PLAQUE_KEY;
  const c = t.context;
  const r = PLAQUE_R;
  const disc = (x: number, y: number, radius: number, hex: number, alpha = 1): void => {
    c.globalAlpha = alpha;
    c.fillStyle = css(hex);
    c.beginPath();
    c.arc(x, y, radius, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  };
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, size, size);
  c.setTransform(k, 0, 0, k, size / 2, size / 2);
  // Its string, over a nail.
  c.strokeStyle = css(COLOUR.ink);
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-r * 0.6, -r * 0.72);
  c.lineTo(0, -r - 16);
  c.lineTo(r * 0.6, -r * 0.72);
  c.stroke();
  disc(0, -r - 16, 6, COLOUR.ink);
  disc(5, 8, r + 2, COLOUR.ink, 0.28);
  disc(0, 0, r + 3, COLOUR.ink);
  disc(0, 0, r, rim);
  disc(0, 0, r - 7, COLOUR.ink);
  disc(0, 0, r - 10, WOOD);
  disc(0, 0, r * 0.66, WOOD_DARK);
  disc(0, 0, r * 0.62, COLOUR.cloud);
  for (let i = 0; i < POST.pegs; i++) {
    const a = (i / POST.pegs) * Math.PI * 2 - Math.PI / 2;
    const [x, y] = [Math.cos(a) * r * 0.775, Math.sin(a) * r * 0.775];
    disc(x, y, 9.5, COLOUR.ink);
    disc(x, y, 7, i < lit ? COLOUR.sunnyGold : WOOD_DARK);
    if (i < lit) disc(x - 2, y - 2.5, 2.2, 0xffffff, 0.8);
  }
  if (pic) {
    const f = scene.textures.getFrame(pic);
    const fit = (r * POST.picture) / Math.max(f.cutWidth, f.cutHeight);
    const [w, h] = [f.cutWidth * fit, f.cutHeight * fit];
    c.drawImage(
      f.source.image as HTMLImageElement,
      f.cutX,
      f.cutY,
      f.cutWidth,
      f.cutHeight,
      -w / 2,
      -h / 2,
      w,
      h,
    );
  }
  t.refresh();
  const src = t.source[0] as (Phaser.Textures.TextureSource & { stamp?: number }) | undefined;
  if (src) src.stamp = (src.stamp ?? 0) + 1;
  return PLAQUE_KEY;
}

/** The shelf, `SHELF.w` wide, its top at the picture's middle. */
export const SHELF = { w: 150, h: 46 } as const;

export function shelfKey(scene: Phaser.Scene): string {
  const key = 'clarity_shelf';
  bakeGraphicsRect(scene, key, SHELF.w / 2 + 6, SHELF.h + 6, (g) => {
    const w = SHELF.w;
    for (const x of [-w * 0.32, w * 0.32]) {
      g.fillStyle(COLOUR.ink).fillTriangle(x - 9, 10, x + 9, 10, x, SHELF.h + 3);
      g.fillStyle(WOOD_DARK).fillTriangle(x - 5, 12, x + 5, 12, x, SHELF.h - 5);
    }
    g.fillStyle(COLOUR.ink).fillRoundedRect(-w / 2 - 3, -3, w + 6, 20, 7);
    g.fillStyle(WOOD).fillRoundedRect(-w / 2, 0, w, 14, 5);
    g.fillStyle(WOOD_LIGHT).fillRoundedRect(-w / 2 + 3, 1.5, w - 6, 5, 2);
  });
  return key;
}

/** The rim of light's radius: solid to six tenths of it, then falling away. */
export const RIM_R = 100;

export function rimKey(scene: Phaser.Scene): string {
  const key = 'clarity_rim';
  bakeGraphics(scene, key, RIM_R, (g) => {
    for (let i = 10; i >= 1; i--)
      g.fillStyle(0xffffff, 0.16).fillCircle(0, 0, RIM_R * (0.6 + (0.4 * i) / 10));
  });
  return key;
}

/** The painted chest `from` turned to gold, once; `from` itself if there is no canvas for it. */
export function goldChestKey(scene: Phaser.Scene, from: string, gold: number): string {
  const key = `${from}_gold`;
  if (scene.textures.exists(key)) return key;
  const src = scene.textures.get(from).getSourceImage() as HTMLImageElement;
  const t = scene.textures.createCanvas(key, src.width, src.height);
  if (!t) return from;
  const c = t.context;
  const hex = `#${gold.toString(16).padStart(6, '0')}`;
  c.drawImage(src, 0, 0);
  // Its own light and dark in gold, a little brighter, and only where it was painted.
  for (const [mode, alpha] of [
    ['color', 0.85],
    ['soft-light', 0.9],
  ] as const) {
    c.globalCompositeOperation = mode;
    c.globalAlpha = alpha;
    c.fillStyle = hex;
    c.fillRect(0, 0, src.width, src.height);
  }
  c.globalCompositeOperation = 'destination-in';
  c.globalAlpha = 1;
  c.drawImage(src, 0, 0);
  t.refresh();
  return key;
}

/** The small gold arrow over the target chest (pointing down), and the dot of a hit counter. */
export const ARROW = { w: 40, h: 44 } as const;
export function arrowKey(scene: Phaser.Scene): string {
  const key = 'clarity_chest_arrow';
  bakeGraphics(scene, key, ARROW.h / 2 + 4, (g) => {
    g.fillStyle(COLOUR.ink).fillTriangle(
      -ARROW.w / 2 - 3,
      -12,
      ARROW.w / 2 + 3,
      -12,
      0,
      ARROW.h / 2 + 4,
    );
    g.fillStyle(COLOUR.ink).fillRoundedRect(-9, -ARROW.h / 2 - 3, 18, 22, 4);
    g.fillStyle(COLOUR.sunnyGold).fillTriangle(
      -ARROW.w / 2 + 3,
      -9,
      ARROW.w / 2 - 3,
      -9,
      0,
      ARROW.h / 2 - 3,
    );
    g.fillStyle(COLOUR.sunnyGold).fillRoundedRect(-6, -ARROW.h / 2, 12, 18, 3);
  });
  return key;
}
export function pipKey(scene: Phaser.Scene): string {
  const key = 'clarity_chest_pip';
  bakeGraphics(scene, key, 12, (g) => {
    g.fillStyle(COLOUR.ink).fillCircle(0, 0, 11);
    g.fillStyle(COLOUR.sunnyGold).fillCircle(0, 0, 8);
    g.fillStyle(0xffffff, 0.6).fillCircle(-2.5, -2.5, 3);
  });
  return key;
}
