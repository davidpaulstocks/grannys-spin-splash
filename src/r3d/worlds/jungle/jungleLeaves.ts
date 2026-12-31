/** The leaves the whole Jungle is painted with, on a canvas, at load: one blade, a palm frond, a split leaf, a flower, a soft crown. Each has an Ink line, a lit half and a vein. */

import { INK, type Ctx } from '../toyshop/toyDraw';

const TAU = Math.PI * 2;

/** A shade of a `#rrggbb` colour as another one (so it can be shaded again): `k` below 1 darkens, above 1 goes that far toward white. */
export function tone(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number): string =>
    Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1))))
      .toString(16)
      .padStart(2, '0');
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
}

/** One pointed leaf from its stalk at (x, y), `len` long and `wid` wide, pointing at `a` (0 is right, down is positive). */
export function leaf(c: Ctx, x: number, y: number, len: number, wid: number, a: number, col: string, line = 3): void {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const trace = (): void => {
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(len * 0.18, -wid * 0.75, len * 0.7, -wid * 0.6, len, 0);
    c.bezierCurveTo(len * 0.7, wid * 0.6, len * 0.18, wid * 0.75, 0, 0);
    c.closePath();
  };
  trace();
  c.lineJoin = 'round';
  if (line > 0) {
    c.lineWidth = line * 2;
    c.strokeStyle = INK;
    c.stroke();
  }
  c.fillStyle = col;
  c.fill();
  // The half turned to the sun (up on the screen, whichever way the leaf points).
  c.save();
  trace();
  c.clip();
  c.fillStyle = tone(col, 1.28);
  c.fillRect(0, Math.cos(a) >= 0 ? -wid : 0, len, wid);
  c.restore();
  c.strokeStyle = tone(col, 0.72);
  c.lineWidth = Math.max(1.4, line * 0.7);
  c.beginPath();
  c.moveTo(len * 0.04, 0);
  c.lineTo(len * 0.9, 0);
  c.stroke();
  c.restore();
}

/** A palm frond from (x, y): a bowed rib with narrow leaflets down both sides, drooping as it goes out. */
export function frond(c: Ctx, x: number, y: number, len: number, a: number, droop: number, col: string, line = 2.4): void {
  const n = 11;
  let [px, py, dir] = [x, y, a];
  const pts: { x: number; y: number; d: number }[] = [];
  for (let i = 0; i <= n; i++) {
    pts.push({ x: px, y: py, d: dir });
    px += Math.cos(dir) * (len / n);
    py += Math.sin(dir) * (len / n);
    dir += droop / n;
  }
  pts.forEach((p, i) => {
    if (i < 2) return;
    const t = i / n;
    const l = len * 0.36 * Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI) + len * 0.06;
    for (const side of [-1, 1]) leaf(c, p.x, p.y, l, l * 0.26, p.d + side * (0.95 - t * 0.4), side < 0 ? col : tone(col, 0.84), line);
  });
  const end = pts[n];
  if (end) leaf(c, end.x, end.y, len * 0.16, len * 0.05, end.d, col, line);
  c.strokeStyle = tone(col, 0.62);
  c.lineWidth = Math.max(2, len * 0.022);
  c.lineCap = 'round';
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
  c.stroke();
}

