/** Paints what grows round the Cricket Pitch on the sheet, each into its box: the sunlit oak, the shaded elm, the poplar, the far woods, a bush, and the picket fence. */

import { box, INK, poly, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

type Puff = readonly [number, number, number];

/** A crown of leaves: every puff's Ink first, then its colour with the sun on its upper left, then small leaf marks. */
function crown(c: Ctx, puffs: readonly Puff[], col: string, lit: string, dark: string, seed: number, line = 4): void {
  const r = seeded(seed);
  c.fillStyle = INK;
  for (const [x, y, q] of puffs) {
    c.beginPath();
    c.arc(x, y, q + line, 0, Math.PI * 2);
    c.fill();
  }
  for (const [x, y, q] of puffs) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, q, 0, Math.PI * 2);
    c.fill();
  }
  // The shade under each puff and the light on it stay inside the crown.
  c.save();
  c.beginPath();
  for (const [x, y, q] of puffs) {
    c.moveTo(x + q, y);
    c.arc(x, y, q, 0, Math.PI * 2);
  }
  c.clip();
  for (const [x, y, q] of puffs) {
    const g = c.createRadialGradient(x - q * 0.45, y - q * 0.5, q * 0.1, x, y, q * 1.15);
    g.addColorStop(0, lit);
    g.addColorStop(0.45, col);
    g.addColorStop(1, dark);
    c.globalAlpha = 0.85;
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, q, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
  c.lineWidth = 3;
  c.lineCap = 'round';
  for (const [x, y, q] of puffs)
    for (let i = 0; i < q / 7; i++) {
      const a = r() * Math.PI * 2;
      const d = q * Math.sqrt(r()) * 0.85;
      const lx = x + Math.cos(a) * d;
      const ly = y + Math.sin(a) * d;
      c.strokeStyle = lx - x + (ly - y) < 0 ? 'rgba(255,250,190,0.5)' : 'rgba(30,60,70,0.28)';
      c.beginPath();
      c.arc(lx, ly, 4 + r() * 4, Math.PI * 0.9, Math.PI * 1.9);
      c.stroke();
    }
  c.restore();
}

/** A trunk with two boughs into the crown. */
function trunk(c: Ctx, cx: number, top: number, foot: number, w: number, col: string): void {
  stroke(c, [[cx, top + (foot - top) * 0.42], [cx - w * 1.7, top - w * 0.4]], col, w * 0.42);
  stroke(c, [[cx, top + (foot - top) * 0.36], [cx + w * 1.6, top - w * 0.2]], col, w * 0.38);
  poly(c, [[cx - w * 0.42, top], [cx + w * 0.42, top], [cx + w * 0.5, foot - w * 0.4], [cx + w, foot], [cx - w, foot], [cx - w * 0.5, foot - w * 0.4]], col);
  c.fillStyle = shade(col, 0.72);
  c.fillRect(cx + w * 0.12, top + 6, w * 0.26, foot - top - w * 0.6);
}

const puffsOf = (x: number, y: number, w: number, h: number, list: readonly Puff[]): Puff[] =>
  list.map(([a, d, q]) => [x + a * w, y + d * h, q * w]);

/** The big oak with the sun in it. */
export function oak(c: Ctx, x: number, y: number, w: number, h: number): void {
  trunk(c, x + w * 0.48, y + h * 0.56, y + h, w * 0.13, '#a9785a');
  crown(c, puffsOf(x, y, w, h, [[0.2, 0.52, 0.17], [0.8, 0.5, 0.17], [0.5, 0.58, 0.17], [0.16, 0.34, 0.14], [0.84, 0.32, 0.14], [0.34, 0.2, 0.17], [0.66, 0.18, 0.15], [0.5, 0.36, 0.24]]), '#a8c95c', '#f3ee93', '#6fa45a', 5);
}

/** The elm in its own shade. */
export function elm(c: Ctx, x: number, y: number, w: number, h: number): void {
  trunk(c, x + w * 0.52, y + h * 0.6, y + h, w * 0.12, '#7d5f5c');
  crown(c, puffsOf(x, y, w, h, [[0.18, 0.56, 0.16], [0.82, 0.56, 0.16], [0.5, 0.62, 0.16], [0.22, 0.38, 0.16], [0.8, 0.36, 0.16], [0.36, 0.18, 0.14], [0.62, 0.15, 0.13], [0.5, 0.38, 0.23]]), '#5f9f78', '#a9d68c', '#3b7472', 9);
}

