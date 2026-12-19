/**
 * The painted splash sticker where a painted water lands (rainbow, gold, bubblegum, galaxy, lava):
 * one picture that opens out and fades, on top of the usual ring and droplets. It is cheap by
 * construction: rate-limited, at most a few alive at once, slower and smaller on phones, and it is
 * simply skipped for the plain paint or until the picture has loaded.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../config';
import { DEFAULT_PAINT } from './paints.data';
import { PAINTED_PAINTS, splashPictureKey } from './paintArt';
import { splashAllowed } from './paintSplashRules';

export const PAINT_SPLASH_LOOK = {
  /** Width of the sticker at its biggest, px. */
  widthPx: 100,
  startShare: 0.4,
  ms: 300,
  minGapMs: LOW_POWER ? 260 : 130,
  maxAlive: LOW_POWER ? 3 : 6,
  depth: 21,
  alpha: 0.95,
} as const;

let lastAt = -Infinity;
let alive = 0;

/** Draws paint `id`'s splash sticker at (x, y); does nothing for the plain paint, when switched off or not loaded. */
export function spawnPaintSplash(scene: Phaser.Scene, x: number, y: number, id: string): void {
  if (!PAINTED_PAINTS || id === DEFAULT_PAINT) return;
  const key = splashPictureKey(id);
  if (!scene.textures.exists(key)) return;
  const now = scene.time.now;
  if (!splashAllowed(now, lastAt, alive, PAINT_SPLASH_LOOK.minGapMs, PAINT_SPLASH_LOOK.maxAlive))
    return;
  lastAt = now;
  alive += 1;
  const image = scene.add
    .image(x, y, key)
    .setDepth(PAINT_SPLASH_LOOK.depth)
    .setAlpha(PAINT_SPLASH_LOOK.alpha)
    .setAngle(Math.random() * 360);
  const full = PAINT_SPLASH_LOOK.widthPx / image.width;
  image.setScale(full * PAINT_SPLASH_LOOK.startShare);
  scene.tweens.add({
    targets: image,
    scale: full,
    alpha: 0,
    duration: PAINT_SPLASH_LOOK.ms,
    ease: 'Quad.Out',
    onComplete: () => {
      alive -= 1;
      image.destroy();
    },
  });
}
