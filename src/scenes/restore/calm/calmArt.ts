/** The baked pictures calm/ shows: a shine ring, a sparkle, a pop ring, a soft glow and a flash square. Made once per texture. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import {
  CALM_KEYS,
  FLASH_HALF_PX,
  GLOW_HALF_PX,
  POP_RING_HALF_PX,
  SHINE_HALF_PX,
  SPARKLE_HALF_PX,
} from './calm.data';

const WHITE = 0xffffff;
const FEATHER_STEPS = 6;

/** Bakes every texture not already live. */
export function bakeCalmArt(scene: Phaser.Scene): void {
  // A thin bright rim with a soft inner fall-off: the wet edge of paint.
  bakeGraphics(scene, CALM_KEYS.shine, SHINE_HALF_PX, (g) => {
    for (let i = 0; i < FEATHER_STEPS; i++) {
      const t = i / (FEATHER_STEPS - 1);
      g.lineStyle(5 - t * 3.6, WHITE, 0.16 + t * 0.2);
      g.strokeCircle(0, 0, SHINE_HALF_PX * (0.9 - t * 0.04));
    }
  });
  bakeGraphics(scene, CALM_KEYS.sparkle, SPARKLE_HALF_PX, (g) => {
    const s = SPARKLE_HALF_PX;
    g.fillStyle(WHITE, 1);
    g.fillTriangle(-s, 0, 0, -s * 0.25, 0, s * 0.25);
    g.fillTriangle(s, 0, 0, -s * 0.25, 0, s * 0.25);
    g.fillTriangle(0, -s, -s * 0.25, 0, s * 0.25, 0);
    g.fillTriangle(0, s, -s * 0.25, 0, s * 0.25, 0);
  });
  bakeGraphics(scene, CALM_KEYS.popRing, POP_RING_HALF_PX, (g) => {
    g.lineStyle(7, WHITE, 0.5);
    g.strokeCircle(0, 0, POP_RING_HALF_PX - 5);
    g.lineStyle(3, WHITE, 1);
    g.strokeCircle(0, 0, POP_RING_HALF_PX - 5);
  });
  bakeGraphics(scene, CALM_KEYS.glow, GLOW_HALF_PX, (g) => {
    g.fillStyle(WHITE, 1 / FEATHER_STEPS + 0.03);
    for (let i = FEATHER_STEPS; i >= 1; i--) g.fillCircle(0, 0, (GLOW_HALF_PX * i) / FEATHER_STEPS);
  });
  bakeGraphics(scene, CALM_KEYS.flash, FLASH_HALF_PX, (g) => {
    g.fillStyle(WHITE, 1);
    g.fillRect(-FLASH_HALF_PX, -FLASH_HALF_PX, FLASH_HALF_PX * 2, FLASH_HALF_PX * 2);
  });
}
