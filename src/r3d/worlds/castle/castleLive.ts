/** Pictures of the Castle's small live things (`castleCards.ts`): a flame, a torch, the gate, a pair of eyes in a helmet, a swift. */

import { INK, LINE, ball, box, poly, rrPath, stroke, type Ctx } from '../toyshop/toyDraw';

const TAU = Math.PI * 2;
const GOLD = '#ffc94f';
const WOOD = '#a86a45';

/** A flame, for the torches and candles: hot at its heart. */
export function flame(c: Ctx, w: number, h: number): void {
  for (const [k, col] of [
    [1, '#ff9a3c'],
    [0.72, '#ffcf4f'],
    [0.42, '#fff6cc'],
  ] as const) {
    const [cx, foot, q] = [w / 2, h * 0.94, w * 0.42 * k];
    c.beginPath();
    c.moveTo(cx, foot - h * 0.86 * k);
    c.quadraticCurveTo(cx + q * 1.5, foot - h * 0.34 * k, cx + q * 0.8, foot - h * 0.1 * k);
    c.quadraticCurveTo(cx, foot + h * 0.08 * k, cx - q * 0.8, foot - h * 0.1 * k);
    c.quadraticCurveTo(cx - q * 1.4, foot - h * 0.36 * k, cx, foot - h * 0.86 * k);
    c.fillStyle = col;
    c.fill();
  }
}

/** An iron torch in its bracket, as the wall beside the throne carries it. */
export function torch(c: Ctx, w: number, h: number): void {
  stroke(
    c,
    [
      [w * 0.5, h * 0.9],
      [w * 0.5, h * 0.34],
    ],
    WOOD,
    w * 0.2,
  );
  box(c, w * 0.24, h * 0.18, w * 0.52, h * 0.24, 6, '#6b5f8c');
  box(c, w * 0.3, h * 0.6, w * 0.4, h * 0.1, 4, GOLD, LINE * 0.8);
}

/** The gate: iron-shod timber, spiked at its foot, open between its bars. */
export function gate(c: Ctx, w: number, h: number): void {
  for (let i = 0; i < 5; i++) {
    const x = w * (0.1 + i * 0.2);
    stroke(
      c,
      [
        [x, 0],
        [x, h * 0.92],
      ],
      '#8b7aa8',
      w * 0.055,
    );
    poly(
      c,
      [
        [x - w * 0.045, h * 0.9],
        [x + w * 0.045, h * 0.9],
        [x, h * 0.99],
      ],
      '#d3dded',
      LINE * 0.8,
    );
  }
  for (let j = 0; j < 5; j++)
    stroke(
      c,
      [
        [0, h * (0.08 + j * 0.18)],
        [w, h * (0.08 + j * 0.18)],
      ],
      '#a08fbc',
      w * 0.05,
    );
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++)
      ball(c, w * (0.1 + i * 0.2), h * (0.08 + j * 0.18), w * 0.026, GOLD, LINE * 0.6);
}

/** The suit's visor thrown up, and what looks out: a pair of round eyes in the dark. */
export function peeper(c: Ctx, w: number, h: number): void {
  rrPath(c, w * 0.06, h * 0.2, w * 0.88, h * 0.7, h * 0.3);
  c.fillStyle = '#2a2444';
  c.fill();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  for (const k of [0.34, 0.66]) {
    ball(c, w * k, h * 0.55, h * 0.2, '#fff6cc', LINE * 0.6);
    c.fillStyle = INK;
    c.beginPath();
    c.arc(w * k + 2, h * 0.57, h * 0.09, 0, TAU);
    c.fill();
  }
}

/** A swift from below, wings out. */
export function swift(c: Ctx, w: number, h: number): void {
  c.fillStyle = '#40365f';
  c.beginPath();
  c.moveTo(w * 0.02, h * 0.3);
  c.quadraticCurveTo(w * 0.3, h * 0.1, w * 0.5, h * 0.42);
  c.quadraticCurveTo(w * 0.7, h * 0.1, w * 0.98, h * 0.3);
  c.quadraticCurveTo(w * 0.7, h * 0.34, w * 0.54, h * 0.66);
  c.lineTo(w * 0.5, h * 0.94);
  c.lineTo(w * 0.46, h * 0.66);
  c.quadraticCurveTo(w * 0.3, h * 0.34, w * 0.02, h * 0.3);
  c.fill();
}
