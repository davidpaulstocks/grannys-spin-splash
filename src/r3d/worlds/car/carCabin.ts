/** Paints what is fixed in the cabin: the front seats seen from behind, and what is set in the dashboard. No word on any of it. */

import { INK, ball, box, glow, oval, poly, rrPath, shade, stroke, type Ctx } from '../toyshop/toyDraw';

const CREAM = '#fbe9c8';
const CORAL = '#ee7f57';
const DENIM = '#5b74b4';
const NAVY = '#33426f';
const CHROME = '#c9d3e4';

/** A row of stitches. */
function stitch(c: Ctx, pts: readonly (readonly [number, number])[], col = CREAM): void {
  c.save();
  c.setLineDash([8, 6]);
  stroke(c, pts, col, 2.4, false);
  c.restore();
}

/** A front seat from behind: headrest on two chrome posts, a padded back with piping, a stretchy pocket with things in it. */
function seat(c: Ctx, x: number, y: number, w: number, h: number, col: string, trim: string, things: (c: Ctx, x: number, y: number, w: number) => void): void {
  const head = h * 0.27;
  for (const k of [0.4, 0.6]) box(c, x + w * k - 6, y + head * 0.6, 12, head * 0.62, 3, CHROME);
  box(c, x + w * 0.22, y + 2, w * 0.56, head * 0.72, 26, col);
  stitch(c, [[x + w * 0.29, y + head * 0.56], [x + w * 0.71, y + head * 0.56]], trim);
  const top = y + head;
  const low = y + h;
  // The back: wide shoulders, a little waist.
  c.beginPath();
  c.moveTo(x + 6, low - 6);
  c.bezierCurveTo(x - 2, low - h * 0.3, x + 10, top + h * 0.24, x + w * 0.08, top + 26);
  c.quadraticCurveTo(x + w * 0.12, top, x + w * 0.26, top);
  c.lineTo(x + w * 0.74, top);
  c.quadraticCurveTo(x + w * 0.88, top, x + w * 0.92, top + 26);
  c.bezierCurveTo(x + w - 10, top + h * 0.24, x + w + 2, low - h * 0.3, x + w - 6, low - 6);
  c.closePath();
  const g = c.createLinearGradient(x, top, x + w, low);
  g.addColorStop(0, shade(col, 1.22));
  g.addColorStop(0.5, col);
  g.addColorStop(1, shade(col, 0.72));
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.stroke();
  stroke(c, [[x + w * 0.17, top + 20], [x + w * 0.13, top + h * 0.3], [x + w * 0.1, low - 18]], trim, 4, false);
  stroke(c, [[x + w * 0.83, top + 20], [x + w * 0.87, top + h * 0.3], [x + w * 0.9, low - 18]], trim, 4, false);
  // The pocket, with what sticks out of it behind its elastic.
  const py = top + (low - top) * 0.46;
  things(c, x + w * 0.2, py, w * 0.6);
  rrPath(c, x + w * 0.17, py, w * 0.66, (low - top) * 0.42, 14);
  c.fillStyle = shade(col, 0.82);
  c.fill();
  c.lineWidth = 3.4;
  c.strokeStyle = INK;
  c.stroke();
  for (let i = 1; i < 9; i++) stroke(c, [[x + w * (0.17 + 0.0733 * i), py + 10], [x + w * (0.17 + 0.0733 * i), py + 26]], 'rgba(47,35,66,0.35)', 2.4, false);
  box(c, x + w * 0.16, py - 4, w * 0.68, 14, 7, trim, 3);
}

