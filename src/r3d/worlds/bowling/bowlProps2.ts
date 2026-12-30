/** The Bowling Alley's furniture, painted: the shoe rack, the ball feeder, balls, the bench, the milkshake table, the bag, the shoes and the star on the floor. */

import { INK, ball, box, oval, poly, rrPath, shade, stroke, type Ctx } from '../toyshop/toyDraw';

/** A bowling ball: a marbled shine and three finger holes. */
export function bowl(c: Ctx, x: number, y: number, w: number, h: number, col: string): void {
  const r = Math.min(w, h) / 2 - 1;
  const m = x + w / 2;
  const q = y + h / 2;
  ball(c, m, q, r, col, 4);
  c.save();
  c.beginPath();
  c.arc(m, q, r - 3, 0, 7);
  c.clip();
  c.strokeStyle = shade(col, 1.35);
  c.globalAlpha = 0.5;
  c.lineWidth = r * 0.12;
  c.beginPath();
  c.moveTo(m - r, q + r * 0.35);
  c.bezierCurveTo(m - r * 0.3, q - r * 0.1, m + r * 0.1, q + r * 0.8, m + r, q + r * 0.2);
  c.stroke();
  c.restore();
  c.fillStyle = INK;
  for (const [a, b] of [[0.18, -0.42], [0.46, -0.28], [0.2, -0.08]] as const) {
    c.beginPath();
    c.arc(m + a * r, q + b * r, r * 0.11, 0, 7);
    c.fill();
  }
}

/** One bowling shoe, toe to the left, two colours with a pale sole. */
function shoe(c: Ctx, x: number, y: number, w: number, a: string, b: string): void {
  const h = w * 0.52;
  c.beginPath();
  c.moveTo(x + w * 0.98, y + h * 0.1);
  c.lineTo(x + w * 0.62, y + h * 0.04);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.42, x + w * 0.2, y + h * 0.46);
  c.quadraticCurveTo(x, y + h * 0.52, x + w * 0.02, y + h * 0.82);
  c.lineTo(x + w * 0.98, y + h * 0.82);
  c.closePath();
  c.fillStyle = a;
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = b;
  c.fillRect(x, y, w * 0.32, h);
  c.fillRect(x + w * 0.76, y, w * 0.3, h);
  c.restore();
  c.lineWidth = 2.6;
  c.strokeStyle = INK;
  c.stroke();
  box(c, x, y + h * 0.8, w, h * 0.18, 3, '#f7ecd6', 2.2);
  c.strokeStyle = '#fff8e8';
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 3; i++) {
    c.moveTo(x + w * (0.4 + i * 0.09), y + h * (0.42 - i * 0.13));
    c.lineTo(x + w * (0.52 + i * 0.09), y + h * (0.56 - i * 0.13));
  }
  c.stroke();
}

const PAIRS: readonly (readonly [string, string])[] = [
  ['#e2475e', '#f7ecd6'], ['#3f8fb5', '#ffcf4a'], ['#66b89a', '#f7ecd6'],
  ['#ffcf4a', '#b5503c'], ['#8d6cc0', '#f7ecd6'], ['#e2475e', '#3f8fb5'],
  ['#f08a4b', '#f7ecd6'], ['#3f8fb5', '#f7ecd6'], ['#66b89a', '#e2475e'],
];

/** The shoe rack's front: nine cubby holes, a pair peeping out of each. */
export function rack(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 5, '#c98c55', 4);
  const cw = (w - 20) / 3;
  const ch = (h - 20) / 3;
  PAIRS.forEach(([a, b], i) => {
    const cx = x + 10 + (i % 3) * cw;
    const cy = y + 10 + Math.floor(i / 3) * ch;
    rrPath(c, cx + 4, cy + 4, cw - 8, ch - 8, 3);
    c.fillStyle = '#5c3a35';
    c.fill();
    c.lineWidth = 2.6;
    c.strokeStyle = INK;
    c.stroke();
    if (i !== 4) shoe(c, cx + 22, cy + ch * 0.2, cw * 0.66, shade(a, 0.8), shade(b, 0.8));
    shoe(c, cx + 10, cy + ch * 0.4, cw * 0.7, a, b);
  });
}

/** The end of the ball feeder: a cream machine with a dark mouth and a coral stripe. */
export function feeder(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x + w * 0.04, y + h * 0.3);
  c.quadraticCurveTo(x + w * 0.08, y, x + w * 0.4, y);
  c.lineTo(x + w * 0.6, y);
  c.quadraticCurveTo(x + w * 0.92, y, x + w * 0.96, y + h * 0.3);
  c.lineTo(x + w, y + h);
  c.closePath();
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#fff6e2');
  g.addColorStop(1, '#c4b6b4');
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.stroke();
  c.fillStyle = '#ff8d6e';
  c.fillRect(x + w * 0.06, y + h * 0.68, w * 0.88, h * 0.07);
  c.fillStyle = '#2f7f86';
  c.fillRect(x + w * 0.05, y + h * 0.78, w * 0.9, h * 0.035);
  c.beginPath();
  c.moveTo(x + w * 0.2, y + h * 0.6);
  c.lineTo(x + w * 0.2, y + h * 0.36);
  c.arc(x + w * 0.5, y + h * 0.36, w * 0.3, Math.PI, 0);
  c.lineTo(x + w * 0.8, y + h * 0.6);
  c.closePath();
  c.fillStyle = '#2b2748';
  c.fill();
  c.stroke();
}