/** A tall mint poplar. */
export function poplar(c: Ctx, x: number, y: number, w: number, h: number): void {
  trunk(c, x + w * 0.5, y + h * 0.86, y + h, w * 0.1, '#8d6a5d');
  crown(c, puffsOf(x, y, w, h, [[0.36, 0.78, 0.3], [0.64, 0.76, 0.3], [0.36, 0.58, 0.29], [0.64, 0.55, 0.29], [0.4, 0.38, 0.25], [0.62, 0.36, 0.23], [0.5, 0.2, 0.2], [0.52, 0.1, 0.13]]), '#8fcf9d', '#d6f0ae', '#5ba58c', 13);
}

/** The far woods: soft rounded tops with no line, one row before another; both ends meet the next strip. */
export function woods(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(21);
  for (const [n, top, q, col, lit] of [[9, 0.42, 0.34, '#a9cfae', '#cfe6b8'], [12, 0.66, 0.26, '#86bb97', '#b5d99c']] as const) {
    const step = w / n;
    for (let i = 0; i <= n; i++) {
      const j = i % n;
      const cx = x + i * step;
      const cy = y + h * (top + 0.12 * Math.sin(j * 2.1));
      const rad = h * q * (0.9 + 0.2 * Math.cos(j * 1.7));
      const g = c.createRadialGradient(cx - rad * 0.4, cy - rad * 0.5, 2, cx, cy, rad * 1.2);
      g.addColorStop(0, lit);
      g.addColorStop(1, col);
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(cx, cy, Math.max(rad, step * 0.72), rad, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = col;
    c.fillRect(x, y + h * (top + 0.14), w, h);
  }
  c.strokeStyle = 'rgba(60,110,100,0.25)';
  c.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const cx = x + 14 + r() * (w - 28);
    const cy = y + h * (0.55 + r() * 0.35);
    c.beginPath();
    c.arc(cx, cy, 7, Math.PI, Math.PI * 1.9);
    c.stroke();
  }
}

/** A round bush with daisies. */
export function bush(c: Ctx, x: number, y: number, w: number, h: number): void {
  crown(c, puffsOf(x, y, w, h, [[0.16, 0.76, 0.12], [0.84, 0.76, 0.12], [0.34, 0.54, 0.16], [0.66, 0.52, 0.16], [0.5, 0.7, 0.2]]), '#7fc07f', '#cfe88f', '#4c8f78', 17);
  const r = seeded(4);
  for (let i = 0; i < 9; i++) {
    const cx = x + w * (0.14 + r() * 0.72);
    const cy = y + h * (0.46 + r() * 0.42);
    c.fillStyle = '#fffaf0';
    for (let k = 0; k < 5; k++) {
      c.beginPath();
      c.arc(cx + Math.cos(k * 1.257) * 5, cy + Math.sin(k * 1.257) * 5, 3.6, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#ffc93c';
    c.beginPath();
    c.arc(cx, cy, 3.4, 0, Math.PI * 2);
    c.fill();
  }
}

/** Ten white pickets on two rails; both ends meet the next length. */
export function fence(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const t of [0.36, 0.74]) {
    c.fillStyle = INK;
    c.fillRect(x, y + h * t - 3, w, h * 0.13 + 6);
    c.fillStyle = '#e4d9c4';
    c.fillRect(x, y + h * t, w, h * 0.13);
  }
  const step = w / 10;
  for (let i = 0; i < 10; i++) {
    const l = x + step * (i + 0.2);
    const q = step * 0.6;
    poly(c, [[l, y + h * 0.24], [l + q / 2, y + 4], [l + q, y + h * 0.24], [l + q, y + h - 3], [l, y + h - 3]], i % 4 === 2 ? '#efe6d3' : '#fbf6ea', 3);
  }
}

/** The clock's face: ten to three, and there is honey still for tea. */
export function clock(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const q = w / 2;
  box(c, x, y, w, h, q, '#fffaf0', 5);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    c.fillStyle = i % 3 ? '#6b6f8c' : INK;
    c.beginPath();
    c.arc(cx + Math.cos(a) * q * 0.78, cy + Math.sin(a) * q * 0.78, i % 3 ? 3.4 : 6, 0, Math.PI * 2);
    c.fill();
  }
  stroke(c, [[cx, cy], [cx + q * 0.5, cy + 3]], INK, 8, false);
  stroke(c, [[cx, cy], [cx - q * 0.56, cy - q * 0.34]], INK, 6, false);
  c.fillStyle = '#e0588c';
  c.beginPath();
  c.arc(cx, cy, 7, 0, Math.PI * 2);
  c.fill();
}
