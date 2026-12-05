/** Small shapes the things in this folder are built from: an outlined disc, an outlined polygon, a highlight. */

import type Phaser from 'phaser';

import { COLOUR } from '../../../../utils/colour';
import { TOSS_OUTLINE_PX } from '../tossKit';

type Gfx = Phaser.GameObjects.Graphics;

export const INK = COLOUR.ink;
export const OUT = TOSS_OUTLINE_PX;
/** A full turn, and the thin line used for seams, veins and cracks. */
export const TURN = Math.PI * 2;
export const DETAIL_PX = 1.6;

/** A filled circle with an Ink outline. */
export function disc(g: Gfx, x: number, y: number, r: number, colour: number): void {
  g.fillStyle(INK, 1);
  g.fillCircle(x, y, r + OUT);
  g.fillStyle(colour, 1);
  g.fillCircle(x, y, r);
}

/** A filled oval with an Ink outline: `rx` along x. */
export function oval(g: Gfx, x: number, y: number, rx: number, ry: number, colour: number): void {
  g.fillStyle(INK, 1);
  g.fillEllipse(x, y, (rx + OUT) * 2, (ry + OUT) * 2);
  g.fillStyle(colour, 1);
  g.fillEllipse(x, y, rx * 2, ry * 2);
}

/** The points of a flat list of x, y pairs, each multiplied by `r`. */
export function scaled(flat: readonly number[], r: number): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    points.push({ x: (flat[i] as number) * r, y: (flat[i + 1] as number) * r });
  }
  return points;
}

/** A filled polygon with an Ink outline, from x, y pairs in units of `r`. */
export function poly(g: Gfx, r: number, flat: readonly number[], colour: number): void {
  const points = scaled(flat, r);
  g.fillStyle(colour, 1);
  g.fillPoints(points, true);
  g.lineStyle(OUT, INK, 1);
  g.strokePoints(points, true, true);
}

/** An open path stroked twice, Ink under the colour, so a line reads as an outlined bar. */
export function bar(
  g: Gfx,
  r: number,
  flat: readonly number[],
  width: number,
  colour: number,
): void {
  const points = scaled(flat, r);
  g.lineStyle(width + OUT * 2, INK, 1);
  g.strokePoints(points, false, false);
  g.lineStyle(width, colour, 1);
  g.strokePoints(points, false, false);
}

/** The glint at the upper left of anything round. */
export function shine(g: Gfx, r: number): void {
  g.fillStyle(COLOUR.cloud, 0.85);
  g.fillEllipse(-r * 0.32, -r * 0.36, r * 0.5, r * 0.28);
}
