/** What the Beach has at sea and along the pier, painted at load onto the stage's sheet: the waves' crest and lace of foam, the lighthouse, the pier's parts, boats, buoys and the sandpipers. */

import { ball, box, INK, oval, paint, poly, rrPath, seeded, stroke, type Ctx } from '../toyshop/toyDraw';
import { stripes } from './beachPaint';

/** A rolling wave seen from the sand: a glassy face, dark at its foot, with a scalloped white top. It meets itself at its two ends. */
export function crest(c: Ctx, x: number, y: number, w: number, h: number): void {
  const top = (u: number): number => y + h * (0.3 + 0.1 * Math.sin(u * Math.PI * 4) + 0.05 * Math.sin(u * Math.PI * 10 + 1));
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0.2, 'rgba(150,232,226,0.98)');
  g.addColorStop(0.62, 'rgba(38,164,206,0.96)');
  g.addColorStop(1, 'rgba(24,120,186,0)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x, y + h);
  for (let i = 0; i <= 60; i++) c.lineTo(x + (w * i) / 60, top(i / 60));
  c.lineTo(x + w, y + h);
  c.fill();
  // Streaks up the face.
  for (let i = 0; i < 24; i++) {
    const u = (i + 0.5) / 24;
    stroke(c, [[x + w * u, top(u) + h * 0.2], [x + w * u - 7, top(u) + h * (0.3 + 0.08 * (i % 3))]], 'rgba(225,252,250,0.45)', 3.4, false);
  }
  const n = 26;
  for (const [grow, col] of [[4, 'rgba(47,72,120,0.5)'], [0, '#ffffff']] as const) {
    c.fillStyle = col;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const r = 11 + 5 * Math.sin(i * 2.4) ** 2;
      c.beginPath();
      c.arc(x + w * u, top(u) + 3, (i === 0 || i === n ? 12 : r) + grow, 0, Math.PI * 2);
      c.fill();
    }
  }
}

/** Foam lying on the sand: a full white scalloped edge at its foot, breaking into lace behind. */
export function lace(c: Ctx, x: number, y: number, w: number, h: number): void {
  const edge = (u: number): number => y + h * (0.76 + 0.1 * Math.sin(u * Math.PI * 6) + 0.05 * Math.sin(u * Math.PI * 14));
  c.strokeStyle = '#ffffff';
  c.lineJoin = 'round';
  const r = seeded(9);
  for (let i = 0; i < 74; i++) {
    const u = r();
    const k = r() ** 0.7;
    const cy = y + 8 + (edge(u) - y - 20) * k;
    c.globalAlpha = 0.18 + 0.66 * k;
    c.lineWidth = 2.5 + 3.2 * k;
    c.beginPath();
    c.ellipse(x + 30 + (w - 60) * u, cy, 11 + r() * 22, 5 + r() * 9, 0, 0, Math.PI * 2);
    c.stroke();
  }
  c.globalAlpha = 1;
  for (const [wide, col] of [[17, 'rgba(120,84,60,0.28)'], [12, '#ffffff']] as const) {
    c.lineWidth = wide;
    c.strokeStyle = col;
    c.beginPath();
    for (let i = 0; i <= 90; i++) c.lineTo(x + (w * i) / 90, edge(i / 90) + (wide > 12 ? 4 : 0));
    c.stroke();
  }
}

/** The film of water between the sea and the foam. */
export function veil(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(120,222,222,0.85)');
  g.addColorStop(1, 'rgba(190,240,232,0.45)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

export function sparkle(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy, r] = [x + w / 2, y + h / 2, w / 2];
  c.fillStyle = '#fffef2';
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const q = i % 2 ? r * 0.2 : r;
    c.lineTo(cx + Math.cos((i * Math.PI) / 4) * q, cy + Math.sin((i * Math.PI) / 4) * q * 0.8);
  }
  c.fill();
}

