/** The rest of the Castle's stone (painted at load, `castleBake.ts`): the far wall with its great window, a column, a step, the roof's boards. */

import { INK, glow, shade, type Ctx } from '../toyshop/toyDraw';

const TRIM = '#d8cbdc';
/** The window's glass. */
const LEAD = '#4a3f68';
import { blocks, glass, frame, pennant, skirting } from './castleStone';

/** The far wall: a great window of three lights over the throne, with a crest either side. */
export function farWall(c: Ctx, x: number, y: number, w: number, h: number): void {
  blocks(c, x, y, w, h, 43, 40);
  const cx = x + w / 2;
  glow(c, cx, y + h * 0.36, w * 0.46, '255,236,206', 0.5);
  skirting(c, x, y, w, h);
  const foot = y + h * 0.6;
  frame(c, cx, foot, w * 0.2, h * 0.53, 18);
  for (const [dx, half, tall] of [
    [-0.133, 0.058, 0.36],
    [0.133, 0.058, 0.36],
    [0, 0.064, 0.47],
  ] as const)
    glass(c, cx + w * dx, foot, w * half, h * tall, 60 + Math.round(dx * 100));
  for (const d of [-1, 1]) {
    pennant(
      c,
      cx + d * w * 0.36,
      y + h * 0.12,
      w * 0.066,
      h * 0.46,
      d < 0 ? '#3f9c8a' : '#4f6fc4',
      '#ffd27a',
    );
  }
}

/** A column's front: a drum of five courses with a carved head and a broad foot. */
export function columnFront(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#94859f');
  g.addColorStop(0.34, '#e6d9e6');
  g.addColorStop(0.7, '#b9a9c4');
  g.addColorStop(1, '#8a7b9c');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(74,60,104,0.5)';
  for (let i = 1; i < 7; i++) c.fillRect(x, y + (h * i) / 7, w, 3);
  for (const [at, t] of [
    [0, h * 0.05],
    [h * 0.06, h * 0.03],
    [h * 0.9, h * 0.035],
    [h * 0.935, h * 0.065],
  ] as const) {
    c.fillStyle = shade(TRIM, 1.02);
    c.fillRect(x, y + at, w, t);
    c.fillStyle = 'rgba(52,40,84,0.4)';
    c.fillRect(x, y + at + t - 3, w, 3);
  }
  c.fillStyle = INK;
  c.fillRect(x, y, 3.4, h);
  c.fillRect(x + w - 3.4, y, 3.4, h);
}

/** A step's front. */
export function stepFront(c: Ctx, x: number, y: number, w: number, h: number): void {
  blocks(c, x, y, w, h, 3, h);
  c.fillStyle = '#f0e6ee';
  c.fillRect(x, y, w, h * 0.26);
  c.fillStyle = LEAD;
  c.fillRect(x, y + h * 0.26, w, 3);
}

/** The boarded roof with its rafters. */
export function roofBoards(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#7a5570';
  c.fillRect(x, y, w, h);
  for (let i = 0; i < 8; i++) {
    c.fillStyle = i % 2 ? '#84607a' : '#6f4d68';
    c.fillRect(x + (w * i) / 8, y, w / 8 - 2, h);
  }
  for (const k of [0.08, 0.58]) {
    c.fillStyle = '#a77a72';
    c.fillRect(x, y + h * k, w, h * 0.13);
    c.fillStyle = '#4b3352';
    c.fillRect(x, y + h * (k + 0.13), w, 5);
  }
}
