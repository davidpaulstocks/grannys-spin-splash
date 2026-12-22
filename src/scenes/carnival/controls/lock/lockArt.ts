/** The lock-on's baked pictures: a corner bracket, a dashed inner ring, a chevron and the little bomb (white, tinted gold in use). */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';

export const LOCK_ART = {
  corner: 'ctl-lock-corner',
  ring: 'ctl-lock-ring',
  chevron: 'ctl-lock-chev',
  bomb: 'ctl-lock-bomb',
} as const;

/** The corner picture reaches this far each way from the texture's centre; its vertex sits `CORNER_PAD` in from the top left. */
export const CORNER_HALF = 22;
export const CORNER_PAD = 4;
/** Where the vertex sits as a share of the texture (the picture's origin). */
export const CORNER_ORIGIN = CORNER_PAD / (CORNER_HALF * 2);
/** The arm length drawn at scale 1, px. */
export const CORNER_ARM = 16;
/** The inner ring's radius at scale 1, px. */
export const RING_R = 30;
/** The bomb icon's radius, px. */
export const BOMB_ICON_R = 9;

const THICK = 5;
const RING_ARCS = 8;

export function bakeLockArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, LOCK_ART.corner, CORNER_HALF, (g) => {
    const v = -CORNER_HALF + CORNER_PAD;
    const draw = (width: number, colour: number): void => {
      g.lineStyle(width, colour, 1).beginPath();
      g.moveTo(v, v + CORNER_ARM)
        .lineTo(v, v)
        .lineTo(v + CORNER_ARM, v);
      g.strokePath();
    };
    draw(THICK + 4, COLOUR.ink);
    draw(THICK, 0xffffff);
  });
  bakeGraphics(scene, LOCK_ART.ring, RING_R + 6, (g) => {
    const step = (Math.PI * 2) / RING_ARCS;
    for (const [w, c] of [
      [5, COLOUR.ink],
      [2.6, 0xffffff],
    ] as const) {
      g.lineStyle(w, c, 1);
      for (let i = 0; i < RING_ARCS; i++) {
        g.beginPath()
          .arc(0, 0, RING_R, i * step, i * step + step * 0.55)
          .strokePath();
      }
    }
  });
  bakeGraphics(scene, LOCK_ART.chevron, 12, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillTriangle(-9, -10, 11, 0, -9, 10);
    g.fillStyle(0xffffff, 1).fillTriangle(-6, -6.5, 6.5, 0, -6, 6.5);
  });
  bakeGraphics(scene, LOCK_ART.bomb, BOMB_ICON_R + 4, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, BOMB_ICON_R + 2.5);
    g.fillStyle(0x7fd0ff, 1).fillCircle(0, 0, BOMB_ICON_R);
    g.fillStyle(0xffffff, 0.9).fillCircle(-3, -3.5, 3);
  });
}
