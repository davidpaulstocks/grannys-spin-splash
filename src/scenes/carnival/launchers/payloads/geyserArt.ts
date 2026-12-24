/** The geyser's baked column (shared by its eruption, `GeyserFx.ts`, and the preview's faint column, `PayMarks2.ts`). */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../../utils/bake';

export const GEYSER_COLUMN = 'pay_geyser_column';
/** The baked column's half width and half height, logical px (it is stretched to its height). */
export const COLUMN_HALF_W = 24;
export const COLUMN_HALF_H = 128;
/** Bright streaks up the column, and their gap and length, px. */
const STREAKS = 6;
const STREAK_GAP = 40;
const STREAK_LEN = 26;

/** Bakes the column once: soft edges round a bright core, white so the water's tint colours it. */
export function bakeGeyserColumn(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, GEYSER_COLUMN, COLUMN_HALF_W, COLUMN_HALF_H, (g) => {
    const layers: readonly [number, number, number][] = [
      [COLUMN_HALF_W, 0xdde8f2, 0.38],
      [COLUMN_HALF_W * 0.72, 0xf2f8ff, 0.62],
      [COLUMN_HALF_W * 0.34, 0xffffff, 0.95],
    ];
    for (const [w, colour, alpha] of layers) {
      g.fillStyle(colour, alpha);
      g.fillRoundedRect(-w, -COLUMN_HALF_H, w * 2, COLUMN_HALF_H * 2, Math.min(w, 12));
    }
    // Streaks up the column, so it reads as rushing water, not a bar.
    g.fillStyle(0xffffff, 0.55);
    for (let i = 0; i < STREAKS; i++)
      g.fillRect(
        -COLUMN_HALF_W * 0.55 + (i % 3) * COLUMN_HALF_W * 0.5,
        -COLUMN_HALF_H + i * STREAK_GAP,
        3,
        STREAK_LEN,
      );
  });
}
