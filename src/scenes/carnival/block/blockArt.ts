/** The blocked throw's pictures, baked once: a star of white and ice-blue sparks, a shield's outline with a crack, a streak of water. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { shieldOutline } from '../skill/shieldArt';
import { BLOCK } from './block.data';

export const BLOCK_ART = {
  spark: 'blk_spark',
  shield: 'blk_shield',
  streak: 'blk_streak',
} as const;

/** The outline's half-height in its picture, px. */
export const OUTLINE_HH = BLOCK.shield.half * 0.9;

const ICE = 0x8fdcff;
const WHITE = 0xffffff;
/** Points of the spark star, long and short by turns. */
const SPIKES = 14;
const STREAK_HW = 26;
const STREAK_HH = 9;

/** Thin separate spikes standing in a ring (nothing in the middle, so what was struck stays visible). */
function spikes(g: Phaser.GameObjects.Graphics, grow: number, colour: number): void {
  const r = BLOCK.spark.half - 6;
  g.fillStyle(colour, 1);
  for (let i = 0; i < SPIKES; i++) {
    const a = (i / SPIKES) * Math.PI * 2;
    const inner = r * 0.42 - grow;
    const tip = r * (i % 2 === 0 ? 1 : 0.7) + grow;
    const w = (i % 2 === 0 ? 0.085 : 0.06) + grow / r / 1.6;
    const at = (rad: number, turn: number): [number, number] => [
      Math.cos(a + turn) * rad,
      Math.sin(a + turn) * rad,
    ];
    g.fillTriangle(...at(inner, w), ...at(inner, -w), ...at(tip, 0));
  }
}

/** Bakes what is missing; safe to call every time. */
export function bakeBlockArt(scene: Phaser.Scene): void {
  if (scene.textures.exists(BLOCK_ART.streak)) return;
  bakeGraphics(scene, BLOCK_ART.spark, BLOCK.spark.half, (g) => {
    spikes(g, 3.5, COLOUR.ink);
    spikes(g, 1.5, ICE);
    spikes(g, -1, WHITE);
  });
  const h = BLOCK.shield.half;
  bakeGraphics(scene, BLOCK_ART.shield, h, (g) => {
    const pts = shieldOutline(h * 0.78, OUTLINE_HH);
    g.lineStyle(13, COLOUR.ink, 0.85).strokePoints(pts, true, true);
    g.lineStyle(9, ICE, 1).strokePoints(pts, true, true);
    g.lineStyle(4, WHITE, 1).strokePoints(pts, true, true);
  });
  bakeGraphicsRect(scene, BLOCK_ART.streak, STREAK_HW + 2, STREAK_HH + 2, (g) => {
    // A round head and a thin tail behind it, pointing right.
    const drop = (k: number, c: number): void => {
      const r = STREAK_HH * k;
      const x = STREAK_HW - STREAK_HH;
      g.fillStyle(c, 1)
        .fillCircle(x, 0, r)
        .fillTriangle(x, -r, x, r, x - (STREAK_HW * 2 - STREAK_HH) * k, 0);
    };
    drop(1, COLOUR.ink);
    drop(0.74, ICE);
    drop(0.4, WHITE);
  });
}
