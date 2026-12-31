/** What grows in Dinosaur Valley, painted in code: a tree fern's frond and trunk, low ferns, horsetails, a cycad, big pink blooms, the far canopy and the far ridge. */

import { INK, oval, poly, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

type Pt = readonly [number, number];
const TAU = Math.PI * 2;

/** One leaf from `at`, `long` px at `a` radians, `wide` at its belly: Ink first, then the colour, then a lit half. */
function leaf(c: Ctx, at: Pt, a: number, long: number, wide: number, col: string, line = 2.4): void {
  const trace = (k: number, half = false): void => {
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(long * 0.45, -wide * k, long + (k - 1) * 3, 0);
    if (half) c.lineTo(0, 0);
    else c.quadraticCurveTo(long * 0.45, wide * k, 0, 0);
    c.closePath();
  };
  c.save();
  c.translate(at[0], at[1]);
  c.rotate(a);
  c.fillStyle = INK;
  trace(1 + line / Math.max(3, wide * 0.5));
  c.fill();
  c.fillStyle = col;
  trace(1);
  c.fill();
  c.fillStyle = 'rgba(255,250,180,0.34)';
  trace(1, true);
  c.fill();
  c.restore();
}

/** A feather of leaflets along a rib that bends from `from` to `to` through `via`. */
function feather(c: Ctx, from: Pt, via: Pt, to: Pt, long: number, wide: number, n: number, col: string, tip: string): void {
  const at = (t: number): Pt => [
    (1 - t) ** 2 * from[0] + 2 * t * (1 - t) * via[0] + t * t * to[0],
    (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * via[1] + t * t * to[1],
  ];
  for (const d of [1, -1])
    for (let i = n; i >= 0; i--) {
      const t = 0.08 + (i / n) * 0.9;
      const [p, q] = [at(t), at(Math.min(1, t + 0.02))];
      const along = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const k = Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI * 0.86) * 0.86 + 0.14;
      leaf(c, p, along + d * (1.02 - 0.42 * t), long * k, wide * (0.6 + 0.4 * k), t > 0.62 ? tip : col, 2);
    }
  const pts = [...Array(13).keys()].map((i) => at(i / 12));
  stroke(c, pts, shade(tip, 0.82), 4);
}

/** A tree fern's frond, its foot at the left and its tip at the right. */
export function frond(c: Ctx, x: number, y: number, w: number, h: number): void {
  const my = y + h / 2;
  feather(c, [x, my], [x + w / 2, my], [x + w - 6, my], h * 0.56, h * 0.085, 21, '#4f9f63', '#8cc85e');
}

/** A tree fern's trunk: rings of old leaf scars on red-brown bark, lit from the left. */
export function trunk(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = INK;
  c.fillRect(x, y - 6, w, h + 12);
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#d99a70');
  g.addColorStop(0.4, '#b0705a');
  g.addColorStop(1, '#6c4452');
  c.fillStyle = g;
  c.fillRect(x + 7, y - 6, w - 14, h + 12);
  const rows = 15;
  for (let i = 0; i < rows; i++) {
    const cy = y + (i / rows) * h;
    for (let k = -1; k < 3; k++) {
      const cx = x + w * (0.2 + k * 0.32 + (i % 2) * 0.16);
      if (cx < x + 6 || cx > x + w - 6) continue;
      c.strokeStyle = 'rgba(62,32,60,0.62)';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(cx, cy, w * 0.15, 0.1, Math.PI - 0.1);
      c.stroke();
      c.strokeStyle = 'rgba(255,220,170,0.42)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(cx, cy + 5, w * 0.15, 0.5, Math.PI - 0.5);
      c.stroke();
    }
  }
}

/** A low fern: fronds that spring from one place and fall outward. */
export function fern(c: Ctx, x: number, y: number, w: number, h: number): void {
  const foot: Pt = [x + w / 2, y + h - 4];
  const tips: readonly [number, number, number][] = [
    [0.03, 0.52, 0.2], [0.97, 0.52, 0.8], [0.14, 0.2, 0.32], [0.86, 0.2, 0.68], [0.34, 0.06, 0.43], [0.66, 0.05, 0.57], [0.5, 0.1, 0.5],
    [0.12, 0.8, 0.28], [0.88, 0.8, 0.72],
  ];
  tips.forEach(([tx, ty, vx], i) =>
    feather(c, foot, [x + w * vx, y + h * Math.max(0.04, ty - 0.12)], [x + w * tx, y + h * ty], h * 0.17, h * 0.034, 11, i % 2 ? '#3f8a63' : '#58a565', i % 2 ? '#74b85f' : '#a3d366'),
  );
}

/** A clump of horsetails: jointed green canes with a whorl at each joint. */
export function horsetail(c: Ctx, x: number, y: number, w: number, h: number): void {
  const canes: readonly [number, number, number][] = [[0.24, 0.24, -0.08], [0.76, 0.18, 0.07], [0.5, 0.02, 0.01], [0.38, 0.46, -0.03], [0.64, 0.5, 0.05]];
  for (const [cx, top, lean] of canes) {
    const n = Math.round((1 - top) * 9);
    const at = (k: number): Pt => [x + w * (cx + lean * k), y + h - 4 - (h * (1 - top) - 10) * k];
    for (let i = 0; i < n; i++) {
      const [p, q] = [at(i / n), at((i + 0.92) / n)];
      stroke(c, [p, q], i % 2 ? '#7cc07a' : '#5fae74', 13 - (i / n) * 6);
      const long = w * 0.17 * (1.05 - (i / n) * 0.7);
      for (const d of [-1, 1]) for (const a of [0.35, 0.8]) leaf(c, q, d > 0 ? -a : Math.PI + a, long, 5, '#8fd078', 1.6);
    }
    const tip = at(1);
    oval(c, tip[0], tip[1] + 2, 8, 13, '#e6a86a', 3);
  }
}

/** A cycad: a fat pineapple of a trunk under a fountain of stiff leaves, a cone in its heart. */
export function cycad(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy] = [x + w * 0.5, y + h * 0.56];
  for (const [tx, ty, vx, vy] of [[0.04, 0.5, 0.2, 0.22], [0.96, 0.5, 0.8, 0.22], [0.16, 0.16, 0.36, 0.2], [0.84, 0.16, 0.64, 0.2], [0.36, 0.03, 0.44, 0.2], [0.64, 0.03, 0.56, 0.2]] as const)
    feather(c, [cx, cy], [x + w * vx, y + h * vy], [x + w * tx, y + h * ty], h * 0.12, h * 0.026, 13, '#3f8f78', '#7fc48a');
  oval(c, cx, y + h * 0.78, w * 0.19, h * 0.2, '#b9785c', 4);
  c.strokeStyle = 'rgba(62,32,60,0.55)';
  c.lineWidth = 3.5;
  for (let r = 0; r < 5; r++)
    for (let i = -2; i <= 2; i++) {
      const px = cx + (i + (r % 2) * 0.5) * w * 0.085;
      const py = y + h * (0.64 + r * 0.07);
      if (Math.hypot((px - cx) / (w * 0.17), (py - y - h * 0.78) / (h * 0.18)) > 0.92) continue;
      c.beginPath();
      c.arc(px, py, w * 0.045, 0.15, Math.PI - 0.15);
      c.stroke();
    }
  oval(c, cx, cy - h * 0.06, w * 0.065, h * 0.11, '#ffb85c', 4);
  for (const [tx, ty] of [[0.1, 0.72], [0.9, 0.72]] as const)
    feather(c, [cx, cy + 4], [x + w * (0.5 + (tx - 0.5) * 0.7), y + h * 0.46], [x + w * tx, y + h * ty], h * 0.11, h * 0.026, 11, '#58a67c', '#9bd48a');
}