/** A bench of two moulded seats on a rail. */
export function seat(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w * 0.16, y + h * 0.66], [x + w * 0.16, y + h * 0.96]], '#5a6480', 9);
  stroke(c, [[x + w * 0.84, y + h * 0.66], [x + w * 0.84, y + h * 0.96]], '#5a6480', 9);
  stroke(c, [[x + w * 0.04, y + h * 0.7], [x + w * 0.96, y + h * 0.7]], '#8a93ab', 9);
  for (const [k, col, dark] of [[0, '#ff8d6e', '#d96a55'], [0.5, '#ffcf4a', '#dba230']] as const) {
    box(c, x + w * (k + 0.04), y, w * 0.42, h * 0.56, 26, col, 4);
    rrPath(c, x + w * (k + 0.09), y + h * 0.08, w * 0.32, h * 0.3, 16);
    c.fillStyle = shade(col, 1.25);
    c.fill();
    box(c, x + w * k, y + h * 0.48, w * 0.5, h * 0.2, 16, dark, 4);
  }
}

/** A round table with a milkshake, two straws and a score pad. */
export function table(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  stroke(c, [[m, y + h * 0.5], [m, y + h * 0.93]], '#8a93ab', 12);
  oval(c, m, y + h * 0.94, w * 0.28, h * 0.05, '#5a6480', 4);
  oval(c, m, y + h * 0.52, w * 0.48, h * 0.085, '#e8697f', 4);
  oval(c, m, y + h * 0.505, w * 0.44, h * 0.07, '#fdf3de', 3);
  stroke(c, [[m + 6, y + h * 0.12], [m + w * 0.2, y + 6]], '#e2475e', 6);
  poly(c, [[m - w * 0.2, y + h * 0.15], [m + w * 0.16, y + h * 0.15], [m + w * 0.09, y + h * 0.46], [m - w * 0.13, y + h * 0.46]], '#f6b2c6', 4);
  for (const [a, b, r] of [[-0.12, 0.13, 0.11], [0.06, 0.12, 0.12], [-0.02, 0.07, 0.11]] as const)
    ball(c, m + a * w, y + b * h, r * w, '#fff6ea', 3);
  ball(c, m - w * 0.02, y + h * 0.03 + 4, w * 0.05, '#e2475e', 3);
}

/** A pair of shoes left on the boards. */
export function shoes(c: Ctx, x: number, y: number, w: number, h: number): void {
  shoe(c, x + w * 0.26, y + h * 0.04, w * 0.72, shade('#3f8fb5', 0.85), shade('#ffcf4a', 0.85));
  shoe(c, x, y + h * 0.4, w * 0.76, '#3f8fb5', '#ffcf4a');
}

/** A bowling bag, a mint ball peeping from its zip. */
export function bag(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.ellipse(x + w * 0.5, y + h * 0.36, w * 0.24, h * 0.32, 0, Math.PI, 0);
  c.lineWidth = 15;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = 8;
  c.strokeStyle = '#b5503c';
  c.stroke();
  bowl(c, x + w * 0.32, y + h * 0.18, w * 0.36, w * 0.36, '#66c8a6');
  box(c, x + 3, y + h * 0.38, w - 6, h * 0.58, 22, '#8d4a8f', 4);
  c.fillStyle = '#ffcf4a';
  c.fillRect(x + 6, y + h * 0.62, w - 12, h * 0.09);
  oval(c, x + w * 0.5, y + h * 0.67, w * 0.13, h * 0.13, '#f7ecd6', 3);
}

/** The inlaid star at the head of the lanes, lying flat. */
export function decal(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  const q = y + h / 2;
  for (const [k, col] of [[1, '#b5503c'], [0.88, '#f7d9a0'], [0.8, '#2f7f86']] as const) {
    c.beginPath();
    c.ellipse(m, q, (w / 2) * k, (h / 2) * k, 0, 0, 7);
    c.fillStyle = col;
    c.fill();
  }
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 8;
    const r = i % 2 ? 0.2 : i % 4 ? 0.52 : 0.74;
    c.lineTo(m + Math.cos(a) * r * (w / 2), q + Math.sin(a) * r * (h / 2));
  }
  c.closePath();
  c.fillStyle = '#ffcf4a';
  c.fill();
}

/** A folded polishing towel. */
export function towel(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y + h * 0.4, w, h * 0.5, 14, '#8fe3c4', 4);
  box(c, x + 6, y + h * 0.1, w - 12, h * 0.42, 14, '#f7ecd6', 4);
}
