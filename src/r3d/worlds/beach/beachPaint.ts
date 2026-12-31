/** The Beach's things, painted at load onto the stage's sheet: what stands on the sand (palms, huts, deckchair, sandcastle...). All drawn here with the shared sticker kit. */

import { ball, box, INK, oval, paint, poly, rrPath, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

type P = readonly [number, number];

/** Upright stripes inside the current clip. */
export function stripes(c: Ctx, x: number, y: number, w: number, h: number, n: number, cols: readonly string[]): void {
  for (let i = 0; i < n; i++) {
    c.fillStyle = cols[i % cols.length] ?? '#fff';
    c.fillRect(x + (w * i) / n, y, w / n + 0.6, h);
  }
}

const line = (c: Ctx, pts: readonly P[], width: number, col = INK): void => stroke(c, pts, col, width, false);

export function trunk(c: Ctx, x: number, y: number, w: number, h: number): void {
  poly(c, [[x + w * 0.2, y], [x + w * 0.8, y], [x + w, y + h], [x, y + h]], '#c98d57', 0);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = y + (h * i) / n;
    const e = w * (0.3 - 0.22 * (i / n));
    poly(c, [[x + e, t], [x + w - e, t], [x + w - e + w * 0.1, t + h / n], [x + e - w * 0.1, t + h / n]], i % 2 ? '#d79c63' : '#c58850', 3);
  }
}

export function frond(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = y + h * 0.5;
  // Leaflets each side of a rib, the far side paler in the sun, cut to points.
  for (const [d, col] of [[-1, '#7fd061'], [1, '#3fa65a']] as const) {
    const pts: P[] = [[x + 4, m]];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i + 0.55) / n;
      const b = (i + 1) / n;
      const wide = Math.sin(Math.PI * Math.min(1, a * 0.86 + 0.12)) * h * 0.46;
      pts.push([x + w * (a + 0.09), m + d * wide], [x + w * b, m + d * wide * 0.42]);
    }
    pts.push([x + w, m]);
    poly(c, pts, col, 4);
  }
  line(c, [[x + 4, m], [x + w * 0.92, m]], 6, '#e3f3a0');
}

export function nuts(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [i, j] of [[0.3, 0.36], [0.7, 0.4], [0.5, 0.68]] as const) ball(c, x + w * i, y + h * j, h * 0.27, '#8a5a36', 4);
}

/** A striped beach hut's front: gable, door, a little sign of its own. */
function hut(c: Ctx, x: number, y: number, w: number, h: number, cols: readonly [string, string], door: string, sign: number): void {
  const eave = y + h * 0.38;
  c.save();
  c.beginPath();
  c.moveTo(x + w / 2, y);
  c.lineTo(x + w, eave);
  c.lineTo(x + w, y + h);
  c.lineTo(x, y + h);
  c.lineTo(x, eave);
  c.closePath();
  c.clip();
  stripes(c, x, y, w, h, 9, cols);
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0.28)');
  g.addColorStop(1, 'rgba(90,50,90,0.2)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.restore();
  stroke(c, [[x + 3, eave], [x + 3, y + h], [x + w - 3, y + h], [x + w - 3, eave]], INK, 4, false);
  box(c, x + w * 0.3, y + h * 0.5, w * 0.4, h * 0.5, 6, door, 4);
  box(c, x + w * 0.37, y + h * 0.56, w * 0.26, h * 0.15, 4, '#bfe9f5', 3);
  ball(c, x + w * 0.62, y + h * 0.8, 5, '#ffd34d', 2);
  // The bargeboards, white, along the gable.
  stroke(c, [[x + 5, eave + 2], [x + w / 2, y + 9], [x + w - 5, eave + 2]], '#fffdf4', 13);
  const sx = x + w / 2;
  const sy = y + h * 0.33;
  if (sign === 0) ball(c, sx, sy, 15, '#ff8a3d', 3.4);
  else if (sign === 1) star(c, sx, sy, 19, '#ffd34d');
  else oval(c, sx, sy, 20, 12, '#4db3e5', 3.4);
}
export const hutA = (c: Ctx, x: number, y: number, w: number, h: number): void => hut(c, x, y, w, h, ['#ff8fb5', '#fff6ec'], '#3fa7c9', 0);
export const hutB = (c: Ctx, x: number, y: number, w: number, h: number): void => hut(c, x, y, w, h, ['#63cdb6', '#fff6ec'], '#f2705f', 1);
export const hutC = (c: Ctx, x: number, y: number, w: number, h: number): void => hut(c, x, y, w, h, ['#5fa9e6', '#fff6ec'], '#ffc93c', 2);

