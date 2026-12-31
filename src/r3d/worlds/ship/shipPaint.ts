/** The Pirate Ship's timber, cloth and rope, painted at load onto the stage's sheet with the shared sticker kit. */

import { ball, box, INK, oval, paint, poly, rrPath, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

type P = readonly [number, number];
export const WOOD = '#c98a50';
const DARK = '#7a4b3c';
const ROPE = '#dcb679';
const GOLD = '#ffc93c';
const IRON = '#545a78';

/** A line with no Ink of its own. */
export const line = (c: Ctx, pts: readonly P[], width: number, col = INK): void => stroke(c, pts, col, width, false);

/** Everything drawn by `f`, cut to the current path, with its Ink line put back over it. */
function inside(c: Ctx, f: () => void, width = 7): void {
  c.save();
  c.clip();
  f();
  c.lineWidth = width;
  c.strokeStyle = INK;
  c.stroke();
  c.restore();
}

/** Twisted rope along a line. */
export function rope(c: Ctx, a: P, b: P, w: number): void {
  stroke(c, [a, b], ROPE, w);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(l / (w * 1.1)));
  const [dx, dy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n;
    const [x, y] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    line(c, [[x - dy * w * 0.4 - dx * w * 0.3, y + dx * w * 0.4 - dy * w * 0.3], [x + dy * w * 0.4 + dx * w * 0.3, y - dx * w * 0.4 + dy * w * 0.3]], Math.max(1.4, w * 0.16), '#96683f');
  }
}

function patch(c: Ctx, x: number, y: number, w: number, h: number, col: string, turn: number): void {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  box(c, -w / 2, -h / 2, w, h, 5, col, 3.4);
  for (let i = 0; i < 4; i++) {
    const k = -w / 2 + (w * (i + 0.5)) / 4;
    for (const d of [-1, 1]) line(c, [[k, (d * h) / 2 - 7], [k + 2, (d * h) / 2 + 7]], 3);
    const j = -h / 2 + (h * (i + 0.5)) / 4;
    for (const d of [-1, 1]) line(c, [[(d * w) / 2 - 7, j], [(d * w) / 2 + 7, j + 2]], 3);
  }
  c.restore();
}

/** The big patched sail, cream with its seams, gathered at the head and a little hollow at the foot. */
export function sail(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x + w * 0.03, y + 6);
  for (let i = 0; i < 6; i++) c.quadraticCurveTo(x + w * (0.03 + 0.94 * ((i + 0.5) / 6)), y + 20, x + w * (0.03 + 0.94 * ((i + 1) / 6)), y + 6);
  c.quadraticCurveTo(x + w * 1.0, y + h * 0.5, x + w * 0.985, y + h - 6);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.88, x + w * 0.015, y + h - 6);
  c.quadraticCurveTo(x, y + h * 0.5, x + w * 0.03, y + 6);
  c.closePath();
  inside(c, () => {
    const g = c.createLinearGradient(x, y, x + w, y + h * 0.4);
    g.addColorStop(0, '#f0dcc0');
    g.addColorStop(0.6, '#fff3da');
    g.addColorStop(1, '#ffe9b8');
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    for (let i = 1; i < 6; i++) {
      const u = x + (w * i) / 6;
      const f = c.createLinearGradient(u - 26, 0, u + 26, 0);
      f.addColorStop(0, 'rgba(178,128,112,0)');
      f.addColorStop(0.48, 'rgba(178,128,112,0.34)');
      f.addColorStop(0.52, 'rgba(255,255,246,0.5)');
      f.addColorStop(1, 'rgba(255,255,246,0)');
      c.fillStyle = f;
      c.fillRect(u - 26, y, 52, h);
      line(c, [[u, y], [u - 5, y + h * 0.5], [u, y + h]], 2.6, 'rgba(112,72,80,0.55)');
    }
    const low = c.createLinearGradient(0, y + h * 0.6, 0, y + h);
    low.addColorStop(0, 'rgba(196,132,104,0)');
    low.addColorStop(1, 'rgba(196,132,104,0.34)');
    c.fillStyle = low;
    c.fillRect(x, y + h * 0.6, w, h * 0.4);
    patch(c, x + w * 0.76, y + h * 0.3, 62, 54, '#f3b7a0', 0.12);
    patch(c, x + w * 0.24, y + h * 0.62, 70, 58, '#9fcfd2', -0.1);
    patch(c, x + w * 0.6, y + h * 0.72, 44, 42, '#f5d489', 0.2);
  }, 17);
}

