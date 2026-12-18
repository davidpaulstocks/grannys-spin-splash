/** The small baked pieces mouse-mode buying shares: a pixel for bars, a coin, rounded plates, discs, a glow. Nothing on screen is a live Graphics. */

import type Phaser from 'phaser';

import { bakeCoinOr } from '../../../ui/coinArt';
import { drawCoinIcon } from '../../../ui/icons';
import { addBaked, bakeGraphics, bakeGraphicsRect, textureIsLive } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { SLOT_OUTLINE, SLOT_RADIUS, TAG_COIN_RADIUS } from './wallBuy.data';

const PIXEL_KEY = 'wallbuy-pixel';
const COIN_KEY = 'wallbuy-coin';
const PIXEL_HALF = 2;
const LIP_SHADE = 0.72;
const GLOW_RINGS = 8;
const PAD = 3;

/** A white pixel to tint and stretch into bars. */
export function pixel(scene: Phaser.Scene): Phaser.GameObjects.Image {
  if (!textureIsLive(scene, PIXEL_KEY)) {
    bakeGraphics(scene, PIXEL_KEY, PIXEL_HALF, (g) => {
      g.fillStyle(0xffffff, 1).fillRect(-PIXEL_HALF, -PIXEL_HALF, PIXEL_HALF * 2, PIXEL_HALF * 2);
    });
  }
  return addBaked(scene, PIXEL_KEY);
}

/** A gold coin of the tag's size. */
export function coin(scene: Phaser.Scene): Phaser.GameObjects.Image {
  bakeCoinOr(scene, COIN_KEY, 'coin_mini', TAG_COIN_RADIUS + 2, (g) => {
    drawCoinIcon(g, TAG_COIN_RADIUS, COLOUR.sunnyGold, shade(COLOUR.sunnyGold, LIP_SHADE));
  });
  return addBaked(scene, COIN_KEY);
}

/** A rounded plate (face, ink outline) of the given size. */
export function plate(
  scene: Phaser.Scene,
  width: number,
  height: number,
  face: number,
): Phaser.GameObjects.Image {
  const w = Math.round(width);
  const h = Math.round(height);
  const key = `wallbuy-plate|${w}x${h}|${face}`;
  bakeGraphicsRect(scene, key, w / 2 + PAD, h / 2 + PAD, (g) => {
    g.fillStyle(face, 1).fillRoundedRect(-w / 2, -h / 2, w, h, Math.min(SLOT_RADIUS, h / 2));
    g.lineStyle(SLOT_OUTLINE, COLOUR.ink, 1).strokeRoundedRect(
      -w / 2,
      -h / 2,
      w,
      h,
      Math.min(SLOT_RADIUS, h / 2),
    );
  });
  return addBaked(scene, key);
}

/** A disc (face, ink outline) of the given radius. */
export function disc(scene: Phaser.Scene, radius: number, face: number): Phaser.GameObjects.Image {
  const r = Math.round(radius);
  const key = `wallbuy-disc|${r}|${face}`;
  bakeGraphics(scene, key, r + PAD, (g) => {
    g.fillStyle(shade(face, LIP_SHADE), 1).fillCircle(0, SLOT_OUTLINE, r);
    g.fillStyle(face, 1).fillCircle(0, 0, r);
    g.lineStyle(SLOT_OUTLINE, COLOUR.ink, 1).strokeCircle(0, 0, r);
  });
  return addBaked(scene, key);
}

/** A soft gold glow: stacked translucent rings of the given radius. */
export function glow(scene: Phaser.Scene, radius: number): Phaser.GameObjects.Image {
  const r = Math.round(radius);
  const key = `wallbuy-glow|${r}`;
  bakeGraphics(scene, key, r + PAD, (g) => {
    for (let i = GLOW_RINGS; i >= 1; i--) {
      g.fillStyle(COLOUR.sunnyGold, 0.5 / GLOW_RINGS + 0.04).fillCircle(0, 0, (r * i) / GLOW_RINGS);
    }
  });
  return addBaked(scene, key);
}