/** Boards for a hut's side, pale: the set tints them. */
export function hutSide(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#f1ece4';
  c.fillRect(x, y, w, h);
  for (let i = 0; i <= 6; i++) line(c, [[x, y + (h * i) / 6], [x + w, y + (h * i) / 6]], 3, 'rgba(60,40,70,0.4)');
  c.lineWidth = 7;
  c.strokeStyle = INK;
  c.strokeRect(x, y, w, h);
}
export function hutRoof(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#f4efe8';
  c.fillRect(x, y, w, h);
  for (let r = 0; r < 5; r++)
    for (let i = -1; i < 7; i++) {
      c.beginPath();
      c.arc(x + ((i + 0.5 + (r % 2) * 0.5) * w) / 6.5, y + (h * r) / 5, h / 5, 0, Math.PI);
      c.lineWidth = 3;
      c.strokeStyle = 'rgba(60,40,70,0.38)';
      c.stroke();
    }
  c.lineWidth = 8;
  c.strokeStyle = INK;
  c.strokeRect(x, y, w, h);
}

export function star(c: Ctx, cx: number, cy: number, r: number, col: string): void {
  const pts: P[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.5 : r;
    pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
  }
  poly(c, pts, col, 3.4);
}

/** The lifeguard's lookout: a white chair on a ladder, a red ring on it. */
export function lookout(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w * 0.3, y + h * 0.4], [x + w * 0.12, y + h]], '#fffaf0', 11);
  stroke(c, [[x + w * 0.7, y + h * 0.4], [x + w * 0.88, y + h]], '#fffaf0', 11);
  for (const k of [0.55, 0.7, 0.85]) stroke(c, [[x + w * (0.3 - (k - 0.4) * 0.3), y + h * k], [x + w * (0.7 + (k - 0.4) * 0.3), y + h * k]], '#fffaf0', 7);
  box(c, x + w * 0.2, y + h * 0.36, w * 0.6, h * 0.08, 4, '#fffaf0');
  box(c, x + w * 0.26, y + h * 0.14, w * 0.48, h * 0.24, 6, '#fffaf0');
  c.beginPath();
  c.moveTo(x, y + h * 0.13);
  c.quadraticCurveTo(x + w / 2, y - h * 0.09, x + w, y + h * 0.13);
  c.closePath();
  paint(c, x, y, w, h * 0.13, '#f2705f');
  const cx = x + w * 0.5;
  const cy = y + h * 0.27;
  c.lineWidth = 17;
  c.strokeStyle = INK;
  c.beginPath();
  c.arc(cx, cy, 15, 0, 7);
  c.stroke();
  for (let i = 0; i < 8; i++) {
    c.lineWidth = 11;
    c.strokeStyle = i % 2 ? '#fffaf0' : '#f2504a';
    c.beginPath();
    c.arc(cx, cy, 15, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
    c.stroke();
  }
}

