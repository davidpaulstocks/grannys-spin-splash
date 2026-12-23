/** The big attacks' baked pictures: the lunge's ground shadow and warning arrow, the fast shot's lane and streak. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

export const BIG_ART = {
  shadow: 'big-shadow',
  arrow: 'big-arrow',
  lane: 'big-lane',
  streak: 'big-streak',
} as const;

/** The lane picture's half sizes, px (it is stretched along the shot's path). */
export const LANE_HALF = { w: 32, h: 32 } as const;
export const SHADOW_R = 90;
export const ARROW_R = 64;

export function bakeBigArt(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, BIG_ART.shadow, SHADOW_R, SHADOW_R * 0.4, (g) => {
    for (let i = 5; i >= 1; i--)
      g.fillStyle(COLOUR.ink, 0.2).fillEllipse(
        0,
        0,
        (SHADOW_R * 2 * i) / 5,
        (SHADOW_R * 0.8 * i) / 5,
      );
  });
  bakeGraphics(scene, BIG_ART.arrow, ARROW_R, (g) => {
    const tri = (s: number, c: number, a: number): void => {
      g.fillStyle(c, a).beginPath();
      g.moveTo(-34 * s, -50 * s)
        .lineTo(34 * s, -50 * s)
        .lineTo(34 * s, 0)
        .lineTo(58 * s, 0);
      g.lineTo(0, 58 * s)
        .lineTo(-58 * s, 0)
        .lineTo(-34 * s, 0)
        .closePath()
        .fillPath();
    };
    tri(1.06, COLOUR.ink, 0.95);
    tri(0.92, COLOUR.danger, 1);
    tri(0.5, 0xffd3c0, 0.6);
  });
  bakeGraphicsRect(scene, BIG_ART.lane, LANE_HALF.w, LANE_HALF.h, (g) => {
    g.fillStyle(COLOUR.danger, 0.35).fillRect(
      -LANE_HALF.w,
      -LANE_HALF.h,
      LANE_HALF.w * 2,
      LANE_HALF.h * 2,
    );
    g.fillStyle(COLOUR.danger, 0.7).fillRect(-LANE_HALF.w, -4, LANE_HALF.w * 2, 8);
  });
  bakeGraphicsRect(scene, BIG_ART.streak, 60, 18, (g) => {
    g.fillStyle(COLOUR.danger, 0.5).fillEllipse(0, 0, 120, 36);
    g.fillStyle(0xffb347, 0.9).fillEllipse(14, 0, 80, 22);
    g.fillStyle(0xfff4d6, 1).fillEllipse(28, 0, 40, 12);
  });
}
