/** The small brush the Kitchen's pictures are painted with at load: rounded shapes with a lit top left, a darker foot, a bright streak and one Ink line. */

import { KC } from '../kitchen.data';

export type C = CanvasRenderingContext2D;
export type Dice = () => number;
export type Box = readonly [number, number, number, number];

/** A colour `k` of the way from `a` toward `b` (hex in, hex out). */
export function mixHex(a: string, b: string, k: number): string {
  const p = (h: string, i: number): number => parseInt(h.slice(i, i + 2), 16);
  const m = (i: number): string =>
    Math.round(p(a, i) + (p(b, i) - p(a, i)) * k)
      .toString(16)
      .padStart(2, '0');
  return `#${m(1)}${m(3)}${m(5)}`;
}
export const lighter = (h: string, k = 0.3): string => mixHex(h, '#ffffff', k);
export const darker = (h: string, k = 0.25): string => mixHex(h, '#1f2138', k);

/** A rounded rectangle path. */
export function rrect(x: number, y: number, w: number, h: number, r: number): Path2D {
  const p = new Path2D();
  const q = Math.min(r, w / 2, h / 2);
  p.moveTo(x + q, y);
  p.arcTo(x + w, y, x + w, y + h, q);
  p.arcTo(x + w, y + h, x, y + h, q);
  p.arcTo(x, y + h, x, y, q);
  p.arcTo(x, y, x + w, y, q);
  p.closePath();
  return p;
}

export function ellipse(cx: number, cy: number, rx: number, ry: number): Path2D {
  const p = new Path2D();
  p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  return p;
}

/** A path through points, closed, with its corners rounded. */
export function poly(pts: readonly (readonly [number, number])[], round = 0): Path2D {
  const p = new Path2D();
  const n = pts.length;
  if (round <= 0) {
    pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
    return p;
  }
  for (let i = 0; i < n; i++) {
    const [x0, y0] = pts[(i + n - 1) % n] as [number, number];
    const [x1, y1] = pts[i] as [number, number];
    const [x2, y2] = pts[(i + 1) % n] as [number, number];
    const a = Math.hypot(x1 - x0, y1 - y0);
    const b = Math.hypot(x2 - x1, y2 - y1);
    const ka = Math.min(round, a / 2) / a;
    const kb = Math.min(round, b / 2) / b;
    const sx = x1 + (x0 - x1) * ka;
    const sy = y1 + (y0 - y1) * ka;
    if (i === 0) p.moveTo(sx, sy);
    else p.lineTo(sx, sy);
    p.quadraticCurveTo(x1, y1, x1 + (x2 - x1) * kb, y1 + (y2 - y1) * kb);
  }
  p.closePath();
  return p;
}

/** Fills `path` as lit paper (light top left, dark foot) inside `box`, then draws its Ink line. */
export function solid(c: C, path: Path2D, box: Box, base: string, lw = 3, ink = true): void {
  const [x, y, w, h] = box;
  const g = c.createLinearGradient(x, y, x + w * 0.55, y + h);
  g.addColorStop(0, lighter(base, 0.26));
  g.addColorStop(0.5, base);
  g.addColorStop(1, darker(base, 0.22));
  c.fillStyle = g;
  c.fill(path);
  if (ink) {
    c.lineWidth = lw;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = KC.ink;
    c.stroke(path);
  }
}

/** A flat fill with the Ink line. */
export function flat(c: C, path: Path2D, fill: string, lw = 3): void {
  c.fillStyle = fill;
  c.fill(path);
  c.lineWidth = lw;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.strokeStyle = KC.ink;
  c.stroke(path);
}

/** A glossy streak inside `path`'s clip: a soft pale band from the upper left. */
export function gloss(
  c: C,
  path: Path2D,
  x: number,
  y: number,
  w: number,
  h: number,
  a = 0.5,
): void {
  c.save();
  c.clip(path);
  const g = c.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, `rgba(255,255,255,0)`);
  g.addColorStop(0.5, `rgba(255,255,255,${a})`);
  g.addColorStop(1, `rgba(255,255,255,0)`);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.restore();
}

/** A shaded side: darkens the right or bottom of `path`'s clip by `a`. */
export function shadeSide(c: C, path: Path2D, box: Box, side: 'right' | 'bottom', a = 0.2): void {
  const [x, y, w, h] = box;
  c.save();
  c.clip(path);
  const g =
    side === 'right'
      ? c.createLinearGradient(x + w * 0.6, 0, x + w, 0)
      : c.createLinearGradient(0, y + h * 0.65, 0, y + h);
  g.addColorStop(0, 'rgba(31,33,56,0)');
  g.addColorStop(1, `rgba(31,33,56,${a})`);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.restore();
}

export function line(
  c: C,
  pts: readonly (readonly [number, number])[],
  colour: string,
  lw: number,
): void {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineWidth = lw;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = colour;
  c.stroke();
}

/** A tiny ink-lined dot (a knob, a rivet, a pea). */
export function dot(c: C, x: number, y: number, r: number, fill: string, lw = 2): void {
  const p = ellipse(x, y, r, r);
  solid(c, p, [x - r, y - r, r * 2, r * 2], fill, lw);
  c.fillStyle = 'rgba(255,255,255,0.55)';
  c.beginPath();
  c.arc(x - r * 0.3, y - r * 0.32, Math.max(0.8, r * 0.28), 0, Math.PI * 2);
  c.fill();
}

/** Gingham: small checks over `path`. */
export function gingham(c: C, path: Path2D, box: Box, colour: string, cell: number): void {
  const [x, y, w, h] = box;
  c.save();
  c.clip(path);
  c.fillStyle = KC.cream;
  c.fillRect(x, y, w, h);
  c.globalAlpha = 0.5;
  c.fillStyle = colour;
  for (let j = 0; j * cell < h; j++) c.fillRect(x, y + j * cell, w, cell / 2 + (j % 2 ? 0 : 0) * 0);
  for (let i = 0; i * cell < w; i++) c.fillRect(x + i * cell, y, cell / 2, h);
  c.restore();
}
