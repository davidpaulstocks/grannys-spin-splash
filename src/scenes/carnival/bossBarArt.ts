/** The boss bar's frame, baked once a size: a cloud rim with an ink line and round ends, as the hearts and the gold bar beside it have (it was two plain rectangles). */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { BOSS_BAR_H, BOSS_BAR_RIM_PX } from './bossBarRules';

const INK_PX = 3;
const RIM_ROUND = 16;
const WELL_ROUND = 9;

/** The frame for a bar `width` px wide; drawn at `BAKED_SCALE`. */
export function bakeBossFrame(scene: Phaser.Scene, width: number): string {
  const w = Math.round(width) + 4;
  const key = `carn_boss_frame_${w}`;
  const half = {
    x: w / 2 + BOSS_BAR_RIM_PX + INK_PX,
    y: BOSS_BAR_H / 2 + BOSS_BAR_RIM_PX + INK_PX,
  };
  bakeGraphicsRect(scene, key, half.x + 1, half.y + 1, (g) => {
    const box = (pad: number, colour: number, round: number): void => {
      const x = w / 2 + pad;
      const y = BOSS_BAR_H / 2 + pad;
      g.fillStyle(colour, 1).fillRoundedRect(-x, -y, x * 2, y * 2, round);
    };
    box(BOSS_BAR_RIM_PX + INK_PX, COLOUR.ink, RIM_ROUND + INK_PX);
    box(BOSS_BAR_RIM_PX, COLOUR.cloud, RIM_ROUND);
    box(0, COLOUR.ink, WELL_ROUND);
  });
  return key;
}