/** The bulwark's inside: a dark rail of posts over painted boards. It meets itself at both ends and at the middle. */
export function wall(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cols = ['#a8603f', '#96543a', '#a35b40', '#8c4d38'];
  for (let i = 0; i < 4; i++) {
    c.fillStyle = cols[i] ?? DARK;
    c.fillRect(x, y + (h * i) / 4, w, h / 4 + 1);
    c.fillStyle = 'rgba(255,214,160,0.3)';
    c.fillRect(x, y + (h * i) / 4 + 2, w, 4);
    line(c, [[x, y + (h * (i + 1)) / 4], [x + w, y + (h * (i + 1)) / 4]], 3.4);
  }
  c.fillStyle = '#e4b04c';
  c.fillRect(x, y + h * 0.31, w, h * 0.12);
  line(c, [[x, y + h * 0.31], [x + w, y + h * 0.31]], 3);
  line(c, [[x, y + h * 0.43], [x + w, y + h * 0.43]], 3);
  for (let i = 0; i <= 4; i++) box(c, x + (w * i) / 4 - 11, y - 8, 22, h + 16, 3, WOOD, 4);
}
export function cap(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = INK;
  c.fillRect(x, y, w, h);
  c.fillStyle = '#e3a968';
  c.fillRect(x, y + 5, w, h - 14);
  c.fillStyle = 'rgba(255,240,204,0.6)';
  c.fillRect(x, y + 6, w, 6);
  c.fillStyle = DARK;
  c.fillRect(x, y + h - 9, w, 5);
}
export function yard(c: Ctx, x: number, y: number, w: number, h: number): void {
  poly(c, [[x + 4, y + h * 0.34], [x + w * 0.2, y + 5], [x + w * 0.8, y + 5], [x + w - 4, y + h * 0.34], [x + w - 4, y + h * 0.66], [x + w * 0.8, y + h - 5], [x + w * 0.2, y + h - 5], [x + 4, y + h * 0.66]], '#b87a48');
  for (const k of [0.1, 0.28, 0.46, 0.5, 0.54, 0.72, 0.9]) rope(c, [x + w * k, y + 5], [x + w * k, y + h - 5], 9);
}

/** One length of mast: round, lit from the right, an iron band and a binding of rope. It meets itself top and bottom. */
export function mast(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = INK;
  c.fillRect(x, y, w, h);
  const g = c.createLinearGradient(x, 0, x + w, 0);
  for (const [k, col] of [[0, '#7d4a3a'], [0.35, '#b87a48'], [0.72, '#e8ae6a'], [1, '#c08348']] as const) g.addColorStop(k, col);
  c.fillStyle = g;
  c.fillRect(x + 5, y, w - 10, h);
  const r = seeded(9);
  for (let i = 0; i < 9; i++) {
    const u = x + 12 + r() * (w - 24);
    const v = y + r() * h * 0.7;
    line(c, [[u, v], [u + 3, v + 30 + r() * 50]], 2.4, 'rgba(92,50,52,0.5)');
  }
  for (let i = 0; i < 5; i++) rope(c, [x + 2, y + h * 0.2 + i * 13], [x + w - 2, y + h * 0.2 + i * 13 + 4], 11);
  box(c, x + 1, y + h * 0.72, w - 2, 22, 3, IRON, 4);
  for (const k of [0.25, 0.5, 0.75]) ball(c, x + w * k, y + h * 0.72 + 11, 3.6, '#a7aecb', 1.6);
}

/** The rope ladder, narrow at the head: the set pulls it to its mast. */
export function shroud(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (let i = 1; i < 9; i++) {
    const v = y + (h * (i + 0.2)) / 9;
    rope(c, [x + 10, v], [x + w - 10, v], 7);
  }
  for (let i = 0; i < 4; i++) {
    const u = x + 10 + ((w - 20) * i) / 3;
    rope(c, [u, y], [u, y + h - 14], 9);
    oval(c, u, y + h - 13, 13, 11, DARK, 3.4);
    oval(c, u, y + h - 13, 4, 4, ROPE, 2);
  }
}

/** The crow's nest: a tub of staves with a hoop, a spyglass left on its rim. */
export function nest(c: Ctx, x: number, y: number, w: number, h: number): void {
  oval(c, x + w * 0.5, y + h * 0.3, w * 0.48, h * 0.13, '#5d3732');
  c.beginPath();
  c.moveTo(x + w * 0.02, y + h * 0.3);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.56, x + w * 0.98, y + h * 0.3);
  c.lineTo(x + w * 0.8, y + h * 0.88);
  c.quadraticCurveTo(x + w * 0.5, y + h * 1.04, x + w * 0.2, y + h * 0.88);
  c.closePath();
  inside(c, () => {
    for (let i = 0; i < 9; i++) {
      c.fillStyle = i % 2 ? '#c98a50' : '#b5753f';
      c.fillRect(x + (w * i) / 9, y, w / 9 + 1, h);
      line(c, [[x + (w * i) / 9, y], [x + w * (0.12 + (i / 9) * 0.76), y + h]], 3);
    }
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, 'rgba(70,30,60,0.42)');
    g.addColorStop(0.7, 'rgba(70,30,60,0)');
    g.addColorStop(1, 'rgba(255,214,140,0.34)');
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
  });
  c.beginPath();
  c.moveTo(x + w * 0.09, y + h * 0.56);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.82, x + w * 0.91, y + h * 0.56);
  c.lineWidth = 15;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = 8;
  c.strokeStyle = GOLD;
  c.stroke();
  stroke(c, [[x + w * 0.62, y + h * 0.34], [x + w * 0.84, y + h * 0.12]], '#e0a13c', 13);
  stroke(c, [[x + w * 0.79, y + h * 0.17], [x + w * 0.88, y + h * 0.08]], '#ffe07a', 17);
}