/** The driver's: a folded road map and a bag of sweets in the pocket. */
export const seatLeft = (c: Ctx, x: number, y: number, w: number, h: number): void =>
  seat(c, x, y, w, h, CORAL, CREAM, (q, px, py, pw) => {
    q.save();
    q.translate(px + pw * 0.3, py + 10);
    q.rotate(-0.1);
    box(q, -34, -62, 68, 90, 4, '#f7edcf');
    stroke(q, [[-26, -40], [-8, -52], [6, -34], [26, -46]], '#e2574c', 4, false);
    stroke(q, [[-26, -16], [0, -26], [26, -14]], '#5aa7d6', 4, false);
    q.restore();
    q.save();
    q.translate(px + pw * 0.76, py + 8);
    q.rotate(0.14);
    box(q, -26, -46, 52, 80, 8, '#f6c445');
    for (const [a, b, col] of [[-10, -26, '#ee5d7a'], [10, -20, '#6cc3a2'], [0, -34, '#ffffff']] as const) ball(q, a, b, 7, col, 2);
    q.restore();
  });

/** The passenger's: a comic and a woolly hat. */
export const seatRight = (c: Ctx, x: number, y: number, w: number, h: number): void =>
  seat(c, x, y, w, h, CORAL, CREAM, (q, px, py, pw) => {
    q.save();
    q.translate(px + pw * 0.68, py + 8);
    q.rotate(0.09);
    box(q, -36, -60, 72, 90, 4, '#7fc7e8');
    poly(q, [[0, -54], [7, -40], [22, -42], [12, -30], [20, -16], [4, -20], [-8, -10], [-8, -26], [-22, -32], [-8, -38]], '#ffd24a', 2.6);
    q.restore();
    oval(q, px + pw * 0.24, py - 4, 34, 32, '#7a5fc0');
    ball(q, px + pw * 0.24, py - 40, 12, CREAM);
    box(q, px + pw * 0.24 - 38, py - 6, 76, 18, 8, '#a58be0');
  });

/** The dials behind the wheel: a speed, a fuel, and a little lit panel. */
export function gauges(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x + 4, y + h - 2);
  c.quadraticCurveTo(x + 6, y + 6, x + w * 0.3, y + 3);
  c.lineTo(x + w * 0.7, y + 3);
  c.quadraticCurveTo(x + w - 6, y + 6, x + w - 4, y + h - 2);
  c.closePath();
  c.fillStyle = NAVY;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.stroke();
  const dial = (cx: number, r: number, turn: number, ring: string): void => {
    ball(c, cx, y + h * 0.56, r, CREAM);
    c.lineWidth = 5;
    c.strokeStyle = ring;
    c.beginPath();
    c.arc(cx, y + h * 0.56, r * 0.76, Math.PI * 0.8, Math.PI * 2.2);
    c.stroke();
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * (0.8 + (1.4 * i) / 6);
      stroke(c, [[cx + Math.cos(a) * r * 0.62, y + h * 0.56 + Math.sin(a) * r * 0.62], [cx + Math.cos(a) * r * 0.84, y + h * 0.56 + Math.sin(a) * r * 0.84]], INK, 2.4, false);
    }
    stroke(c, [[cx, y + h * 0.56], [cx + Math.cos(turn) * r * 0.66, y + h * 0.56 + Math.sin(turn) * r * 0.66]], '#e2473c', 4, false);
    ball(c, cx, y + h * 0.56, 6, INK, 0);
  };
  dial(x + w * 0.27, h * 0.36, -0.7, '#58b58e');
  dial(x + w * 0.73, h * 0.36, -2, '#f0a23a');
  box(c, x + w * 0.44, y + h * 0.42, w * 0.12, h * 0.3, 5, '#ffe48a', 2.6);
}

