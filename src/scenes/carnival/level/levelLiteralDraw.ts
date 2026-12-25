/**
 * The little things the literal power pictures are made of (`levelLiteralArt.ts`): a water bomb, a
 * creature, a catapult, a gold plus, a gold bolt, a burst, a dotted trail. Each takes a Graphics being
 * baked, a centre and a size; nothing here is drawn in play.
 */

import type Phaser from 'phaser';

import { drawBoltIcon, drawStarIcon } from '../../../ui/icons';
import { COLOUR, shade } from '../../../utils/colour';

type G = Phaser.GameObjects.Graphics;

/** Draws `fn` with the canvas moved to (x, y). */
export function at(g: G, x: number, y: number, fn: () => void): void {
  g.translateCanvas(x, y);
  fn();
  g.translateCanvas(-x, -y);
}

/** A water bomb of radius `r` at (x, y): Ink rim, Water Blue body with a deeper belly, a knot, a shine. */
export function bomb(g: G, x: number, y: number, r: number, alpha = 1): void {
  const ink = Math.max(1.6, r * 0.16);
  g.fillStyle(COLOUR.ink, alpha);
  g.fillCircle(x, y, r + ink);
  g.fillTriangle(x - r * 0.42, y + r * 1.32, x + r * 0.42, y + r * 1.32, x, y + r * 0.7);
  g.fillStyle(shade(COLOUR.waterBlue, 0.72), alpha);
  g.fillCircle(x, y, r);
  g.fillTriangle(x - r * 0.26, y + r * 1.18, x + r * 0.26, y + r * 1.18, x, y + r * 0.8);
  g.fillStyle(COLOUR.waterBlue, alpha);
  g.fillCircle(x - r * 0.12, y - r * 0.12, r * 0.84);
  g.fillStyle(COLOUR.cloud, 0.85 * alpha);
  g.fillEllipse(x - r * 0.36, y - r * 0.4, r * 0.5, r * 0.32);
}

/** A round pink creature of radius `r` at (x, y) with two eyes (`pop`: a splashed one, eyes shut). */
export function creature(g: G, x: number, y: number, r: number, pop = false): void {
  const ink = Math.max(1.6, r * 0.14);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(x, y, r + ink);
  g.fillStyle(COLOUR.grannyPink, 1);
  g.fillCircle(x, y, r);
  g.fillStyle(COLOUR.cloud, 0.35);
  g.fillEllipse(x - r * 0.3, y - r * 0.42, r * 0.6, r * 0.34);
  const ex = r * 0.34;
  const ey = y - r * 0.05;
  if (pop) {
    g.lineStyle(Math.max(1.6, r * 0.14), COLOUR.ink, 1);
    for (const s of [-1, 1]) {
      g.lineBetween(x + s * ex - r * 0.16, ey - r * 0.12, x + s * ex + r * 0.16, ey + r * 0.12);
      g.lineBetween(x + s * ex - r * 0.16, ey + r * 0.12, x + s * ex + r * 0.16, ey - r * 0.12);
    }
    return;
  }
  for (const s of [-1, 1]) {
    g.fillStyle(COLOUR.cloud, 1);
    g.fillCircle(x + s * ex, ey, r * 0.26);
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(x + s * ex + r * 0.06, ey + r * 0.04, r * 0.13);
  }
}

/** A gold plus `s` across at (x, y), Ink outlined. */
export function plus(g: G, x: number, y: number, s: number): void {
  const w = s * 0.34;
  const o = Math.max(1.6, s * 0.1);
  g.fillStyle(COLOUR.ink, 1);
  g.fillRoundedRect(x - s / 2 - o, y - w / 2 - o, s + o * 2, w + o * 2, (w + o * 2) / 2);
  g.fillRoundedRect(x - w / 2 - o, y - s / 2 - o, w + o * 2, s + o * 2, (w + o * 2) / 2);
  g.fillStyle(COLOUR.sunnyGold, 1);
  g.fillRoundedRect(x - s / 2, y - w / 2, s, w, w / 2);
  g.fillRoundedRect(x - w / 2, y - s / 2, w, s, w / 2);
}

