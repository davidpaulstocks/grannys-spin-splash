/**
 * The pieces the sticker pictures share (`stickerIcons.ts`, `stickerIcons2.ts`): a star outline that
 * grows evenly, ellipses, a chunky gold chain link, a gold coin and a glossy shape (navy outline over
 * an airbrushed gradient).
 */

import type Phaser from 'phaser';

import { COLOUR, shade } from '../../../../utils/colour';
import { starPoints, type Outline, type Pt } from '../../../../ui/sticker/stickerShapes';
import { glossFill, STICKER_CREAM } from '../../../../ui/sticker/stickerStyle';

type G = Phaser.GameObjects.Graphics;

/** A star outline that grows evenly. */
export const starOutline =
  (r: number, inner: number, n: number, cx = 0, cy = 0): Outline =>
  (grow) =>
    starPoints(r + grow * 1.6, (r * inner + grow) / (r + grow * 1.6), n, cx, cy);

/** An ellipse turned by `rot`, as points. */
export function ellipsePts(cx: number, cy: number, rx: number, ry: number, rot: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const px = Math.cos(a) * rx;
    const py = Math.sin(a) * ry;
    pts.push({
      x: cx + px * Math.cos(rot) - py * Math.sin(rot),
      y: cy + px * Math.sin(rot) + py * Math.cos(rot),
    });
  }
  return pts;
}

/** A chunky glossy gold chain link, its long axis at `rot`. */
export function chunkyLink(g: G, x: number, y: number, rot: number, rx = 11, ry = 18): void {
  const ring = ellipsePts(x, y, rx, ry, rot);
  g.lineStyle(16, COLOUR.ink, 1).strokePoints(ring, true);
  g.lineStyle(10, shade(COLOUR.sunnyGold, 0.78), 1).strokePoints(ring, true);
  g.lineStyle(6, COLOUR.sunnyGold, 1).strokePoints(ring, true);
  g.lineStyle(2.5, STICKER_CREAM, 0.95).strokePoints(ring.slice(16, 23), false);
}

/** A glossy gold coin. */
export function coin(g: G, x: number, y: number, r: number): void {
  g.fillStyle(COLOUR.ink, 1).fillCircle(x, y, r + 3.5);
  g.fillStyle(shade(COLOUR.sunnyGold, 0.72), 1).fillCircle(x, y, r);
  g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(x - r * 0.12, y - r * 0.12, r * 0.84);
  g.lineStyle(2, shade(COLOUR.sunnyGold, 0.72), 1).strokeCircle(x - r * 0.1, y - r * 0.1, r * 0.5);
  g.fillStyle(STICKER_CREAM, 0.95).fillEllipse(x - r * 0.38, y - r * 0.42, r * 0.5, r * 0.26);
}

/** A glossy shape: navy outline, gradient body, highlight. */
export function glossy(g: G, o: Outline, from: number, to: number, size: number): void {
  g.fillStyle(COLOUR.ink, 1).fillPoints(o(4), true);
  glossFill(g, o, from, to, size);
}
