/** The country outside, painted as three strips that join end to end: the evening sky and far hills, the fields and woods, and what stands beside the line. */

import { LINE, ball, box, glow, oval, poly, seeded, stroke, type Ctx } from '../toyshop/toyDraw';
import { COUNTRY } from './train.data';

const { w: W, h: H } = COUNTRY;

/** Draws `f` at x and again a strip's length either side, so what crosses the join meets itself. */
function round(c: Ctx, f: (x: number) => void, x: number): void {
  for (const k of [-1, 0, 1]) f(x + k * W);
  c.globalAlpha = 1;
}

/** A line of hills whose two ends meet. */
function hills(c: Ctx, base: number, up: number, waves: readonly (readonly [number, number, number])[], col: string): void {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(0, H);
  for (let x = 0; x <= W; x += 8) {
    let y = 0;
    for (const [n, k, o] of waves) y += Math.sin((x / W) * n * Math.PI * 2 + o) * k;
    c.lineTo(x, base - up * (0.5 + y * 0.5));
  }
  c.lineTo(W, H);
  c.fill();
}

export function farStrip(c: Ctx): void {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#6fbff0');
  sky.addColorStop(0.42, '#cdeaf4');
  sky.addColorStop(0.66, '#ffe2a0');
  sky.addColorStop(1, '#ffc170');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  glow(c, W * 0.3, H * 0.5, 130, '255,248,206', 1);
  c.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [u, v, s] of [[0.08, 0.2, 1], [0.46, 0.14, 1.25], [0.66, 0.3, 0.8], [0.88, 0.17, 1.1]] as const)
    round(c, (x) => {
      for (const [dx, dy, k] of [[-34, 4, 15], [-13, -5, 21], [13, -2, 19], [34, 5, 13]] as const) {
        c.beginPath();
        c.arc(x + dx * s, v * H + dy * s, k * s, 0, Math.PI * 2);
        c.fill();
      }
    }, u * W);
  hills(c, H * 0.72, 60, [[2, 0.6, 0.4], [5, 0.3, 2]], '#a9c6d8');
  hills(c, H * 0.78, 46, [[3, 0.7, 2.6], [7, 0.2, 1]], '#8fbf9e');
}

function tree(c: Ctx, x: number, foot: number, s: number, col: string): void {
  stroke(c, [[x, foot], [x, foot - 26 * s]], '#8a5636', 6 * s);
  ball(c, x - 13 * s, foot - 34 * s, 16 * s, col, LINE * 0.6);
  ball(c, x + 13 * s, foot - 35 * s, 16 * s, col, LINE * 0.6);
  ball(c, x, foot - 50 * s, 20 * s, col, LINE * 0.6);
}

/** Fields, woods, a farm, a church and some sheep; clear above the skyline. */
export function midStrip(c: Ctx): void {
  hills(c, H * 0.8, 34, [[2, 0.5, 1], [3, 0.4, 3]], '#8ecb68');
  // The quilt of fields.
  const r = seeded(9);
  const quilt = ['#f4d469', '#a9d86a', '#e9bf55', '#7dbf5f', '#c7e07c'];
  for (let i = 0; i < 9; i++) {
    const x = (i * W) / 9;
    const y = H * (0.83 + r() * 0.03);
    round(c, (at) => poly(c, [[at, y], [at + 96, y - 5], [at + 128, H + 6], [at - 26, H + 6]], quilt[i % quilt.length] ?? '#a9d86a', LINE * 0.35), x);
  }
  for (const [u, s, col] of [[0.05, 0.8, '#5aa858'], [0.11, 1, '#6cba5e'], [0.35, 0.72, '#4d9a54'], [0.4, 0.95, '#e5a244'], [0.72, 0.86, '#5aa858'], [0.78, 1.05, '#6cba5e'], [0.94, 0.75, '#d98a3c']] as const)
    round(c, (x) => tree(c, x, H * 0.86, s, col), u * W);
  // The farm, the church, the sheep.
  round(c, (x) => {
    box(c, x - 34, H * 0.66, 68, 42, 3, '#fff1d6', LINE * 0.6);
    poly(c, [[x - 42, H * 0.67], [x, H * 0.5], [x + 42, H * 0.67]], '#e2604e', LINE * 0.6);
    box(c, x - 8, H * 0.73, 16, 24, 2, '#7a4a2c', LINE * 0.5);
  }, W * 0.23);
  round(c, (x) => {
    box(c, x - 13, H * 0.44, 26, 100, 2, '#f3e0bd', LINE * 0.6);
    poly(c, [[x - 18, H * 0.45], [x, H * 0.18], [x + 18, H * 0.45]], '#7f86c8', LINE * 0.6);
    box(c, x + 12, H * 0.64, 54, 48, 2, '#f3e0bd', LINE * 0.6);
    poly(c, [[x + 8, H * 0.65], [x + 20, H * 0.54], [x + 62, H * 0.54], [x + 72, H * 0.65]], '#7f86c8', LINE * 0.6);
  }, W * 0.56);
  for (const u of [0.3, 0.33, 0.66, 0.86, 0.89]) {
    oval(c, u * W, H * 0.92, 13, 9, '#fffdf4', LINE * 0.55);
    ball(c, u * W + 12, H * 0.905, 5, '#4a3a4c', LINE * 0.4);
  }
}

/** Beside the line: a hedge, smeared by the speed, and one telegraph pole with its wires. */
export function nearStrip(c: Ctx): void {
  const r = seeded(17);
  for (let i = 0; i < 30; i++) {
    const x = r() * W;
    const col = ['#3f8f4c', '#4fa455', '#347c46'][i % 3] ?? '#3f8f4c';
    c.fillStyle = col;
    round(c, (at) => {
      c.beginPath();
      c.ellipse(at, H * (0.985 + r() * 0.01), 62 + (i % 4) * 14, 20 + (i % 5) * 5, 0, 0, Math.PI * 2);
      c.fill();
    }, x);
  }
  for (let i = 0; i < 26; i++) {
    c.fillStyle = i % 2 ? 'rgba(255,240,180,0.5)' : 'rgba(255,140,170,0.65)';
    c.fillRect(r() * W, H * (0.92 + r() * 0.07), 26 + r() * 40, 3);
  }
  // The wires dip from pole to pole.
  const pole = W * 0.5;
  c.strokeStyle = 'rgba(58,40,60,0.85)';
  c.lineWidth = 2.4;
  for (const [y, dip] of [[0.13, 26], [0.22, 28]] as const) {
    c.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const p = (((x - pole) / W + 1) % 1) * 2 - 1;
      const at = H * y + dip * (1 - p * p);
      if (x === 0) c.moveTo(x, at);
      else c.lineTo(x, at);
    }
    c.stroke();
  }
  box(c, pole - 6, 6, 12, H, 2, '#8a5636', LINE * 0.7);
  for (const y of [0.13, 0.22]) {
    box(c, pole - 40, H * y - 4, 80, 8, 2, '#a06a42', LINE * 0.6);
    for (const k of [-34, -20, 20, 34]) ball(c, pole + k, H * y - 8, 4.5, '#e8f4fa', LINE * 0.4);
  }
}
