/** The classic gauge's pictures, each baked once: the dark track of slots, the coloured fill of the same slots (cropped to the lit share), the bolt on its disc, the glow and the spark. */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { GAUGE } from './gauge.data';
import { SEG_W, segmentColour } from './gaugeRules';

const L = GAUGE.lengthPx;
const T = GAUGE.thicknessPx;
const W = GAUGE.wallPx;
const SEG_H = T - W * 2;

/** The left edge of slot `i` inside the picture centred on the bar. */
const slotX = (i: number): number => -L / 2 + W + i * (SEG_W + GAUGE.gapPx);

export function bakeGauge(scene: Phaser.Scene): void {
  const k = GAUGE.keys;
  bakeGraphicsRect(scene, k.track, L / 2 + 8, T / 2 + 10, (g) => {
    g.fillStyle(COLOUR.ink, 0.35).fillRoundedRect(-L / 2 + 3, -T / 2 + 7, L, T, GAUGE.cornerPx);
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-L / 2, -T / 2, L, T, GAUGE.cornerPx);
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(
      -L / 2 + 3,
      -T / 2 + 3,
      L - 6,
      T - 6,
      GAUGE.cornerPx - 3,
    );
    g.fillStyle(0x2b2e4d, 1).fillRoundedRect(
      -L / 2 + W - 1,
      -T / 2 + W - 1,
      L - W * 2 + 2,
      T - W * 2 + 2,
      GAUGE.cornerPx - W + 2,
    );
    for (let i = 0; i < GAUGE.segments; i++) {
      g.fillStyle(0x454973, 1).fillRoundedRect(slotX(i), -SEG_H / 2, SEG_W, SEG_H, 5);
    }
  });
  bakeGraphicsRect(scene, k.fill, L / 2 + 2, T / 2, (g) => {
    for (let i = 0; i < GAUGE.segments; i++) {
      const c = segmentColour(i);
      g.fillStyle(c, 1).fillRoundedRect(slotX(i), -SEG_H / 2, SEG_W, SEG_H, 5);
      g.fillStyle(0xffffff, 0.4).fillRoundedRect(slotX(i) + 3, -SEG_H / 2 + 3, SEG_W - 6, 6, 3);
    }
  });
  const R = GAUGE.boltPx;
  bakeGraphicsRect(scene, k.bolt, R + 12, R + 12, (g) => {
    g.fillStyle(COLOUR.ink, 0.35).fillCircle(0, 4, R + 6);
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, R + 6);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, R + 2);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, R - 3);
    g.fillStyle(0x000000, 0.18).fillCircle(0, 0, R - 3);
    g.fillStyle(0xffffff, 1).fillCircle(0, -3, R - 8);
  });
  const s = R / 30;
  const pts = [
    [6, -25],
    [-15, 3],
    [-2, 3],
    [-9, 25],
    [16, -6],
    [2, -6],
    [13, -25],
  ].map(([x, y]) => ({ x: (x as number) * s, y: (y as number) * s }));
  bakeGraphicsRect(scene, k.zap, R, R, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillPoints(pts, true);
    g.lineStyle(7 * s, COLOUR.ink, 1).strokePoints(pts, true);
    g.fillStyle(0xffffff, 1).fillPoints(
      pts.map((p) => ({ x: p.x * 0.78, y: p.y * 0.78 })),
      true,
    );
  });
  bakeGraphicsRect(scene, k.glow, L / 2 + 40, T / 2 + 40, (g) => {
    for (let i = 8; i >= 1; i--) {
      const e = (40 * i) / 8;
      g.fillStyle(0xffffff, 0.08).fillRoundedRect(
        -L / 2 - e,
        -T / 2 - e,
        L + e * 2,
        T + e * 2,
        GAUGE.cornerPx + e,
      );
    }
  });
  bakeGraphicsRect(scene, k.spark, GAUGE.sparkPx + 3, GAUGE.sparkPx + 3, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, GAUGE.sparkPx + 2);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, GAUGE.sparkPx - 1);
  });
}
