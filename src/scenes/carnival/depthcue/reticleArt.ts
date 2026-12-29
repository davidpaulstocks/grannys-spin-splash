/**
 * The landing reticle's baked pictures (nothing drawn per frame): a flat ellipse on the lawn with a soft shadow, a dashed outer ring,
 * a crisp ring with four ticks, a crosshair and a splash drop at the centre. Drawn pale so the meter's heat tints it; Ink outlines
 * stay dark. The lock version (a creature is on it) has a thicker ring and a bright bullseye in place of any warm fill.
 */

import type Phaser from 'phaser';

import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { CUE } from './depthcue.data';
import { MARK_HALF } from './markArt';

const W = CUE.bakePx;
const H = W * CUE.flat;
const DASHES = 20;
const DIRS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

type G = Phaser.GameObjects.Graphics;

function ring(g: G, w: number, h: number, stroke: number): void {
  g.lineStyle(stroke + 5, COLOUR.ink, 0.8).strokeEllipse(0, 0, w * 2, h * 2);
  g.lineStyle(stroke, 0xffffff, 1).strokeEllipse(0, 0, w * 2, h * 2);
}

/** Short arcs round an ellipse of half sizes (w, h): a dashed ring. */
function dashed(g: G, w: number, h: number): void {
  const arc = (a: number, b: number, width: number, colour: number, alpha: number): void => {
    g.lineStyle(width, colour, alpha)
      .beginPath()
      .moveTo(Math.cos(a) * w, Math.sin(a) * h);
    for (let k = 1; k <= 3; k++) {
      const t = a + ((b - a) * k) / 3;
      g.lineTo(Math.cos(t) * w, Math.sin(t) * h);
    }
    g.strokePath();
  };
  for (let i = 0; i < DASHES; i++) {
    const a = (i / DASHES) * Math.PI * 2;
    const b = a + (Math.PI * 2 * 0.55) / DASHES;
    arc(a, b, 7, COLOUR.ink, 0.6);
    arc(a, b, 3.5, 0xffffff, 1);
  }
}

/** The splash drop: a round body with a point on top, squashed with the lawn. */
function drop(g: G, size: number): void {
  const draw = (r: number, colour: number): void => {
    g.fillStyle(colour, 1).fillEllipse(0, r * 0.35 * CUE.flat, r * 1.5, r * 1.5 * CUE.flat * 1.6);
    g.fillTriangle(-r * 0.62, 0, r * 0.62, 0, 0, -r * 1.5 * CUE.flat * 1.9);
  };
  draw(size + 4, COLOUR.ink);
  draw(size, 0xffffff);
}

function bake(scene: Phaser.Scene, key: string, locked: boolean): void {
  bakeGraphicsRect(scene, key, MARK_HALF.w, MARK_HALF.h, (g) => {
    g.fillStyle(COLOUR.ink, 0.3).fillEllipse(0, 7, W * 2.06, H * 2.06);
    g.fillStyle(0xffffff, locked ? 0.26 : 0.16).fillEllipse(0, 0, W * 2, H * 2);
    dashed(g, W * 1.14, H * 1.14);
    ring(g, W, H, locked ? 12 : 9);
    // Four ticks across the ring, N E S W.
    for (const [dx, dy] of DIRS) {
      const a = [dx * W - dx * 14, dy * H - dy * 7, dx * W + dx * 14, dy * H + dy * 7] as const;
      g.lineStyle(10, COLOUR.ink, 0.85).lineBetween(...a);
      g.lineStyle(5, 0xffffff, 1).lineBetween(...a);
    }
    // The inner ring with the crosshair gaps, and the drop at the centre.
    ring(g, W * 0.46, H * 0.46, locked ? 8 : 5);
    for (const [dx, dy] of DIRS) {
      const a = [dx * W * 0.46, dy * H * 0.46, dx * W * 0.74, dy * H * 0.74] as const;
      g.lineStyle(4, COLOUR.ink, 0.8).lineBetween(...a);
      g.lineStyle(2, 0xffffff, 1).lineBetween(...a);
    }
    if (locked) ring(g, W * 0.22, H * 0.22, 6);
    drop(g, locked ? 12 : 10);
  });
}

/** Bakes the calm and the locked reticle (asking again is free). */
export function bakeReticle(scene: Phaser.Scene, key: string, lockKey: string): void {
  bake(scene, key, false);
  bake(scene, lockKey, true);
}
