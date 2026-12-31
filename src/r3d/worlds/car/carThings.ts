/** Paints what lies about in the back of the car: a rubber mat, a road atlas, a cool box, a rucksack, a cola, a ball and sweet wrappers. */

import { INK, ball, box, oval, poly, rrPath, stroke, type Ctx } from '../toyshop/toyDraw';

const CREAM = '#fbe9c8';

/** The rubber mat, seen flat: a raised rim, deep ribs and a sun pressed in the middle. */
export function mat(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 34, '#e0a04e', 5);
  box(c, x + 20, y + 18, w - 40, h - 36, 22, '#c9853a', 3);
  for (let i = 0; i < 13; i++) {
    const px = x + 42 + (i * (w - 84)) / 12;
    stroke(c, [[px, y + 36], [px, y + h - 36]], 'rgba(120,66,34,0.5)', 9, false);
    stroke(c, [[px - 4, y + 36], [px - 4, y + h - 36]], 'rgba(255,226,160,0.4)', 3, false);
  }
  oval(c, x + w / 2, y + h / 2, 74, 74, '#e0a04e', 3);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    stroke(c, [[x + w / 2 + Math.cos(a) * 44, y + h / 2 + Math.sin(a) * 44], [x + w / 2 + Math.cos(a) * 62, y + h / 2 + Math.sin(a) * 62]], '#fbe0a0', 7, false);
  }
  oval(c, x + w / 2, y + h / 2, 32, 32, '#fbe0a0', 3);
}

/** A road atlas left open on the floor. */
export function atlas(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 10, '#d9564a');
  box(c, x + 9, y + 8, w / 2 - 10, h - 16, 4, '#d8eec0', 2.6);
  box(c, x + w / 2 + 1, y + 8, w / 2 - 10, h - 16, 4, '#d8eec0', 2.6);
  oval(c, x + w * 0.22, y + h * 0.66, 38, 24, '#8fcbe8', 0);
  oval(c, x + w * 0.8, y + h * 0.3, 34, 22, '#a8d68a', 0);
  stroke(c, [[x + 14, y + h * 0.3], [x + w * 0.3, y + h * 0.42], [x + w * 0.5, y + h * 0.24], [x + w * 0.7, y + h * 0.6], [x + w - 14, y + h * 0.7]], '#f0a23a', 9, true);
  stroke(c, [[x + w * 0.3, y + h * 0.42], [x + w * 0.36, y + h - 14]], CREAM, 6, true);
  stroke(c, [[x + w * 0.7, y + h * 0.6], [x + w * 0.62, y + 14]], CREAM, 6, true);
  poly(c, [[x + w * 0.7, y + h * 0.6], [x + w * 0.7 - 15, y + h * 0.38], [x + w * 0.7 + 15, y + h * 0.38]], '#e2473c', 2.6);
  ball(c, x + w * 0.7, y + h * 0.34, 16, '#e2473c');
  stroke(c, [[x + w / 2, y + 6], [x + w / 2, y + h - 6]], 'rgba(47,35,66,0.5)', 3, false);
}

/** The cool box: a teal chest, a white lid and handle, a fish sticker. */
export function cooler(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w * 0.2, y + h * 0.26], [x + w * 0.24, y + 12], [x + w * 0.76, y + 12], [x + w * 0.8, y + h * 0.26]], '#f4f0e6', 14);
  box(c, x + 8, y + h * 0.36, w - 16, h * 0.64 - 2, 18, '#3f9f9b');
  box(c, x, y + h * 0.22, w, h * 0.2, 14, '#f8f3e6');
  box(c, x + w * 0.42, y + h * 0.34, w * 0.16, h * 0.14, 6, '#f6c445');
  oval(c, x + w * 0.36, y + h * 0.72, 38, 22, '#ffb27a');
  poly(c, [[x + w * 0.36 + 32, y + h * 0.72], [x + w * 0.36 + 60, y + h * 0.6], [x + w * 0.36 + 60, y + h * 0.84]], '#ffb27a');
  ball(c, x + w * 0.36 - 18, y + h * 0.69, 4.5, INK, 0);
  for (const [a, b] of [[0.74, 0.62], [0.82, 0.76], [0.72, 0.84]] as const) ball(c, x + w * a, y + h * b, 6, '#d6f3f0', 2);
}

