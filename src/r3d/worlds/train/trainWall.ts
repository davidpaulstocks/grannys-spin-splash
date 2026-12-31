/** What the carriage itself is made of, painted: one bay of its wall (panels, window, curtains, lamp), a seat's end, the table and the laden rack. */

import { INK, LINE, ball, box, glow, oval, paint, poly, rrPath, shade, stroke, type Ctx } from '../toyshop/toyDraw';
import { BAY, SEAT } from './train.data';

const WOOD = '#c98144';
const WOOD_LT = '#e0a062';
const WOOD_DK = '#9c5a2e';
const BRASS = '#f0bd4c';
const CREAM = '#fbecc9';

/** The grain of a run of wood. */
function grain(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = 'rgba(92,44,20,0.16)';
  for (let i = 0; i < h / 11; i++) c.fillRect(x + ((i * 37) % 30), y + 5 + i * 11, w - ((i * 53) % 60), 2);
}

/** A sunk wooden panel. */
function panel(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 7, WOOD_LT, LINE * 0.7);
  box(c, x + 9, y + 9, w - 18, h - 18, 5, WOOD, LINE * 0.5);
  grain(c, x + 14, y + 12, w - 28, h - 24);
}

/** One bay, `w` across and `h` tall, its floor at the foot. The glass is cut out before the curtains and bars go over it. */
export function bay(c: Ctx, w: number, h: number): void {
  const Y = (v: number): number => h - v * w;
  // The ceiling's curve, then the cream wall.
  const wall = c.createLinearGradient(0, 0, 0, Y(BAY.rail));
  wall.addColorStop(0, '#d9b787');
  wall.addColorStop(0.25, '#f5dfb6');
  wall.addColorStop(1, CREAM);
  c.fillStyle = wall;
  c.fillRect(0, 0, w, h);
  for (const x of [0, w]) {
    c.fillStyle = WOOD_LT;
    c.fillRect(x - 15, 0, 30, h);
    c.fillStyle = 'rgba(80,38,24,0.55)';
    c.fillRect(x - 17, 0, 3, h);
    c.fillRect(x + 14, 0, 3, h);
  }
  // The wood under the windows.
  c.fillStyle = WOOD_DK;
  c.fillRect(0, Y(BAY.rail), w, h - Y(BAY.rail));
  for (const [a, b] of [[0.03, 0.24], [0.27, 0.73], [0.76, 0.97]] as const)
    panel(c, a * w, Y(BAY.rail - 0.025), (b - a) * w, (BAY.rail - 0.05) * w);
  c.fillStyle = '#6f3a24';
  c.fillRect(0, h - 12, w, 12);
  box(c, -9, Y(BAY.rail + 0.012), w + 18, 13, 2, WOOD_LT, LINE * 0.8);
  // The window: a wooden frame, a brass bead, the glass.
  const g = BAY.glass;
  const [gx, gy, gw, gh] = [g.x0 * w, Y(g.y1), (g.x1 - g.x0) * w, (g.y1 - g.y0) * w];
  box(c, gx - 22, gy - 20, gw + 44, gh + 40, 16, WOOD);
  grain(c, gx - 10, gy - 16, gw + 20, 12);
  box(c, gx - 7, gy - 7, gw + 14, gh + 14, 9, BRASS, LINE * 0.8);
  c.save();
  rrPath(c, gx, gy, gw, gh, 6);
  c.clip();
  c.clearRect(gx, gy, gw, gh);
  c.restore();
  c.save();
  rrPath(c, gx, gy, gw, gh, 6);
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  c.clip();
  // The top light, a bar across, and the shine.
  c.fillStyle = 'rgba(255,255,255,0.2)';
  for (const [a, b] of [[0.5, 0.62], [0.66, 0.7]] as const) {
    c.beginPath();
    c.moveTo(gx + gw * a, gy);
    c.lineTo(gx + gw * b, gy);
    c.lineTo(gx + gw * (b - 0.22), gy + gh);
    c.lineTo(gx + gw * (a - 0.22), gy + gh);
    c.fill();
  }
  box(c, gx - 5, gy + gh * 0.24, gw + 10, 9, 0, BRASS, LINE * 0.7);
  curtain(c, gx - 6, gy - 6, gw * 0.18, gh + 12, 1);
  curtain(c, gx + gw + 6, gy - 6, gw * 0.18, gh + 12, -1);
  c.restore();
  // The pelmet, scalloped, on a brass rail.
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.arc(gx - 4 + ((i + 0.5) * (gw + 8)) / 9, gy + 2, (gw + 8) / 18, 0, Math.PI);
    c.closePath();
    paint(c, gx, gy - 4, gw, 26, i % 2 ? '#e4506e' : '#f06f88', LINE * 0.6);
  }
  box(c, gx - 16, gy - 12, gw + 32, 11, 5, BRASS, LINE * 0.8);
  // The sill.
  box(c, gx - 26, gy + gh + 6, gw + 52, 15, 5, WOOD_LT, LINE * 0.8);
  // Half a lamp at each side, so two bays make a whole one.
  for (const x of [0, w]) lamp(c, x, Y(0.505), w * 0.032);
}

