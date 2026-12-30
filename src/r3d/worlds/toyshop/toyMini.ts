/** Small toys that fill the shop's shelves: a bear, a block, a car, a ball, a doll, a robot, a duck. Each sits on `y` (its foot), `s` px tall. */

import { INK, LINE, ball, box, oval, poly, stroke, type Ctx } from './toyDraw';

type Mini = (c: Ctx, x: number, y: number, s: number, col: string) => void;

const eyes = (c: Ctx, x: number, y: number, gap: number, r: number): void => {
  c.fillStyle = INK;
  for (const d of [-gap, gap]) {
    c.beginPath();
    c.arc(x + d, y, r, 0, Math.PI * 2);
    c.fill();
  }
};

const bear: Mini = (c, x, y, s, col) => {
  ball(c, x - s * 0.3, y - s * 0.86, s * 0.14, col);
  ball(c, x + s * 0.3, y - s * 0.86, s * 0.14, col);
  oval(c, x, y - s * 0.34, s * 0.34, s * 0.34, col);
  ball(c, x, y - s * 0.74, s * 0.3, col);
  oval(c, x, y - s * 0.66, s * 0.13, s * 0.1, '#f3d9b8', LINE * 0.7);
  eyes(c, x, y - s * 0.8, s * 0.12, s * 0.035);
  c.fillStyle = INK;
  c.beginPath();
  c.ellipse(x, y - s * 0.7, s * 0.04, s * 0.03, 0, 0, Math.PI * 2);
  c.fill();
};

const block: Mini = (c, x, y, s, col) => {
  box(c, x - s * 0.36, y - s * 0.72, s * 0.72, s * 0.72, s * 0.08, col);
  c.fillStyle = 'rgba(255,255,255,0.7)';
  c.beginPath();
  c.arc(x, y - s * 0.36, s * 0.14, 0, Math.PI * 2);
  c.fill();
};

const car: Mini = (c, x, y, s, col) => {
  box(c, x - s * 0.5, y - s * 0.34, s, s * 0.22, s * 0.08, col);
  box(c, x - s * 0.24, y - s * 0.6, s * 0.5, s * 0.3, s * 0.1, col);
  box(c, x - s * 0.17, y - s * 0.55, s * 0.36, s * 0.18, s * 0.05, '#bfe6f5', LINE * 0.6);
  ball(c, x - s * 0.28, y - s * 0.1, s * 0.12, '#4a3b5e');
  ball(c, x + s * 0.28, y - s * 0.1, s * 0.12, '#4a3b5e');
};

const dot: Mini = (c, x, y, s, col) => {
  ball(c, x, y - s * 0.4, s * 0.4, col);
  c.fillStyle = 'rgba(255,255,255,0.8)';
  c.beginPath();
  c.arc(x - s * 0.05, y - s * 0.4, s * 0.1, 0, Math.PI * 2);
  c.fill();
};

const doll: Mini = (c, x, y, s, col) => {
  poly(c, [[x - s * 0.1, y - s * 0.55], [x + s * 0.1, y - s * 0.55], [x + s * 0.3, y], [x - s * 0.3, y]], col);
  ball(c, x, y - s * 0.7, s * 0.2, '#f6cfae');
  poly(c, [[x - s * 0.22, y - s * 0.74], [x, y - s * 0.96], [x + s * 0.22, y - s * 0.74], [x + s * 0.16, y - s * 0.6], [x - s * 0.16, y - s * 0.6]], '#8d5a3a', LINE * 0.8);
  eyes(c, x, y - s * 0.7, s * 0.07, s * 0.025);
};

const robot: Mini = (c, x, y, s, col) => {
  box(c, x - s * 0.28, y - s * 0.56, s * 0.56, s * 0.56, s * 0.06, col);
  box(c, x - s * 0.2, y - s * 0.86, s * 0.4, s * 0.3, s * 0.06, col);
  stroke(c, [[x, y - s * 0.86], [x, y - s * 0.97]], INK, 2, false);
  ball(c, x, y - s * 0.99, s * 0.04, '#ff6ba8', LINE * 0.6);
  eyes(c, x, y - s * 0.72, s * 0.09, s * 0.04);
  box(c, x - s * 0.14, y - s * 0.4, s * 0.28, s * 0.14, s * 0.03, '#ffe08a', LINE * 0.6);
};

const duck: Mini = (c, x, y, s, col) => {
  oval(c, x, y - s * 0.26, s * 0.4, s * 0.26, col);
  ball(c, x + s * 0.18, y - s * 0.6, s * 0.2, col);
  poly(c, [[x + s * 0.34, y - s * 0.62], [x + s * 0.54, y - s * 0.57], [x + s * 0.34, y - s * 0.52]], '#ff8a3d', LINE * 0.7);
  eyes(c, x + s * 0.2, y - s * 0.65, 0, s * 0.03);
};

export const MINIS: readonly Mini[] = [bear, block, car, dot, doll, robot, duck, bear, block];
export const MINI_COLOURS = ['#e9a05a', '#ff6ba8', '#4db3e5', '#ffc93c', '#7fd9a8', '#c79bf0', '#ff8a3d', '#f4d7a1'] as const;
