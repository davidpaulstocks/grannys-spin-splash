/** The freed wrap-up's baked shapes: the rays behind the creature and the arrow to the next world. */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

export const FREED_RAYS = 'freed-rays';
export const FREED_ARROW = 'freed-arrow';

/** Bakes both (idempotent): called in the warm-up after a world is built, and again by the wrap-up itself. */
export function bakeFreedArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, FREED_RAYS, 220, (g) => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      g.fillStyle(0xffe27a, 0.5).fillTriangle(
        0,
        0,
        Math.cos(a - 0.09) * 215,
        Math.sin(a - 0.09) * 215,
        Math.cos(a + 0.09) * 215,
        Math.sin(a + 0.09) * 215,
      );
    }
  });
  bakeGraphics(scene, FREED_ARROW, 40, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 2, 38);
    g.fillStyle(COLOUR.mintGreen, 1).fillCircle(0, 0, 34);
    g.fillStyle(COLOUR.ink, 1).fillTriangle(-9, -17, -9, 17, 19, 0);
    g.fillStyle(0xffffff, 1).fillTriangle(-11, -14, -11, 14, 15, 0);
  });
}