/** A great split leaf (a Swiss cheese plant's), `r` long from its stalk at (x, y), pointing at `a`. */
export function split(c: Ctx, x: number, y: number, r: number, a: number, col: string, line = 3.4): void {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(0, 0);
  const lobes = 5;
  const edge = (side: number, i: number, out: number): readonly [number, number] => {
    const t = i / lobes;
    return [r * (0.1 + 0.9 * t) + out * r * 0.05, side * r * 0.52 * Math.sin(Math.min(1, t * 0.86 + 0.2) * Math.PI) * out];
  };
  for (let i = 0; i < lobes; i++) {
    const [ax, ay] = edge(-1, i, 1);
    const [bx, by] = edge(-1, i + 0.72, 1);
    const [dx, dy] = edge(-1, i + 0.86, 0.42);
    c.quadraticCurveTo(ax, ay * 1.05, bx, by);
    if (i < lobes - 1) c.lineTo(dx, dy);
  }
  c.lineTo(r * 1.06, 0);
  for (let i = lobes - 1; i >= 0; i--) {
    const [dx, dy] = edge(1, i + 0.86, 0.42);
    const [bx, by] = edge(1, i + 0.72, 1);
    const [ax, ay] = edge(1, i, 1);
    if (i < lobes - 1) c.lineTo(dx, dy);
    c.lineTo(bx, by);
    c.quadraticCurveTo(ax, ay * 1.05, i ? edge(1, i - 0.14, 0.42)[0] : 0, i ? edge(1, i - 0.14, 0.42)[1] : 0);
  }
  c.closePath();
  c.lineJoin = 'round';
  c.lineWidth = line * 2;
  c.strokeStyle = INK;
  c.stroke();
  c.fillStyle = col;
  c.fill();
  c.clip();
  c.fillStyle = tone(col, 1.26);
  c.fillRect(-r, Math.cos(a) >= 0 ? -r : 0, r * 3, r);
  c.strokeStyle = tone(col, 0.7);
  c.lineWidth = line * 0.8;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(r, 0);
  for (let i = 0; i < lobes; i++)
    for (const s of [-1, 1]) {
      const [ex, ey] = edge(s, i + 0.45, 0.85);
      c.moveTo(r * (0.08 + (0.8 * i) / lobes), 0);
      c.lineTo(ex, ey);
    }
  c.stroke();
  c.restore();
}

/** A five-petalled flower. */
export function flower(c: Ctx, x: number, y: number, r: number, col: string, heart = '#ffd84d'): void {
  for (const pass of [0, 1])
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5 - Math.PI / 2;
      c.beginPath();
      c.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.52, r * 0.4, a, 0, TAU);
      if (pass) {
        c.fillStyle = i < 2 || i > 3 ? tone(col, 1.18) : col;
        c.fill();
      } else {
        c.lineWidth = 4.4;
        c.strokeStyle = INK;
        c.stroke();
      }
    }
  c.beginPath();
  c.arc(x, y, r * 0.26, 0, TAU);
  c.fillStyle = heart;
  c.fill();
  c.lineWidth = 1.8;
  c.strokeStyle = INK;
  c.stroke();
}

type Puff = readonly [number, number, number];
/** One tree's top as a few puffs, so it is not a ball. */
export const top = (x: number, y: number, q: number): readonly Puff[] => [
  [x - q * 0.5, y + q * 0.16, q * 0.6],
  [x + q * 0.52, y + q * 0.2, q * 0.58],
  [x + q * 0.18, y - q * 0.34, q * 0.6],
  [x - q * 0.28, y - q * 0.2, q * 0.56],
  [x, y + q * 0.24, q * 0.74],
];

/** A soft crown of far leaves with no line: lit at the upper left, small leaf marks. */
export function crown(c: Ctx, puffs: readonly Puff[], col: string, lit: string, dark: string, r: () => number): void {
  for (const [x, y, q] of puffs) {
    const g = c.createRadialGradient(x - q * 0.4, y - q * 0.5, q * 0.1, x, y, q * 1.1);
    g.addColorStop(0, lit);
    g.addColorStop(0.55, col);
    g.addColorStop(1, dark);
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, q, 0, TAU);
    c.fill();
    c.fillStyle = lit;
    c.globalAlpha = 0.5;
    for (let i = 0; i < q / 5; i++) {
      const a = r() * TAU;
      const d = Math.sqrt(r()) * q * 0.85;
      c.beginPath();
      c.ellipse(x + Math.cos(a) * d - q * 0.1, y + Math.sin(a) * d - q * 0.12, 5, 2.2, a, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
  }
}
