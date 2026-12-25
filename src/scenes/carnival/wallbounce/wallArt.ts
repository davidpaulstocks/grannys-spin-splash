/** The wall bounce's three baked pictures: the spark at the wall, a trail dot, and the bank-shot stamp (a gold zigzag off a bar, no words). */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';

export const WALL_ART = {
  spark: 'wb_spark',
  dot: 'wb_dot',
  stamp: 'wb_stamp',
} as const;

const SPARK_HALF = 30;
const DOT_HALF = 11;
const STAMP_HALF = 30;

/** Bakes the three (once a texture exists it is kept). */
export function bakeWallArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, WALL_ART.spark, SPARK_HALF, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 0.5);
    g.fillCircle(0, 0, 14);
    g.lineStyle(4, COLOUR.cloud, 1);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.lineBetween(Math.cos(a) * 9, Math.sin(a) * 9, Math.cos(a) * 26, Math.sin(a) * 26);
    }
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(0, 0, 7);
  });
  bakeGraphics(scene, WALL_ART.dot, DOT_HALF, (g) => {
    g.fillStyle(COLOUR.ink, 0.7);
    g.fillCircle(0, 0, 9);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(0, 0, 6);
  });
  bakeGraphics(scene, WALL_ART.stamp, STAMP_HALF, (g) => {
    // A bounce, read like a ball's: a dotted way in from the top left, a star where it meets the bar, an arrow away to the top right.
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(-26, 14, 52, 10, 5);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillRoundedRect(-24, 16, 48, 6, 3);
    for (const [x, y] of [
      [-20, -18],
      [-14, -8],
      [-8, 2],
    ] as const) {
      g.fillStyle(COLOUR.ink, 1);
      g.fillCircle(x, y, 4.5);
      g.fillStyle(COLOUR.sunnyGold, 1);
      g.fillCircle(x, y, 3);
    }
    g.lineStyle(9, COLOUR.ink, 1);
    g.lineBetween(-2, 10, 14, -12);
    g.lineStyle(5, COLOUR.sunnyGold, 1);
    g.lineBetween(-2, 10, 14, -12);
    g.fillStyle(COLOUR.ink, 1);
    g.fillTriangle(22, -24, 4, -16, 20, -4);
    g.fillStyle(COLOUR.sunnyGold, 1);
    g.fillTriangle(19, -20, 8, -15, 18, -8);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(-2, 10, 4);
  });
}