/** The windbreak's cloth: broad candy stripes, a hem at the top and the foot. */
export function windbreak(c: Ctx, x: number, y: number, w: number, h: number): void {
  stripes(c, x, y, w, h, 7, ['#f2705f', '#fff4dc', '#ffc93c', '#fff4dc', '#3fb5b0', '#fff4dc', '#f2705f']);
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0.25)');
  g.addColorStop(1, 'rgba(80,40,70,0.28)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  for (const k of [2.5, h - 2.5]) line(c, [[x, y + k], [x + w, y + k]], 5);
}
export function stake(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.2, y, w * 0.6, h, 5, '#d79c63', 4);
}

/** Scenery's deckchair: lime and white, empty, side on, so it is never taken for the gang's Snap. */
export function deckchair(c: Ctx, x: number, y: number, w: number, h: number): void {
  const at = (i: number, j: number): P => [x + w * i, y + h * j];
  stroke(c, [at(0.12, 0.96), at(0.86, 0.12)], '#d9a566', 9);
  stroke(c, [at(0.86, 0.96), at(0.24, 0.5)], '#d9a566', 9);
  c.save();
  c.beginPath();
  c.moveTo(...at(0.86, 0.06));
  c.quadraticCurveTo(...at(0.52, 0.72), ...at(0.14, 0.62));
  c.lineTo(...at(0.2, 0.78));
  c.quadraticCurveTo(...at(0.62, 0.92), ...at(0.98, 0.14));
  c.closePath();
  c.lineWidth = 8;
  c.strokeStyle = INK;
  c.stroke();
  c.clip();
  stripes(c, x, y, w, h, 11, ['#b5dd6b', '#fffaf0']);
  c.restore();
  stroke(c, [at(0.84, 0.08), at(0.98, 0.14)], '#d9a566', 8);
}

/** Scenery's sandcastle: three pails turned out in a ring, one flag; no face, no arms. */
export function sandcastle(c: Ctx, x: number, y: number, w: number, h: number): void {
  const pail = (cx: number, top: number, r: number, foot: number): void => {
    poly(c, [[cx - r, top], [cx + r, top], [cx + r * 1.25, foot], [cx - r * 1.25, foot]], '#eec277');
    for (const k of [-0.7, 0, 0.7]) box(c, cx + k * r - r * 0.2, top - r * 0.3, r * 0.4, r * 0.42, 2, '#f4d08c', 3);
  };
  oval(c, x + w * 0.5, y + h * 0.9, w * 0.5, h * 0.1, '#e2b066');
  pail(x + w * 0.5, y + h * 0.36, w * 0.15, y + h * 0.7);
  pail(x + w * 0.24, y + h * 0.56, w * 0.14, y + h * 0.9);
  pail(x + w * 0.76, y + h * 0.56, w * 0.14, y + h * 0.9);
  box(c, x + w * 0.36, y + h * 0.66, w * 0.28, h * 0.26, 4, '#e9ba6d');
  c.fillStyle = shade('#9c6a3c', 0.8);
  rrPath(c, x + w * 0.44, y + h * 0.74, w * 0.12, h * 0.18, w * 0.06);
  c.fill();
  stroke(c, [[x + w * 0.5, y + h * 0.28], [x + w * 0.5, y + 6]], '#fffaf0', 4);
  poly(c, [[x + w * 0.5, y + 6], [x + w * 0.72, y + h * 0.09], [x + w * 0.5, y + h * 0.17]], '#4db3e5');
  for (const [i, j] of [[0.24, 0.72], [0.76, 0.72], [0.5, 0.52]] as const) oval(c, x + w * i, y + h * j, 9, 7, '#ffb7c9', 2.4);
}

function towel(c: Ctx, x: number, y: number, w: number, h: number, a: string, b: string): void {
  c.save();
  rrPath(c, x, y + 5, w, h - 10, 8);
  c.clip();
  stripes(c, x, y, w, h, 7, [a, b]);
  c.restore();
  rrPath(c, x, y + 5, w, h - 10, 8);
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.stroke();
  for (let i = 1; i < 12; i++) for (const k of [x + 3, x + w - 3]) line(c, [[k - 4, y + 5 + (i * (h - 10)) / 12], [k + 4, y + 5 + (i * (h - 10)) / 12]], 2.4);
}
export const towelA = (c: Ctx, x: number, y: number, w: number, h: number): void => towel(c, x, y, w, h, '#4db3e5', '#fffaf0');
export const towelB = (c: Ctx, x: number, y: number, w: number, h: number): void => towel(c, x, y, w, h, '#b48ae0', '#ffe07a');

