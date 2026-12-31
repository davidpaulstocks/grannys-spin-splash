/** The joined marker's baked pictures (nothing is traced per frame): top ring, lawn ring, column gradient, arc dot, and the two creature rings. All white, tinted by heat at draw time. */

import type Phaser from 'phaser';

import { bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { AIM2 } from './aimread2.data';

/** The creature rings' drawn radius as a share of their baked half size. */
export const RING_SHARE = 0.8;

function bakeTop(scene: Phaser.Scene): void {
  const r = AIM2.topBakePx;
  bakeGraphics(scene, AIM2.keys.top, r + 26, (g) => {
    g.fillStyle(0xffffff, 0.14).fillCircle(0, 0, r);
    g.lineStyle(AIM2.topLinePx + AIM2.topInkPx * 2, COLOUR.ink, 0.8).strokeCircle(0, 0, r);
    g.lineStyle(AIM2.topLinePx, 0xffffff, 1).strokeCircle(0, 0, r);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const x0 = Math.cos(a) * (r - 16);
      const y0 = Math.sin(a) * (r - 16);
      const x1 = Math.cos(a) * (r + 20);
      const y1 = Math.sin(a) * (r + 20);
      g.lineStyle(14, COLOUR.ink, 0.8).lineBetween(x0, y0, x1, y1);
      g.lineStyle(8, 0xffffff, 1).lineBetween(x0, y0, x1, y1);
    }
  });
}

function bakeLawn(scene: Phaser.Scene): void {
  const w = AIM2.lawnBakePx;
  const h = w * AIM2.lawnFlat;
  bakeGraphicsRect(scene, AIM2.keys.lawn, w + 20, h + 20, (g) => {
    g.fillStyle(0xffffff, 0.34).fillEllipse(0, 0, w * 2, h * 2);
    g.lineStyle(AIM2.lawnLinePx + 9, COLOUR.ink, 0.75).strokeEllipse(0, 0, w * 2, h * 2);
    g.lineStyle(AIM2.lawnLinePx, 0xffffff, 1).strokeEllipse(0, 0, w * 2, h * 2);
    g.lineStyle(6, 0xffffff, 0.8).strokeEllipse(0, 0, w * 1.1, h * 1.1);
  });
}

function bakeColumn(scene: Phaser.Scene): void {
  const { w, h } = AIM2.columnBake;
  const step = 4;
  bakeGraphicsRect(scene, AIM2.keys.column, w / 2, h / 2, (g) => {
    for (let y = 0; y < h; y += step) {
      const f = y / h; // 0 top .. 1 foot
      const v = AIM2.columnTop + (AIM2.columnFoot - AIM2.columnTop) * f * f;
      for (let x = 0; x < w; x += step) {
        const e = Math.abs((x + step / 2) / w - 0.5) * 2; // 0 middle .. 1 edge
        const side = 1 - Math.max(0, e - 0.55) / 0.45; // soft edge
        const rim = e > 0.8 && e < 0.96 ? 0.6 : 0; // a brighter edge line
        g.fillStyle(0xffffff, Math.min(1, v * side * side + rim * v)).fillRect(
          x - w / 2,
          y - h / 2,
          step,
          step,
        );
      }
    }
  });
}

function bakeDot(scene: Phaser.Scene): void {
  const r = AIM2.dotBake;
  bakeGraphics(scene, AIM2.keys.dot, r + 3, (g) => {
    g.fillStyle(COLOUR.ink, 0.8).fillCircle(0, 0, r);
    g.fillStyle(0xffffff, 1).fillCircle(0, 0, r * 0.8);
  });
}

/** The thick ring and the faint one round a creature. */
export function bakeRings(scene: Phaser.Scene): void {
  const b = AIM2.strongBake;
  const r = b * RING_SHARE;
  bakeGraphics(scene, AIM2.keys.strong, b, (g) => {
    for (let i = 5; i >= 1; i--) g.lineStyle(i * 5, 0xffffff, 0.09).strokeCircle(0, 0, r);
    g.lineStyle(17, COLOUR.ink, 0.8).strokeCircle(0, 0, r);
    g.lineStyle(10, 0xffffff, 1).strokeCircle(0, 0, r);
  });
  bakeGraphics(scene, AIM2.keys.faint, b, (g) => {
    g.lineStyle(8, COLOUR.ink, 0.6).strokeCircle(0, 0, r);
    g.lineStyle(4, 0xffffff, 1).strokeCircle(0, 0, r);
  });
}

/** Bakes every picture (asking again is free). */
export function bakeAim2(scene: Phaser.Scene): void {
  bakeTop(scene);
  bakeLawn(scene);
  bakeColumn(scene);
  bakeDot(scene);
  bakeRings(scene);
}
