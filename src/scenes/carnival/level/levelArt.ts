/** The level bar's pictures, each drawn once into a texture (`utils/bake.ts`): nothing on screen is a live Graphics. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { LevelGift } from './level.data';

const RIM = 3;

/** The bar's back: a dark pill with a Cloud rim, `w` by `h`. */
export function backKey(scene: Phaser.Scene, w: number, h: number): string {
  const key = `lvl_back_${Math.round(w)}_${Math.round(h)}`;
  bakeGraphicsRect(scene, key, w / 2 + RIM, h / 2 + RIM, (g) => {
    g.fillStyle(COLOUR.ink, 0.62);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(RIM, COLOUR.cloud, 0.95);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  });
  return key;
}

/** The fill: a gold pill `w` by `h` with a lighter top (cropped to the share filled). */
export function fillKey(scene: Phaser.Scene, w: number, h: number): string {
  const key = `lvl_fill_${Math.round(w)}_${Math.round(h)}`;
  bakeGraphicsRect(scene, key, w / 2, h / 2, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.fillStyle(COLOUR.cloud, 0.35);
    g.fillRoundedRect(-w / 2 + h / 4, -h / 2 + 3, w - h / 2, h / 4, h / 8);
  });
  return key;
}

/** The glow round the bar while a level-up waits: a soft gold pill. */
export function glowKey(scene: Phaser.Scene, w: number, h: number): string {
  const key = `lvl_glow_${Math.round(w)}_${Math.round(h)}`;
  const pad = 12;
  bakeGraphicsRect(scene, key, w / 2 + pad, h / 2 + pad, (g) => {
    for (let i = pad; i > 0; i -= 3) {
      g.fillStyle(COLOUR.sunnyGold, 0.08);
      g.fillRoundedRect(-w / 2 - i, -h / 2 - i, w + i * 2, h + i * 2, h / 2 + i);
    }
  });
  return key;
}

/** The level badge: a pink disc with a Cloud rim, radius `r`. */
export function badgeKey(scene: Phaser.Scene, r: number): string {
  const key = `lvl_badge_${Math.round(r)}`;
  bakeGraphics(scene, key, r + RIM, (g) => {
    g.fillStyle(COLOUR.grannyPink, 1);
    g.fillCircle(0, 0, r);
    g.lineStyle(RIM, COLOUR.cloud, 1);
    g.strokeCircle(0, 0, r);
  });
  return key;
}

/** A spark thrown at a level-up. */
export function sparkKey(scene: Phaser.Scene): string {
  const key = 'lvl_spark';
  bakeGraphics(scene, key, 8, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(0, 0, 6);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(-1.5, -1.5, 2.5);
  });
  return key;
}

/** What the next level gives, drawn in Cloud on a Water Blue disc of radius `r`. */
export function giftKey(scene: Phaser.Scene, gift: LevelGift, r: number): string {
  const key = `lvl_gift_${gift}_${Math.round(r)}`;
  bakeGraphics(scene, key, r + RIM, (g) => {
    g.fillStyle(COLOUR.waterBlue, 1);
    g.fillCircle(0, 0, r);
    g.lineStyle(RIM, COLOUR.cloud, 1);
    g.strokeCircle(0, 0, r);
    drawGift(g, gift, r * 0.55);
  });
  return key;
}

function drawGift(g: Phaser.GameObjects.Graphics, gift: LevelGift, s: number): void {
  g.fillStyle(COLOUR.cloud, 1);
  g.lineStyle(3, COLOUR.cloud, 1);
  if (gift === 'size') {
    // A big drop.
    g.fillCircle(0, s * 0.25, s * 0.68);
    g.fillTriangle(-s * 0.6, s * 0.05, s * 0.6, s * 0.05, 0, -s);
  } else if (gift === 'reload') {
    // Two arrows: faster.
    for (const off of [-s * 0.5, s * 0.25])
      g.fillTriangle(off, -s * 0.7, off, s * 0.7, off + s * 0.75, 0);
  } else if (gift === 'pierce') {
    // An arrow through a ring.
    g.strokeCircle(s * 0.1, 0, s * 0.5);
    g.lineBetween(-s, 0, s * 0.6, 0);
    g.fillTriangle(s * 0.5, -s * 0.4, s * 0.5, s * 0.4, s, 0);
  } else if (gift === 'ricochet') {
    // A bounce.
    g.beginPath();
    g.moveTo(-s, -s * 0.5);
    g.lineTo(-s * 0.2, s * 0.6);
    g.lineTo(s * 0.5, -s * 0.4);
    g.strokePath();
    g.fillTriangle(s * 0.25, -s * 0.75, s, -s * 0.85, s * 0.75, -s * 0.1);
  } else {
    // Reach: rings.
    g.fillCircle(0, 0, s * 0.25);
    g.strokeCircle(0, 0, s * 0.6);
    g.strokeCircle(0, 0, s * 0.95);
  }
}