function curtain(c: Ctx, x: number, y: number, w: number, h: number, way: number): void {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + way * w * 1.5, y);
  c.quadraticCurveTo(x + way * w * 1.35, y + h * 0.5, x + way * w * 0.45, y + h * 0.64);
  c.quadraticCurveTo(x + way * w * 0.95, y + h * 0.8, x + way * w * 0.9, y + h);
  c.lineTo(x, y + h);
  c.closePath();
  paint(c, Math.min(x, x + way * w), y, w, h, '#e9607c');
  c.strokeStyle = 'rgba(110,20,50,0.4)';
  c.lineWidth = 3;
  for (const k of [0.35, 0.75]) {
    c.beginPath();
    c.moveTo(x + way * w * k * 1.3, y);
    c.quadraticCurveTo(x + way * w * k * 1.1, y + h * 0.45, x + way * w * k * 0.45, y + h * 0.63);
    c.quadraticCurveTo(x + way * w * k * 0.9, y + h * 0.8, x + way * w * k * 0.8, y + h);
    c.stroke();
  }
  stroke(c, [[x, y + h * 0.63], [x + way * w * 0.55, y + h * 0.645]], BRASS, 6);
}

/** A brass bracket and a tulip of frosted glass. */
function lamp(c: Ctx, x: number, y: number, r: number): void {
  glow(c, x, y, r * 3.4, '255,214,130', 0.7);
  stroke(c, [[x, y + r * 3], [x, y + r * 1.1]], BRASS, r * 0.4);
  ball(c, x, y + r * 3.1, r * 0.6, BRASS, LINE * 0.7);
  poly(c, [[x - r * 0.62, y + r * 1.15], [x + r * 0.62, y + r * 1.15], [x + r * 1.25, y - r * 1.05], [x - r * 1.25, y - r * 1.05]], '#fff2c4', LINE * 0.8);
  oval(c, x, y - r * 1.05, r * 1.25, r * 0.3, '#ffe28a', LINE * 0.7);
}

/** A seat's end, facing right: a winged back, a buttoned side, a cushion's roll and a wooden box. */
export function seatEnd(c: Ctx, x: number, y: number, w: number, h: number, col: string): void {
  const X = (v: number): number => x + (v / SEAT.wide) * w;
  const Y = (v: number): number => y + h - (v / SEAT.high) * h;
  box(c, X(0.012), Y(0.075), X(0.19) - X(0.012), y + h - Y(0.075), 5, WOOD);
  grain(c, X(0.02), Y(0.07), X(0.165) - X(0.02), h * 0.13);
  box(c, X(0.03), Y(0.052), X(0.17) - X(0.03), h * 0.075, 4, WOOD_LT, LINE * 0.6);
  // The cushion.
  box(c, X(0.008), Y(0.142), X(0.21) - X(0.008), h * 0.155, 16, shade(col, 0.9));
  // The wing.
  c.beginPath();
  c.moveTo(X(0.004), Y(0.075));
  c.lineTo(X(0.004), Y(0.41));
  c.quadraticCurveTo(X(0.008), Y(0.447), X(0.05), Y(0.44));
  c.quadraticCurveTo(X(0.128), Y(0.43), X(0.118), Y(0.34));
  c.quadraticCurveTo(X(0.108), Y(0.27), X(0.075), Y(0.235));
  c.quadraticCurveTo(X(0.13), Y(0.215), X(0.165), Y(0.21));
  c.quadraticCurveTo(X(0.19), Y(0.2), X(0.185), Y(0.165));
  c.lineTo(X(0.17), Y(0.075));
  c.closePath();
  paint(c, x, y, w * 0.8, h, col);
  c.lineWidth = 3;
  c.strokeStyle = shade(col, 1.45);
  c.beginPath();
  c.moveTo(X(0.02), Y(0.1));
  c.lineTo(X(0.02), Y(0.405));
  c.quadraticCurveTo(X(0.05), Y(0.432), X(0.085), Y(0.4));
  c.stroke();
  for (const [u, v] of [[0.05, 0.36], [0.085, 0.33], [0.05, 0.29], [0.05, 0.2], [0.1, 0.17], [0.05, 0.13]] as const)
    ball(c, X(u), Y(v), 4.4, shade(col, 0.72), 1.6);
  // A white cloth over the head.
  poly(c, [[X(0.012), Y(0.442)], [X(0.075), Y(0.446)], [X(0.088), Y(0.385)], [X(0.066), Y(0.374)], [X(0.044), Y(0.386)], [X(0.024), Y(0.374)], [X(0.01), Y(0.388)]], '#fffaf0', LINE * 0.8);
  box(c, X(0.075), Y(0.232), X(0.19) - X(0.075), 13, 6, WOOD_LT, LINE * 0.8);
}