/** Two big pink blooms among round leaves. */
export function bloom(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [lx, ly, a, l] of [[0.5, 0.96, -2.75, 0.46], [0.5, 0.96, -0.4, 0.46], [0.5, 0.96, -2.2, 0.5], [0.5, 0.96, -0.95, 0.5], [0.5, 0.96, -1.55, 0.44]] as const)
    leaf(c, [x + w * lx, y + h * ly], a, w * l, h * 0.17, '#4d9c74', 4);
  for (const [fx, fy, r, col] of [[0.32, 0.46, 0.23, '#ff8fb4'], [0.7, 0.36, 0.26, '#ffa1c0']] as const) {
    const [px, py, q] = [x + w * fx, y + h * fy, h * r];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      oval(c, px + Math.cos(a) * q * 0.72, py + Math.sin(a) * q * 0.6, q * 0.5, q * 0.44, col, 3.4);
    }
    oval(c, px, py, q * 0.36, q * 0.32, '#ffd35c', 3.4);
  }
}

/** The far line of tree tops: soft crowns, some of them ferns, no Ink; both ends meet the next strip. */
export function canopy(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [n, top, q, col, lit] of [[8, 0.5, 0.32, '#9fc4a0', '#d9e0a4'], [11, 0.72, 0.26, '#7cb091', '#b9d391']] as const) {
    const step = w / n;
    for (let i = -1; i <= n + 1; i++) {
      const j = (i + n) % n;
      const cx = x + i * step;
      const cy = y + h * (top + 0.1 * Math.sin(j * 2.3));
      const rad = h * q * (0.9 + 0.2 * Math.cos(j * 1.9));
      if (j % 3 === 1) {
        c.strokeStyle = col;
        c.lineCap = 'round';
        for (let k = -3; k <= 3; k++) {
          c.lineWidth = h * 0.05;
          c.beginPath();
          c.moveTo(cx, cy - rad * 0.4);
          c.quadraticCurveTo(cx + k * rad * 0.34, cy - rad * 1.3, cx + k * rad * 0.52, cy - rad * (0.9 - Math.abs(k) * 0.22));
          c.stroke();
        }
      }
      const g = c.createRadialGradient(cx - rad * 0.4, cy - rad * 0.5, 2, cx, cy, rad * 1.2);
      g.addColorStop(0, lit);
      g.addColorStop(1, col);
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(cx, cy, Math.max(rad, step * 0.72), rad, 0, 0, TAU);
      c.fill();
    }
    c.fillStyle = col;
    c.fillRect(x - 10, y + h * (top + 0.14), w + 20, h * (0.76 - top));
  }
  // Undergrowth along its foot, so it does not end in a ruled line.
  const m = 34;
  for (let i = -1; i <= m + 1; i++) {
    const j = (i + m) % m;
    c.beginPath();
    c.ellipse(x + (i * w) / m, y + h * 0.9, (w / m) * 0.66, h * (0.055 + 0.04 * Math.sin(j * 2.2)), 0, 0, TAU);
    c.fill();
  }
}