/** A gold lightning bolt `s` tall at (x, y), Ink outlined. */
export function bolt(g: G, x: number, y: number, s: number): void {
  const o = Math.max(1.6, s * 0.09);
  for (const [dx, dy] of [
    [-o, 0],
    [o, 0],
    [0, -o],
    [0, o],
    [-o * 0.7, -o * 0.7],
    [o * 0.7, o * 0.7],
    [o * 0.7, -o * 0.7],
    [-o * 0.7, o * 0.7],
  ] as const)
    at(g, x + dx, y + dy, () => drawBoltIcon(g, s, COLOUR.ink));
  at(g, x, y, () => drawBoltIcon(g, s, COLOUR.sunnyGold));
}

/** A small gold burst of radius `r` at (x, y). */
export function burst(g: G, x: number, y: number, r: number): void {
  at(g, x, y, () => {
    drawStarIcon(g, r * 1.18, COLOUR.ink);
    drawStarIcon(g, r, COLOUR.sunnyGold);
  });
  g.fillStyle(COLOUR.cloud, 1);
  g.fillCircle(x, y, r * 0.28);
}

/** A dotted water trail from (x0, y0) to (x1, y1), `n` dots of radius `r`, growing toward the end. */
export function trail(
  g: G,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  n: number,
  r: number,
): void {
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 1 : i / (n - 1);
    const rr = r * (0.55 + 0.45 * k);
    const x = x0 + (x1 - x0) * k;
    const y = y0 + (y1 - y0) * k;
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(x, y, rr + Math.max(1, r * 0.3));
    g.fillStyle(COLOUR.waterBlue, 1);
    g.fillCircle(x, y, rr);
  }
}

/** Two or three speed streaks behind a thing at (x, y) going right, `len` long. */
export function streaks(g: G, x: number, y: number, len: number, gap: number): void {
  const w = Math.max(2.4, gap * 0.36);
  for (const [k, dy] of [
    [1, -gap],
    [1.3, 0],
    [0.9, gap],
  ] as const) {
    g.fillStyle(COLOUR.ink, 1);
    g.fillRoundedRect(x - len * k - w * 0.3, y + dy - w / 2 - 1.5, len * k + w * 0.6, w + 3, w);
    g.fillStyle(COLOUR.cloud, 1);
    g.fillRoundedRect(x - len * k, y + dy - w / 2, len * k, w, w / 2);
  }
}

/** A Y-shaped wooden catapult `h` tall standing on (x, y) (its base), with a slack band. */
export function catapult(g: G, x: number, y: number, h: number): void {
  const w = h * 0.16;
  const wood = 0xb9783f;
  const top = y - h;
  const fy = y - h * 0.48;
  const arms: readonly (readonly [number, number, number, number])[] = [
    [x, y, x, fy],
    [x, fy, x - h * 0.34, top],
    [x, fy, x + h * 0.34, top],
  ];
  g.lineStyle(w + 4, COLOUR.ink, 1);
  for (const a of arms) g.lineBetween(...a);
  g.fillStyle(COLOUR.ink, 1);
  g.fillCircle(x - h * 0.34, top, (w + 4) / 2);
  g.fillCircle(x + h * 0.34, top, (w + 4) / 2);
  g.fillCircle(x, fy, (w + 4) / 2);
  g.lineStyle(w, wood, 1);
  for (const a of arms) g.lineBetween(...a);
  g.fillStyle(wood, 1);
  g.fillCircle(x - h * 0.34, top, w / 2);
  g.fillCircle(x + h * 0.34, top, w / 2);
  g.fillCircle(x, fy, w / 2);
  g.lineStyle(Math.max(2, w * 0.4), COLOUR.grannyPink, 1);
  g.lineBetween(x - h * 0.34, top, x, top + h * 0.2);
  g.lineBetween(x, top + h * 0.2, x + h * 0.34, top);
}
