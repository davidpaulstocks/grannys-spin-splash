/**
 * Circles and arcs for shapes that really are redrawn every frame (a ring
 * that fills, a halo that pulses). Phaser traces a Graphics circle or arc as
 * a hundred points, built afresh on every frame it is drawn; twenty rings and
 * twenty halos a frame was most of what the HUD and the light show cost.
 * These trace the same shapes with far fewer points, which at these sizes
 * (a spinner's ring, well under 200 px across) cannot be told apart.
 */

import type Phaser from 'phaser';

/** Straight pieces in a full turn. At a 70 px radius the curve is never more than a third of a pixel away. */
const PIECES_PER_TURN = 36;
const TURN = Math.PI * 2;

/** Strokes the arc from angle `from` to `to` (radians, clockwise) with the line style already set on `g`. */
export function strokeArc(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  radius: number,
  from: number,
  to: number,
): void {
  const pieces = Math.max(1, Math.ceil((Math.abs(to - from) / TURN) * PIECES_PER_TURN));
  g.beginPath();
  g.moveTo(x + Math.cos(from) * radius, y + Math.sin(from) * radius);
  for (let i = 1; i <= pieces; i++) {
    const angle = from + ((to - from) * i) / pieces;
    g.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  }
  g.strokePath();
}

/** Strokes a whole circle with the line style already set on `g`. */
export function strokeRing(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  radius: number,
): void {
  strokeArc(g, x, y, radius, 0, TURN);
}

/** Fills a disc with the fill style already set on `g`, as a fan of triangles. */
export function fillDisc(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  radius: number,
): void {
  let px = x + radius;
  let py = y;
  for (let i = 1; i <= PIECES_PER_TURN; i++) {
    const angle = (i / PIECES_PER_TURN) * TURN;
    const nx = x + Math.cos(angle) * radius;
    const ny = y + Math.sin(angle) * radius;
    g.fillTriangle(x, y, px, py, nx, ny);
    px = nx;
    py = ny;
  }
}
