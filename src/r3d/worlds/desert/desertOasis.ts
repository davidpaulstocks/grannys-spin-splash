/** The oasis, painted: the palms, the pool, bushes and reeds (canvas, at load). */

import { ball, glow, oval, paint, poly, seeded, stroke, type Ctx } from '../toyshop/toyDraw';

type P = readonly [number, number];

/** A date palm: a leaning ringed trunk, a crown of drooping fronds, a bunch of dates. `way` 1 leans right. */
export function palm(c: Ctx, x: number, y: number, w: number, h: number, way: number): void {
  const [foot, top]: readonly [P, P] = [[x + w * (0.5 - way * 0.14), y + h], [x + w * (0.5 + way * 0.06), y + h * 0.33]];
  const at = (t: number): P => [
    foot[0] + (top[0] - foot[0]) * t + Math.sin(t * Math.PI) * w * -0.05 * way,
    foot[1] + (top[1] - foot[1]) * t,
  ];
  const wide = (t: number): number => w * (0.062 - 0.026 * t + (t < 0.08 ? 0.03 * (1 - t / 0.08) : 0));
  for (let i = 0; i < 15; i++) {
    const [a, b] = [at(i / 15), at((i + 1) / 15)];
    const [p, q] = [wide(i / 15), wide((i + 1) / 15)];
    poly(c, [[a[0] - p, a[1]], [a[0] + p, a[1]], [b[0] + q * 1.22, b[1]], [b[0] - q * 1.22, b[1]]], i % 2 ? '#b9744a' : '#cf8a56', 2.4);
  }
  const frond = (ang: number, len: number, col: string): void => {
    const [cx, cy] = top;
    const tip: P = [cx + Math.cos(ang) * len, cy - Math.sin(ang) * len * 0.62 + len * 0.42 * Math.abs(Math.cos(ang))];
    const mid: P = [cx + Math.cos(ang) * len * 0.52, cy - Math.sin(ang) * len * 0.5 - len * 0.16];
    const on = (t: number): P => {
      const k = 1 - t;
      return [k * k * cx + 2 * k * t * mid[0] + t * t * tip[0], k * k * cy + 2 * k * t * mid[1] + t * t * tip[1]];
    };
    const [up, low]: [P[], P[]] = [[], []];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const [px, py] = on(t);
      const [qx, qy] = on(Math.min(1, t + 0.02));
      const l = Math.hypot(qx - px, qy - py) || 1;
      const [nx, ny] = [-(qy - py) / l, (qx - px) / l];
      const f = Math.sin(Math.min(1, t * 1.15 + 0.08) * Math.PI) * len * 0.15 * (i % 2 ? 1 : 0.62);
      up.push([px - nx * f, py - ny * f]);
      low.push([px + nx * f * 1.2 + (tip[0] - cx) * 0.02, py + ny * f * 1.2 + f * 0.3]);
    }
    poly(c, [...up, ...low.reverse()], col, 2.6);
    c.strokeStyle = 'rgba(255,240,170,0.7)';
    c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i <= n; i++) c.lineTo(...on(i / n));
    c.stroke();
  };
  const len = w * 0.47;
  for (const [a, k, col] of [
    [2.75, 0.94, '#2f8f63'], [0.4, 0.94, '#2f8f63'], [1.95, 0.86, '#3aa56c'], [1.2, 0.86, '#3aa56c'],
    [3.25, 0.98, '#46b872'], [-0.1, 0.98, '#3ba869'], [2.4, 0.9, '#62cc7c'], [0.78, 0.9, '#4cb974'],
  ] as const)
    frond(a, len * k, col);
  for (const [dx, dy] of [[-10, 8], [4, 12], [-3, 20], [12, 6], [8, 21]] as const) ball(c, top[0] + dx, top[1] + dy, w * 0.026, '#e8743c', 2);
}