/** The little table under the window: a cloth, two cups and a slice of cake. */
export function table(c: Ctx, x: number, y: number, w: number, h: number): void {
  const top = y + h * 0.36;
  box(c, x + w * 0.44, top, w * 0.12, h * 0.6, 4, WOOD);
  box(c, x + w * 0.32, y + h * 0.93, w * 0.36, h * 0.07, 5, WOOD_DK);
  poly(c, [[x + w * 0.1, top], [x + w * 0.9, top], [x + w * 0.86, top + h * 0.27], [x + w * 0.7, top + h * 0.18], [x + w * 0.5, top + h * 0.3], [x + w * 0.3, top + h * 0.18], [x + w * 0.14, top + h * 0.27]], '#fffaf0');
  box(c, x + w * 0.05, top - 7, w * 0.9, 14, 6, '#fff3dc');
  for (const u of [0.24, 0.78]) {
    oval(c, x + w * u, top - 8, 24, 5, '#dff0fa', LINE * 0.7);
    poly(c, [[x + w * u - 16, top - 30], [x + w * u + 16, top - 30], [x + w * u + 10, top - 9], [x + w * u - 10, top - 9]], '#8fd0ee', LINE * 0.8);
  }
  poly(c, [[x + w * 0.42, top - 8], [x + w * 0.62, top - 8], [x + w * 0.62, top - 38]], '#f7a7be', LINE * 0.8);
  ball(c, x + w * 0.6, top - 42, 7, '#e0384e', LINE * 0.7);
}

interface Case {
  readonly u: number;
  readonly w: number;
  readonly h: number;
  readonly col: string;
  readonly strap: string;
  readonly round?: boolean;
}
const LOADS: readonly (readonly Case[])[] = [
  [
    { u: 0.17, w: 0.24, h: 0.6, col: '#a8623a', strap: '#f0bd4c' },
    { u: 0.43, w: 0.2, h: 0.46, col: '#ef7fa6', strap: '#fff1d6' },
    { u: 0.62, w: 0.13, h: 0.4, col: '#fbe3a4', strap: '#e4506e', round: true },
    { u: 0.82, w: 0.21, h: 0.66, col: '#4f9fd6', strap: '#7a4a2c' },
  ],
  [
    { u: 0.16, w: 0.22, h: 0.5, col: '#54b98d', strap: '#7a4a2c' },
    { u: 0.4, w: 0.23, h: 0.68, col: '#e98a3e', strap: '#7a4a2c' },
    { u: 0.63, w: 0.18, h: 0.42, col: '#8d7ad2', strap: '#f0bd4c' },
    { u: 0.83, w: 0.15, h: 0.5, col: '#f7a7be', strap: '#fffaf0', round: true },
  ],
];

/** A stretch of the brass rack with its cases. */
export function rack(c: Ctx, x: number, y: number, w: number, h: number, load: number): void {
  const shelf = y + h * 0.8;
  for (const k of LOADS[load] ?? []) {
    const [cw, ch] = [k.w * w, k.h * h];
    const [cx, cy] = [x + k.u * w - cw / 2, shelf - ch + 3];
    stroke(c, [[cx + cw * 0.38, cy + 2], [cx + cw * 0.42, cy - 11], [cx + cw * 0.58, cy - 11], [cx + cw * 0.62, cy + 2]], k.strap, 5);
    box(c, cx, cy, cw, ch, k.round ? 26 : 9, k.col);
    for (const u of [0.22, 0.74]) {
      c.fillStyle = k.strap;
      c.fillRect(cx + cw * u, cy + 2, cw * 0.07, ch - 4);
    }
    box(c, cx + cw * 0.43, cy + ch * 0.16, cw * 0.16, ch * 0.2, 3, BRASS, LINE * 0.6);
    // A sticker from somewhere.
    ball(c, cx + cw * 0.52, cy + ch * 0.66, Math.min(cw, ch) * 0.12, '#fff3dc', LINE * 0.5);
  }
  for (let i = 0; i < 16; i++) stroke(c, [[x + ((i + 0.5) * w) / 16, shelf], [x + ((i + 0.5) * w) / 16, shelf + h * 0.13]], BRASS, 3);
  box(c, x - 8, shelf - 4, w + 16, 11, 5, BRASS);
  box(c, x - 8, shelf + h * 0.12, w + 16, 9, 4, '#d99a34');
}