export function icebox(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w * 0.16, y + h * 0.36], [x + w * 0.3, y + 6], [x + w * 0.7, y + 6], [x + w * 0.84, y + h * 0.36]], '#dfe8ee', 8);
  box(c, x + w * 0.06, y + h * 0.42, w * 0.88, h * 0.56, 12, '#3fb5b0');
  box(c, x, y + h * 0.28, w, h * 0.2, 10, '#fffaf0');
  star(c, x + w * 0.5, y + h * 0.7, 18, '#ffd34d');
}
export function bucket(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w * 0.86, y + h * 0.95], [x + w * 0.98, y + h * 0.16]], '#ffc93c', 8);
  oval(c, x + w * 0.84, y + h * 0.88, 13, 17, '#ffc93c');
  c.lineWidth = 5;
  c.strokeStyle = INK;
  c.beginPath();
  c.arc(x + w * 0.4, y + h * 0.4, w * 0.33, Math.PI, 0);
  c.stroke();
  poly(c, [[x + 2, y + h * 0.38], [x + w * 0.78, y + h * 0.38], [x + w * 0.66, y + h], [x + w * 0.14, y + h]], '#f2504a');
  oval(c, x + w * 0.4, y + h * 0.39, w * 0.38, h * 0.07, '#ff8a80');
}
export function shells(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [i, j, r, col] of [[0.2, 0.55, 15, '#ffb7c9'], [0.55, 0.35, 11, '#fff0d0'], [0.84, 0.66, 13, '#c9b2ee']] as const) {
    const cx = x + w * i;
    const cy = y + h * j;
    c.beginPath();
    c.moveTo(cx, cy + r);
    c.arc(cx, cy, r, Math.PI * 0.92, Math.PI * 0.08);
    c.closePath();
    paint(c, cx - r, cy - r, r * 2, r * 2, col, 3);
    for (const k of [-0.5, 0, 0.5]) line(c, [[cx, cy + r * 0.8], [cx + k * r, cy - r * 0.6]], 1.6, 'rgba(60,40,70,0.5)');
  }
}
/** Sea oats on a hump of sand: straw, not green, so the shore never reads as a lawn. */
export function tuft(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(5);
  for (let i = 0; i < 13; i++) {
    const a = (i / 12 - 0.5) * 1.5;
    const l = h * (0.55 + r() * 0.4);
    const foot = x + w * (0.35 + (i / 12) * 0.3);
    stroke(c, [[foot, y + h * 0.92], [foot + Math.sin(a) * l * 0.4, y + h * 0.92 - l * 0.6], [foot + Math.sin(a) * l, y + h * 0.92 - l * Math.cos(a) * 0.9]], i % 3 ? '#e3c274' : '#b98f45', 6, i % 3 === 0);
  }
  c.beginPath();
  c.ellipse(x + w * 0.5, y + h, w * 0.46, h * 0.18, 0, Math.PI, 0);
  paint(c, x, y + h * 0.8, w, h * 0.2, '#f1d089', 0);
}
export function prints(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = 'rgba(150,100,60,0.42)';
  for (let i = 0; i < 7; i++) {
    const cx = x + (w * (i + 0.5)) / 7;
    const cy = y + h * (i % 2 ? 0.34 : 0.66);
    c.beginPath();
    c.ellipse(cx, cy, 13, 7, 0.1, 0, Math.PI * 2);
    c.ellipse(cx - 17, cy, 6, 5.4, 0, 0, Math.PI * 2);
    c.fill();
  }
}
