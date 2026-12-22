/** The wave beats' baked shapes: the clear stamp and the star in it (made once, drawn as pictures). */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';

export const WAVE_ART = { stamp: 'carn_wave_stamp', star: 'carn_wave_star' } as const;

const STAMP_R = 64;
const STAR_R = 26;
const STAR_POINTS = 5;
const STAR_INNER = 0.48;

/** The five-point star's corners around (0, 0), tip up. */
export function starPoints(radius: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < STAR_POINTS * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / STAR_POINTS;
    const r = i % 2 === 0 ? radius : radius * STAR_INNER;
    out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
  }
  return out;
}

/** Bakes the stamp and the star (idempotent). */
export function bakeWaveArt(scene: Phaser.Scene): void {
  bakeGraphics(scene, WAVE_ART.stamp, STAMP_R + 6, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, STAMP_R + 3);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, STAMP_R - 2);
    g.lineStyle(5, shade(COLOUR.sunnyGold, 0.7), 1).strokeCircle(0, 0, STAMP_R - 12);
    g.fillStyle(shade(COLOUR.sunnyGold, 1.25), 0.55).fillCircle(-14, -16, STAMP_R * 0.5);
  });
  bakeGraphics(scene, WAVE_ART.star, STAR_R + 5, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillPoints(starPoints(STAR_R + 3), true);
    g.fillStyle(0xffffff, 1).fillPoints(starPoints(STAR_R - 1), true);
  });
}