/** A rucksack with a teddy peeping out. */
export function bag(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const d of [-1, 1]) ball(c, x + w * 0.5 + d * 34, y + h * 0.12, 18, '#c98a54');
  ball(c, x + w * 0.5, y + h * 0.22, 48, '#c98a54');
  oval(c, x + w * 0.5, y + h * 0.27, 20, 15, '#f3d2a2', 2.6);
  ball(c, x + w * 0.5, y + h * 0.24, 6, INK, 0);
  for (const d of [-1, 1]) ball(c, x + w * 0.5 + d * 20, y + h * 0.17, 5, INK, 0);
  box(c, x + 6, y + h * 0.34, w - 12, h * 0.66 - 2, 40, '#7d5cc0');
  rrPath(c, x + 6, y + h * 0.34, w - 12, h * 0.24, 34);
  c.fillStyle = '#9a7ad8';
  c.fill();
  c.lineWidth = 3.4;
  c.strokeStyle = INK;
  c.stroke();
  box(c, x + w * 0.18, y + h * 0.66, w * 0.64, h * 0.26, 18, '#6a49a8');
  stroke(c, [[x + w * 0.24, y + h * 0.72], [x + w * 0.76, y + h * 0.72]], '#f6c445', 5);
  for (const k of [0.3, 0.7]) box(c, x + w * k - 9, y + h * 0.5, 18, 44, 5, CREAM);
  ball(c, x + w * 0.5, y + h * 0.83, 12, '#ee7f57');
}

/** A cola in a paper cup, with a bent straw. */
export function cola(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w * 0.52, y + h * 0.3], [x + w * 0.58, y + 14], [x + w * 0.9, y + 8]], '#ffffff', 7);
  poly(c, [[x + w * 0.1, y + h * 0.32], [x + w * 0.9, y + h * 0.32], [x + w * 0.78, y + h], [x + w * 0.22, y + h]], '#e2473c');
  poly(c, [[x + w * 0.14, y + h * 0.5], [x + w * 0.86, y + h * 0.5], [x + w * 0.82, y + h * 0.76], [x + w * 0.18, y + h * 0.76]], CREAM, 2.6);
  ball(c, x + w * 0.5, y + h * 0.63, 13, '#6cc3a2', 2.6);
  box(c, x + w * 0.02, y + h * 0.24, w * 0.96, h * 0.1, 7, '#f8f3e6');
}

/** A beach ball for when they get there. */
export function beachBall(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = Math.min(w, h) / 2 - 2;
  const cx = x + w / 2;
  const cy = y + h / 2;
  ball(c, cx, cy, r, '#fff6e2', 0);
  c.save();
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.clip();
  ['#ee5d7a', '#f6c445', '#5aa7d6'].forEach((col, i) => {
    const a = i * 2.094 - 0.7;
    c.beginPath();
    c.moveTo(cx - r * 0.2, cy - r * 0.35);
    c.quadraticCurveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, cx + Math.cos(a) * r * 1.6, cy + Math.sin(a) * r * 1.6);
    c.lineTo(cx + Math.cos(a + 1.05) * r * 1.6, cy + Math.sin(a + 1.05) * r * 1.6);
    c.quadraticCurveTo(cx + Math.cos(a + 1.05) * r, cy + Math.sin(a + 1.05) * r * 0.9, cx - r * 0.2, cy - r * 0.35);
    c.fillStyle = col;
    c.fill();
  });
  c.restore();
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.stroke();
  ball(c, cx - r * 0.2, cy - r * 0.35, 9, CREAM, 2.6);
}

/** Sweet wrappers, twisted at both ends. */
export function wrappers(c: Ctx, x: number, y: number, w: number, h: number): void {
  const one = (px: number, py: number, turn: number, col: string): void => {
    c.save();
    c.translate(px, py);
    c.rotate(turn);
    for (const d of [-1, 1]) poly(c, [[d * 16, 0], [d * 44, -18], [d * 38, 0], [d * 44, 18]], col, 2.8);
    oval(c, 0, 0, 25, 18, col, 3);
    stroke(c, [[-9, -13], [-5, 13]], 'rgba(255,255,255,0.8)', 5, false);
    c.restore();
  };
  one(x + w * 0.2, y + h * 0.36, 0.4, '#ee5d7a');
  one(x + w * 0.58, y + h * 0.66, -0.3, '#6cc3a2');
  one(x + w * 0.8, y + h * 0.24, 0.9, '#f6c445');
}