/** The stack in the middle: two vents, a radio with its lit window and knobs, three switches. */
export function radio(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 18, '#3f5088');
  box(c, x + w * 0.08, y + h * 0.1, w * 0.84, h * 0.32, 8, INK, 0);
  box(c, x + w * 0.1, y + h * 0.12, w * 0.8, h * 0.27, 6, '#ffd98a', 0);
  glow(c, x + w * 0.4, y + h * 0.25, w * 0.4, '255,250,220', 0.8);
  for (let i = 0; i < 11; i++) stroke(c, [[x + w * (0.17 + i * 0.066), y + h * 0.17], [x + w * (0.17 + i * 0.066), y + h * (i % 5 ? 0.22 : 0.27)]], '#8a5a34', 2.6, false);
  stroke(c, [[x + w * 0.62, y + h * 0.14], [x + w * 0.62, y + h * 0.37]], '#e2473c', 4, false);
  for (const k of [0.17, 0.83]) {
    ball(c, x + w * k, y + h * 0.62, h * 0.12, CHROME);
    stroke(c, [[x + w * k, y + h * 0.62], [x + w * k + 8, y + h * 0.54]], INK, 3.4, false);
  }
  for (let i = 0; i < 4; i++) box(c, x + w * (0.31 + i * 0.1), y + h * 0.53, w * 0.08, h * 0.17, 4, [CORAL, CREAM, '#6cc3a2', CREAM][i] ?? CREAM, 2.6);
  box(c, x + w * 0.2, y + h * 0.8, w * 0.6, h * 0.1, 5, INK, 0);
  box(c, x + w * 0.62, y + h * 0.76, w * 0.13, h * 0.1, 3, '#f6c445', 2.4);
}

/** An air vent, its slats open. */
export function vent(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 14, CHROME);
  box(c, x + 9, y + 9, w - 18, h - 18, 8, INK, 0);
  for (let i = 0; i < 4; i++) box(c, x + 13, y + 13 + i * ((h - 26) / 4), w - 26, 8, 3, '#7d8db8', 0);
  box(c, x + w * 0.46, y + 11, 12, h - 22, 4, CREAM, 2.4);
}

/** The glovebox: a padded lid with a chrome catch, and a strip of old stickers. */
export function glove(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 16, '#4d61a0');
  stitch(c, [[x + 16, y + 16], [x + w - 16, y + 16], [x + w - 16, y + h - 16], [x + 16, y + h - 16], [x + 16, y + 16]]);
  box(c, x + w * 0.42, y + h * 0.26, w * 0.16, h * 0.2, 6, CHROME);
  oval(c, x + w * 0.2, y + h * 0.56, 26, 26, '#f6c445', 2.6);
  poly(c, [[x + w * 0.2, y + h * 0.4], [x + w * 0.2 + 16, y + h * 0.68], [x + w * 0.2 - 16, y + h * 0.68]], '#6cc3a2', 2.4);
  box(c, x + w * 0.74, y + h * 0.42, 52, 34, 6, '#ee7fa0', 2.6);
  ball(c, x + w * 0.74 + 26, y + h * 0.42 + 17, 9, CREAM, 2);
}

/** The front of the box between the seats: a lid with a lip, and a tray. */
export function consoleFront(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 14, DENIM);
  box(c, x - 1, y, w + 2, h * 0.24, 10, CREAM);
  box(c, x + w * 0.16, y + h * 0.42, w * 0.68, h * 0.4, 10, NAVY);
  box(c, x + w * 0.24, y + h * 0.5, w * 0.24, h * 0.24, 4, '#ee5d7a', 2.6);
  ball(c, x + w * 0.66, y + h * 0.62, h * 0.12, '#f6c445', 2.6);
}

/** The gear stick in its gaiter. */
export function gear(c: Ctx, x: number, y: number, w: number, h: number): void {
  poly(c, [[x + w * 0.36, y + h * 0.56], [x + w * 0.64, y + h * 0.56], [x + w * 0.96, y + h], [x + w * 0.04, y + h]], NAVY);
  for (const k of [0.68, 0.8, 0.91]) stroke(c, [[x + w * (0.62 - k * 0.45), y + h * k], [x + w * (0.38 + k * 0.45), y + h * k]], '#6f82bd', 4, false);
  box(c, x + w * 0.42, y + h * 0.24, w * 0.16, h * 0.36, 4, CHROME);
  ball(c, x + w * 0.5, y + h * 0.2, w * 0.36, CORAL);
}