/** The oasis: a sandy bank, a green margin, clear water with the sunset lying on it. */
export function pool(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy] = [x + w / 2, y + h * 0.52];
  const blobPath = (rx: number, ry: number, k: number): void => {
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const r = 1 + 0.06 * Math.sin(a * 3 + k) + 0.035 * Math.sin(a * 5 + 1);
      c.lineTo(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r);
    }
    c.closePath();
  };
  c.fillStyle = 'rgba(150,84,82,0.35)';
  blobPath(w * 0.455, h * 0.44, 0.5);
  c.fill();
  blobPath(w * 0.435, h * 0.405, 0.5);
  paint(c, x, y, w, h, '#7cc069', 0);
  blobPath(w * 0.395, h * 0.345, 0.9);
  c.save();
  const g = c.createLinearGradient(0, cy - h * 0.36, 0, cy + h * 0.36);
  g.addColorStop(0, '#ffb98a');
  g.addColorStop(0.3, '#8fd9d8');
  g.addColorStop(0.62, '#3fb9c9');
  g.addColorStop(1, '#2590b4');
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = '#1f6d8c';
  c.stroke();
  c.clip();
  glow(c, cx - w * 0.12, cy - h * 0.2, w * 0.15, '255,238,190', 0.95);
  c.fillStyle = 'rgba(255,248,226,0.8)';
  const r = seeded(7);
  for (let i = 0; i < 20; i++) {
    const [px, py] = [cx + (r() - 0.5) * w * 0.7, cy + (r() - 0.5) * h * 0.56];
    c.beginPath();
    c.ellipse(px, py, 8 + r() * 24, 1.8, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
  for (const [dx, dy, s] of [[-0.25, 0.14, 1], [0.24, 0.2, 0.8], [0.3, -0.06, 0.65]] as const) {
    oval(c, cx + dx * w, cy + dy * h, 21 * s, 9 * s, '#58c06c', 2.4);
    for (const k of [-1, 0, 1]) oval(c, cx + dx * w + k * 6 * s, cy + dy * h - 7 * s + Math.abs(k) * 2, 5 * s, 8 * s, '#ff8fb8', 2);
  }
  for (const [dx, dy, s] of [[-0.42, 0.18, 15], [-0.36, 0.3, 11], [0.4, 0.24, 14], [0.12, 0.42, 12]] as const) oval(c, cx + dx * w, cy + dy * h, s, s * 0.7, '#e0a47e', 2.6);
}

/** A desert bush in flower. */
export function bush(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(31);
  for (let i = 0; i < 26; i++) {
    const a = Math.PI * (0.06 + 0.88 * r());
    const l = h * (0.6 + r() * 0.36);
    stroke(c, [[x + w / 2 + (r() - 0.5) * 30, y + h], [x + w / 2 + Math.cos(a) * l * 0.95, y + h - Math.sin(a) * l]], i % 2 ? '#8fae5c' : '#6f9a58', 6);
  }
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (0.1 + 0.8 * r());
    const l = h * (0.5 + r() * 0.36);
    ball(c, x + w / 2 + Math.cos(a) * l * 0.95, y + h - Math.sin(a) * l, 6.5, i % 3 ? '#ff7fa8' : '#ffd25a', 2.4);
  }
}

/** Reeds and bulrushes for the water's edge. */
export function reeds(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(5);
  for (let i = 0; i < 15; i++) {
    const k = (i + 0.5) / 15;
    const [px, tip] = [x + w * (0.12 + 0.76 * k), y + h * (0.06 + r() * 0.3)];
    const lean = (k - 0.5) * 34 + (r() - 0.5) * 12;
    poly(c, [[px - 6, y + h], [px + 6, y + h], [px + lean * 0.5 + 3, y + h * 0.5], [px + lean, tip]], i % 2 ? '#4fae6c' : '#77c66f', 2.4);
    if (i % 4 === 1) oval(c, px + lean, tip + 12, 6, 16, '#b4643f', 2.4);
  }
}
