/** The level meter's pictures, each drawn once into a texture (`utils/bake.ts`): nothing on screen is a live Graphics. The powers' icons are in `levelIconArt.ts`. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';

const RIM = 3;

/** The meter's back: a dark pill with an Ink outline and a thin Cloud rim, `w` by `h`. */
export function backKey(scene: Phaser.Scene, w: number, h: number): string {
  const key = `lvl_back2_${Math.round(w)}_${Math.round(h)}`;
  bakeGraphicsRect(scene, key, w / 2 + RIM, h / 2 + RIM, (g) => {
    g.fillStyle(COLOUR.ink, 0.95);
    g.fillRoundedRect(-w / 2 - RIM, -h / 2 - RIM, w + RIM * 2, h + RIM * 2, h / 2 + RIM);
    g.fillStyle(shade(COLOUR.ink, 1.35), 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(2, COLOUR.cloud, 0.35);
    g.strokeRoundedRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, h / 2 - 1);
  });
  return key;
}

/** An unlit step: a hollow slot, `w` by `h`. */
export function segEmptyKey(scene: Phaser.Scene, w: number, h: number): string {
  const key = `lvl_sege_${Math.round(w)}_${Math.round(h)}`;
  const r = Math.min(8, h / 2);
  bakeGraphicsRect(scene, key, w / 2 + 1, h / 2 + 1, (g) => {
    g.fillStyle(shade(COLOUR.ink, 0.7), 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(2, COLOUR.softSlate, 0.9);
    g.strokeRoundedRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, r);
  });
  return key;
}

/**
 * A lit step, `w` by `h` (cropped while it fills): chunky Water Blue with a deeper bottom and a bright
 * top shine (blue, so it never reads as the launcher's gold bar beside it); `ready` gives the gold one
 * a waiting level-up shows.
 */
export function segFillKey(scene: Phaser.Scene, w: number, h: number, ready = false): string {
  const key = `lvl_segf_${ready ? 'g' : 'b'}_${Math.round(w)}_${Math.round(h)}`;
  const r = Math.min(8, h / 2);
  bakeGraphicsRect(scene, key, w / 2 + 1, h / 2 + 1, (g) => {
    g.fillStyle(ready ? COLOUR.heatOrange : shade(COLOUR.waterBlue, 0.7), 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.fillStyle(ready ? COLOUR.sunnyGold : COLOUR.waterBlue, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h * 0.78, r);
    g.fillStyle(COLOUR.cloud, 0.75);
    g.fillRoundedRect(-w / 2 + 4, -h / 2 + 3, w - 8, Math.max(2, h * 0.2), Math.min(3, h * 0.1));
  });
  return key;
}

/** The glow round the meter while a level-up waits: a soft gold pill. */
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

/** The level badge: a pink disc in a gold ring with an Ink outline and a shine, radius `r`. */
export function badgeKey(scene: Phaser.Scene, r: number): string {
  const key = `lvl_badge2_${Math.round(r)}`;
  bakeGraphics(scene, key, r + 1, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, r);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillCircle(0, 0, r - 2.5);
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, r - 6.5);
    g.fillStyle(COLOUR.grannyPink, 1);
    g.fillCircle(0, 0, r - 8);
    g.fillStyle(COLOUR.cloud, 0.28);
    g.fillEllipse(0, -(r - 8) * 0.45, (r - 8) * 1.3, (r - 8) * 0.7);
  });
  return key;
}

/** A spark thrown by a lit step or the meter at a level-up. */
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
