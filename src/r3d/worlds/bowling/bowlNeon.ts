/** The Bowling Alley's neon and its hanging lamps, painted. */

import { oval, poly, stroke, type Ctx } from '../toyshop/toyDraw';
import { pinPath } from './bowlProps1';

const PINK = '#ff7fae';
const MINT = '#8fe3c4';
const GOLD = '#ffcf4a';

/** A lit tube along a path: a wide soft glow, the colour, and a white heart. */
function tube(c: Ctx, trace: () => void, col: string, wide: number): void {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const [w, a] of [[5.2, 0.12], [3.6, 0.18], [2.4, 0.3]] as const) {
    trace();
    c.globalAlpha = a;
    c.strokeStyle = col;
    c.lineWidth = wide * w;
    c.stroke();
  }
  c.globalAlpha = 1;
  trace();
  c.lineWidth = wide * 1.35;
  c.strokeStyle = col;
  c.stroke();
  trace();
  c.lineWidth = wide * 0.5;
  c.strokeStyle = '#fffbee';
  c.stroke();
  c.restore();
}

/** The big sign over the lanes: a pink pin struck by a mint ball, inside a gold atomic ring with rays. */
export function sign(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  const q = y + h / 2;
  oval(c, m, q, w * 0.36, h * 0.36, '#214a63', 4);
  tube(c, () => { c.beginPath(); c.arc(m, q, w * 0.36, 0, 7); }, GOLD, 6);
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    const r1 = w * (i % 2 ? 0.44 : 0.46);
    tube(c, () => {
      c.beginPath();
      c.moveTo(m + Math.cos(a) * w * 0.405, q + Math.sin(a) * w * 0.405);
      c.lineTo(m + Math.cos(a) * r1, q + Math.sin(a) * r1);
    }, i % 2 ? PINK : GOLD, 4);
  }
  c.save();
  c.translate(m - w * 0.07, q);
  c.rotate(-0.16);
  tube(c, () => pinPath(c, -w * 0.1, -h * 0.27, w * 0.2, h * 0.54), PINK, 6);
  tube(c, () => { c.beginPath(); c.moveTo(-w * 0.045, -h * 0.13); c.lineTo(w * 0.045, -h * 0.13); }, PINK, 4);
  c.restore();
  tube(c, () => { c.beginPath(); c.arc(m + w * 0.15, q + h * 0.12, w * 0.1, 0, 7); }, MINT, 6);
  for (const [a, b] of [[0.13, 0.08], [0.17, 0.075], [0.155, 0.115]] as const) {
    c.fillStyle = '#e9fff6';
    c.beginPath();
    c.arc(m + w * a, q + h * b, 4.4, 0, 7);
    c.fill();
  }
}

/** A neon boomerang. */
export function boomerang(c: Ctx, x: number, y: number, w: number, h: number, col: string, flip: boolean): void {
  const p = (u: number, v: number): [number, number] => [x + w * (flip ? 1 - u : u), y + h * v];
  tube(c, () => {
    c.beginPath();
    c.moveTo(...p(0.24, 0.16));
    c.quadraticCurveTo(...p(0.98, 0.36), ...p(0.62, 0.86));
    c.quadraticCurveTo(...p(0.46, 0.9), ...p(0.48, 0.74));
    c.quadraticCurveTo(...p(0.6, 0.44), ...p(0.22, 0.32));
    c.quadraticCurveTo(...p(0.12, 0.22), ...p(0.24, 0.16));
  }, col, 5);
}

/** A neon starburst with a ball at each long ray's tip. */
export function burst(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  const q = y + h / 2;
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4;
    const r = w * (i % 2 ? 0.24 : 0.36);
    tube(c, () => { c.beginPath(); c.moveTo(m + Math.cos(a) * w * 0.07, q + Math.sin(a) * w * 0.07); c.lineTo(m + Math.cos(a) * r, q + Math.sin(a) * r); }, i % 2 ? GOLD : PINK, 4.4);
  }
}

/** A neon diamond in a diamond. */
export function diamond(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [k, col] of [[0.4, MINT], [0.2, GOLD]] as const)
    tube(c, () => {
      c.beginPath();
      c.moveTo(x + w / 2, y + h * (0.5 - k));
      c.lineTo(x + w * (0.5 + k * 0.8), y + h / 2);
      c.lineTo(x + w / 2, y + h * (0.5 + k));
      c.lineTo(x + w * (0.5 - k * 0.8), y + h / 2);
      c.closePath();
    }, col, 4.4);
}

/** A hanging lamp: cord, brass cap, a coral shade and its warm light. */
export function lamp(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  stroke(c, [[m, y], [m, y + h * 0.5]], '#5a6480', 4);
  const g = c.createRadialGradient(m, y + h * 0.84, 4, m, y + h * 0.84, w * 0.5);
  g.addColorStop(0, 'rgba(255,232,168,0.95)');
  g.addColorStop(1, 'rgba(255,214,140,0)');
  c.fillStyle = g;
  c.fillRect(x, y + h * 0.5, w, h * 0.5);
  poly(c, [[m - w * 0.1, y + h * 0.48], [m + w * 0.1, y + h * 0.48], [m + w * 0.38, y + h * 0.76], [m - w * 0.38, y + h * 0.76]], '#ff8d6e', 4);
  oval(c, m, y + h * 0.77, w * 0.36, h * 0.045, '#fff3c4', 3);
}