/** A long swallow-tailed pennant, pink with a gold star. */
export function pennant(c: Ctx, x: number, y: number, w: number, h: number): void {
  poly(c, [[x + 4, y + 6], [x + w - 6, y + h * 0.26], [x + w * 0.8, y + h * 0.5], [x + w - 6, y + h * 0.74], [x + 4, y + h - 6]], '#ff6ba8', 5);
  poly(c, [[x + 7, y + h * 0.38], [x + w * 0.84, y + h * 0.45], [x + w * 0.84, y + h * 0.55], [x + 7, y + h * 0.62]], '#fff3da', 0);
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    const r = i % 2 ? 13 : 29;
    c.lineTo(x + w * 0.25 + Math.cos(a) * r, y + h * 0.5 + Math.sin(a) * r);
  }
  c.closePath();
  paint(c, x + w * 0.1, y + h * 0.2, 60, 60, GOLD, 4);
}

/** Four flags on their string: pink, gold, blue, gold. It runs on from piece to piece. */
export function flags(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cols = ['#ff6ba8', GOLD, '#4db3e5', '#ffe2a0'];
  for (let i = 0; i < 4; i++) {
    const u = x + (w * i) / 4;
    poly(c, [[u + 14, y + 9], [u + w / 4 - 14, y + 9], [u + w / 8, y + h - 6]], cols[i] ?? GOLD, 5);
  }
  line(c, [[x, y + 8], [x + w, y + 8]], 12);
  line(c, [[x, y + 8], [x + w, y + 8]], 6, ROPE);
}
export const cord = (c: Ctx, x: number, y: number, w: number, h: number): void => rope(c, [x - 10, y + h / 2], [x + w + 10, y + h / 2], h * 0.6);

/** The bowsprit, seen along its length: it narrows as it goes out over the sea, with its stay. */
export function bowsprit(c: Ctx, x: number, y: number, w: number, h: number): void {
  poly(c, [[x + w * 0.42, y + 6], [x + w * 0.58, y + 6], [x + w * 0.72, y + h - 4], [x + w * 0.28, y + h - 4]], '#c98a50', 5);
  for (const k of [0.24, 0.54, 0.8]) rope(c, [x + w * (0.4 - k * 0.1), y + h * k], [x + w * (0.6 + k * 0.1), y + h * k], 9);
  ball(c, x + w * 0.5, y + 13, 12, GOLD, 4);
}

/** A hatch: a frame round a grating. */
export function grate(c: Ctx, x: number, y: number, w: number, h: number): void {
  rrPath(c, x, y, w, h, 8);
  paint(c, x, y, w, h, '#a8683f', 5);
  c.fillStyle = '#3a2338';
  c.fillRect(x + 18, y + 14, w - 36, h - 28);
  for (let i = 0; i <= 7; i++) line(c, [[x + 18 + ((w - 36) * i) / 7, y + 14], [x + 18 + ((w - 36) * i) / 7, y + h - 14]], 9, '#c98a50');
  for (let i = 0; i <= 4; i++) line(c, [[x + 18, y + 14 + ((h - 28) * i) / 4], [x + w - 18, y + 14 + ((h - 28) * i) / 4]], 9, '#d99c5e');
  rrPath(c, x + 16, y + 12, w - 32, h - 24, 4);
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.stroke();
}

/** A chart left on the deck: an island, a dotted way, a cross. */
export function chart(c: Ctx, x: number, y: number, w: number, h: number): void {
  poly(c, [[x + 8, y + 10], [x + w * 0.4, y + 4], [x + w - 6, y + 12], [x + w - 12, y + h * 0.6], [x + w - 4, y + h - 8], [x + w * 0.5, y + h - 12], [x + 4, y + h - 6], [x + 12, y + h * 0.5]], '#f7dfae', 4);
  poly(c, [[x + w * 0.5, y + h * 0.3], [x + w * 0.74, y + h * 0.22], [x + w * 0.86, y + h * 0.48], [x + w * 0.66, y + h * 0.72], [x + w * 0.48, y + h * 0.56]], '#9ccf9a', 3);
  for (let i = 0; i < 6; i++) line(c, [[x + w * (0.12 + i * 0.075), y + h * (0.74 - Math.sin(i * 0.8) * 0.2)], [x + w * (0.15 + i * 0.075), y + h * (0.72 - Math.sin(i * 0.8 + 0.3) * 0.2)]], 5, '#8a5a36');
  line(c, [[x + w * 0.6, y + h * 0.38], [x + w * 0.74, y + h * 0.56]], 8, '#e8343c');
  line(c, [[x + w * 0.74, y + h * 0.38], [x + w * 0.6, y + h * 0.56]], 8, '#e8343c');
}

/** Dark iron, for the guns. */
export const iron = (k: number): string => shade(IRON, k);
