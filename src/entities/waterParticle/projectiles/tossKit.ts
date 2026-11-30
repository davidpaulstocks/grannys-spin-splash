/**
 * Parts for projectiles that are separate things in flight (an egg, a feather, a macaron) and not a
 * ribbon of water: which way a shot is travelling, which shots become a thing, and a few outlined
 * shapes drawn turned to an angle. The newer guns are built from these parts and their own colours.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import type { JetPoint } from './projectile.types';

type Gfx = Phaser.GameObjects.Graphics;

/** The dark outline round every thrown thing, px. */
export const TOSS_OUTLINE_PX = 2.5;

/** Direction of travel at point `i` (streams run nozzle first, then newest to oldest shot), radians. */
export function heading(stream: readonly JetPoint[], i: number): number {
  const p = stream[i] as JetPoint;
  const ahead = stream[i + 1];
  if (ahead) return Math.atan2(ahead.y - p.y, ahead.x - p.x);
  const behind = stream[i - 1];
  if (behind) return Math.atan2(p.y - behind.y, p.x - behind.x);
  return -Math.PI / 2;
}

/** True for the shots that are drawn as a thing: every `every`-th by launch number, never the nozzle point. */
export function isThing(point: JetPoint, every: number): boolean {
  return point.seq !== undefined && point.seq % every === 0;
}

/** Runs `draw` with the canvas moved to (x, y) and turned by `angle`, so shapes are drawn about (0, 0). */
export function turned(gfx: Gfx, x: number, y: number, angle: number, draw: () => void): void {
  gfx.save();
  gfx.translateCanvas(x, y);
  gfx.rotateCanvas(angle);
  draw();
  gfx.restore();
}

/** An oval about (0, 0) with an Ink outline: `rx` along the turned x axis. Call inside `turned`. */
export function outlinedOval(gfx: Gfx, rx: number, ry: number, colour: number): void {
  gfx.fillStyle(COLOUR.ink, 1);
  gfx.fillEllipse(0, 0, (rx + TOSS_OUTLINE_PX) * 2, (ry + TOSS_OUTLINE_PX) * 2);
  gfx.fillStyle(colour, 1);
  gfx.fillEllipse(0, 0, rx * 2, ry * 2);
}

/** A kite about (0, 0): nose at +`front`, tail at -`back`, `half` wide each side at the shoulder. Call inside `turned`. */
export function fillKite(
  gfx: Gfx,
  front: number,
  back: number,
  half: number,
  colour: number,
  alpha = 1,
): void {
  gfx.fillStyle(colour, alpha);
  gfx.fillPoints(
    [
      { x: front, y: 0 },
      { x: front * 0.15, y: -half },
      { x: -back, y: 0 },
      { x: front * 0.15, y: half },
    ],
    true,
  );
}