/** The far cliffs, rose and violet in the evening air; both ends meet the next strip. */
export function ridge(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(31);
  const tops = [0.62, 0.3, 0.26, 0.5, 0.44, 0.7, 0.36, 0.2, 0.24, 0.56, 0.5];
  const pts: Pt[] = [[x - 10, y + h + 8]];
  const n = tops.length;
  for (let i = 0; i < n; i++) {
    const t = tops[i] ?? 0.5;
    pts.push([x + (i / n) * w + (i ? 0 : -10), y + h * t], [x + ((i + 0.72) / n) * w, y + h * (t + (r() - 0.5) * 0.05)]);
  }
  pts.push([x + w + 10, y + h * (tops[0] ?? 0.5)], [x + w + 10, y + h + 8]);
  poly(c, pts, '#dc9c9e', 0);
  c.save();
  c.beginPath();
  pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  c.clip();
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? 'rgba(255,226,190,0.3)' : 'rgba(150,90,140,0.14)';
    c.fillRect(x - 10, y + h * (0.24 + i * 0.1), w + 20, h * 0.05);
  }
  for (let i = 0; i < 26; i++) {
    c.fillStyle = 'rgba(134,78,134,0.18)';
    c.fillRect(x + 10 + r() * (w - 30), y + h * (0.3 + r() * 0.3), 4 + r() * 7, h * (0.2 + r() * 0.4));
  }
  const foot = c.createLinearGradient(0, y + h * 0.5, 0, y + h);
  foot.addColorStop(0, 'rgba(255,218,190,0)');
  foot.addColorStop(1, 'rgba(255,218,190,0.9)');
  c.fillStyle = foot;
  c.fillRect(x - 10, y, w + 20, h);
  c.restore();
}