export function lighthouse(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w * 0.5;
  // The rock.
  poly(c, [[x, y + h], [x + w * 0.1, y + h * 0.88], [x + w * 0.3, y + h * 0.82], [x + w * 0.72, y + h * 0.8], [x + w * 0.9, y + h * 0.9], [x + w, y + h]], '#9d8fa6');
  poly(c, [[x + w * 0.2, y + h], [x + w * 0.34, y + h * 0.87], [x + w * 0.52, y + h]], '#b8abbd', 3);
  const half = (t: number): number => w * (0.15 + 0.1 * t);
  const y0 = y + h * 0.27;
  const y1 = y + h * 0.85;
  const bands = 6;
  for (let i = 0; i < bands; i++) {
    const [a, b] = [i / bands, (i + 1) / bands];
    const at = (t: number): number => y0 + (y1 - y0) * t;
    poly(c, [[cx - half(a), at(a)], [cx + half(a), at(a)], [cx + half(b), at(b)], [cx - half(b), at(b)]], i % 2 ? '#fff4dc' : '#ffcf4a', 4);
  }
  box(c, cx - w * 0.05, y + h * 0.42, w * 0.1, h * 0.06, 5, '#4a7fb0', 3);
  box(c, cx - w * 0.07, y + h * 0.74, w * 0.14, h * 0.11, 8, '#4a7fb0', 3);
  box(c, cx - w * 0.22, y + h * 0.235, w * 0.44, h * 0.04, 4, '#3f6fa8');
  box(c, cx - w * 0.12, y + h * 0.13, w * 0.24, h * 0.11, 4, '#fff3a6');
  stroke(c, [[cx, y + h * 0.13], [cx, y + h * 0.235]], INK, 4, false);
  c.beginPath();
  c.moveTo(cx - w * 0.18, y + h * 0.135);
  c.quadraticCurveTo(cx, y - h * 0.02, cx + w * 0.18, y + h * 0.135);
  c.closePath();
  paint(c, cx - w * 0.18, y + h * 0.03, w * 0.36, h * 0.1, '#3f6fa8');
  ball(c, cx, y + h * 0.045, 7, '#ffcf4a', 3);
}

export function rail(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (let i = 0; i < 5; i++) box(c, x + (w * i) / 4 - (i === 4 ? 12 : i ? 6 : 0), y + 6, 12, h - 6, 3, '#fffaf0', 3.4);
  for (const k of [0.1, 0.52]) {
    c.fillStyle = INK;
    c.fillRect(x, y + h * k - 3, w, 17);
    c.fillStyle = '#fffaf0';
    c.fillRect(x, y + h * k, w, 11);
  }
}
export function deck(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(3);
  for (let i = 0; i < 12; i++) {
    c.fillStyle = r() < 0.5 ? '#d9a871' : '#cb9660';
    c.fillRect(x + (w * i) / 12, y, w / 12, h);
    stroke(c, [[x + (w * i) / 12, y], [x + (w * i) / 12, y + h]], 'rgba(70,42,60,0.75)', 3, false);
  }
  c.fillStyle = INK;
  c.fillRect(x, y, w, 6);
  c.fillRect(x, y + h - 6, w, 6);
}
export function leg(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = INK;
  c.fillRect(x, y, w, h);
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#b98455');
  g.addColorStop(1, '#7d5340');
  c.fillStyle = g;
  c.fillRect(x + 5, y, w - 10, h);
}

/** The pier's end: a round tea-room with a striped roof and a flag. */
export function kiosk(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  box(c, x + w * 0.12, y + h * 0.5, w * 0.76, h * 0.5, 6, '#fff4dc');
  for (let i = 0; i < 4; i++) box(c, x + w * (0.18 + i * 0.17), y + h * 0.58, w * 0.12, h * 0.26, 10, '#7fd0e6', 3);
  const cols = ['#f27ba6', '#fffaf0'];
  const n = 7;
  for (let i = 0; i < n; i++) {
    const u = (k: number): number => x + (w * k) / n;
    poly(c, [[cx, y + h * 0.16], [u(i), y + h * 0.5], [u(i + 1), y + h * 0.5]], cols[i % 2] ?? '#fff', 2.6);
    c.beginPath();
    c.arc((u(i) + u(i + 1)) / 2, y + h * 0.5, w / n / 2, 0, Math.PI);
    paint(c, u(i), y + h * 0.5, w / n, h * 0.06, cols[i % 2] ?? '#fff', 2.6);
  }
  stroke(c, [[cx, y + h * 0.17], [cx, y + 6]], '#fffaf0', 4);
  poly(c, [[cx, y + 5], [cx + w * 0.2, y + h * 0.05], [cx, y + h * 0.1]], '#ffc93c', 3);
}

export function boat(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w * 0.5;
  stroke(c, [[m, y + 6], [m, y + h * 0.8]], '#c98d57', 6);
  c.save();
  c.beginPath();
  c.moveTo(m + 7, y + 10);
  c.quadraticCurveTo(x + w * 1.02, y + h * 0.4, x + w * 0.94, y + h * 0.7);
  c.lineTo(m + 7, y + h * 0.7);
  c.closePath();
  c.lineWidth = 8;
  c.strokeStyle = INK;
  c.stroke();
  c.clip();
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#fffaf0' : '#f2705f';
    c.fillRect(x, y + (h * 0.7 * i) / 5, w, (h * 0.7) / 5 + 1);
  }
  c.restore();
  poly(c, [[m - 7, y + h * 0.16], [m - 7, y + h * 0.7], [x + w * 0.1, y + h * 0.7]], '#fffaf0');
  c.beginPath();
  c.moveTo(x, y + h * 0.77);
  c.lineTo(x + w, y + h * 0.77);
  c.quadraticCurveTo(x + w * 0.86, y + h, x + w * 0.7, y + h);
  c.lineTo(x + w * 0.24, y + h);
  c.quadraticCurveTo(x + w * 0.06, y + h * 0.96, x, y + h * 0.77);
  paint(c, x, y + h * 0.77, w, h * 0.23, '#3f8fc9');
}
export function buoy(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.save();
  c.beginPath();
  c.arc(x + w / 2, y + h * 0.58, h * 0.4, 0, Math.PI * 2);
  c.lineWidth = 8;
  c.strokeStyle = INK;
  c.stroke();
  c.clip();
  stripes(c, x, y, w, h, 5, ['#f2504a', '#fffaf0']);
  c.restore();
  box(c, x + w * 0.42, y + 2, w * 0.16, h * 0.2, 4, '#ffc93c', 3);
}

/** A sandpiper running, its legs one way or the other. */
function piper(c: Ctx, x: number, y: number, w: number, h: number, d: number): void {
  const at = (i: number, j: number): readonly [number, number] => [x + w * i, y + h * j];
  stroke(c, [at(0.44, 0.6), at(0.44 + d * 0.14, 1)], '#4a4058', 4, false);
  stroke(c, [at(0.52, 0.6), at(0.52 - d * 0.14, 1)], '#4a4058', 4, false);
  poly(c, [at(0.02, 0.4), at(0.3, 0.32), at(0.28, 0.6)], '#b98a5e', 3);
  oval(c, x + w * 0.45, y + h * 0.48, w * 0.24, h * 0.2, '#c99a6c', 3);
  oval(c, x + w * 0.5, y + h * 0.56, w * 0.17, h * 0.11, '#fffaf0', 0);
  ball(c, x + w * 0.7, y + h * 0.27, h * 0.15, '#c99a6c', 3);
  stroke(c, [at(0.82, 0.29), at(0.99, 0.34)], '#4a4058', 4, false);
  c.fillStyle = INK;
  rrPath(c, x + w * 0.71, y + h * 0.2, 5, 6, 3);
  c.fill();
}
export const piperA = (c: Ctx, x: number, y: number, w: number, h: number): void => piper(c, x, y, w, h, 1);
export const piperB = (c: Ctx, x: number, y: number, w: number, h: number): void => piper(c, x, y, w, h, -1);
