/** The Speedboat's water, painted at load onto the stage's sheet: the waves' crest, foam lines, the white water along her side, spray, glints, the sun's path. */

import { seeded, stroke, type Ctx } from '../toyshop/toyDraw';

const TURN = Math.PI * 2;

export function blank(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#ffffff';
  c.fillRect(x, y, w, h);
}

/** A wave coming on: a glassy face lit gold through its lip, dark at its foot, broken white along the top. It meets itself at its two ends and every quarter. */
export function crest(c: Ctx, x: number, y: number, w: number, h: number): void {
  const top = (u: number): number => y + h * (0.34 + 0.13 * Math.sin(u * TURN * 4) + 0.04 * Math.sin(u * TURN * 12 + 1));
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0.2, 'rgba(255,226,170,0.98)');
  g.addColorStop(0.38, 'rgba(74,196,206,0.98)');
  g.addColorStop(0.7, 'rgba(18,122,170,0.94)');
  g.addColorStop(1, 'rgba(12,96,150,0)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x, y + h);
  for (let i = 0; i <= 96; i++) c.lineTo(x + (w * i) / 96, top(i / 96));
  c.lineTo(x + w, y + h);
  c.fill();
  for (let i = 0; i < 28; i++) {
    const u = (i + 0.5) / 28;
    stroke(c, [[x + w * u, top(u) + h * 0.2], [x + w * u - 6, top(u) + h * (0.32 + 0.1 * (i % 3))]], 'rgba(214,250,250,0.4)', 3.2, false);
  }
  const n = 48;
  for (const [grow, col] of [[4, 'rgba(24,64,110,0.5)'], [0, '#fffaf0']] as const) {
    c.fillStyle = col;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      // The white is thick on each hump and thin between.
      const r = 4.5 + 7 * Math.max(0, -Math.sin(u * TURN * 4)) + 2 * Math.sin(i * 2.4) ** 2;
      c.beginPath();
      c.arc(x + w * u, top(u) + 2, r + grow, 0, TURN);
      c.fill();
    }
  }
}

/** White water that runs aft along her side: solid at its left (her side), lace at its right. It meets itself end to end. */
export function wash(c: Ctx, x: number, y: number, w: number, h: number): void {
  const edge = (v: number): number => w * (0.46 + 0.1 * Math.sin(v * TURN * 2) + 0.06 * Math.sin(v * TURN * 5 + 1));
  for (const [grow, col] of [[13, 'rgba(120,214,226,0.55)'], [0, 'rgba(255,253,246,0.97)']] as const) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x, y);
    for (let i = 0; i <= 60; i++) c.lineTo(x + edge(i / 60) + grow, y + (h * i) / 60);
    c.lineTo(x, y + h);
    c.fill();
  }
  const r = seeded(17);
  c.lineWidth = 4;
  for (let i = 0; i < 44; i++) {
    const v = r();
    const k = r();
    const cx = x + edge(v) + 8 + (w - edge(v) - 26) * k;
    const rx = 5 + r() * 9;
    c.strokeStyle = `rgba(255,253,246,${0.95 - 0.75 * k})`;
    for (const d of [-h, 0, h]) {
      c.beginPath();
      c.ellipse(cx, y + v * h + d, rx, rx * 1.5, 0, 0, TURN);
      c.stroke();
    }
  }
  // Hollows in the white, so that its rush is seen.
  c.fillStyle = 'rgba(132,214,226,0.75)';
  for (let i = 0; i < 15; i++) {
    const v = r();
    const cx = x + 8 + r() * w * 0.3;
    const rx = 3 + r() * 5;
    for (const d of [-h, 0, h]) {
      c.beginPath();
      c.ellipse(cx, y + v * h + d, rx, rx * 2.4, 0, 0, TURN);
      c.fill();
    }
  }
}

/** Two broken lines of foam on open water. */
export function streak(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [x0, x1, k, wide] of [[0.04, 0.62, 0.34, 7], [0.34, 0.96, 0.7, 5.5], [0.68, 0.84, 0.32, 4]] as const) {
    c.strokeStyle = 'rgba(255,252,240,0.95)';
    c.lineWidth = wide;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x + w * x0, y + h * k);
    c.quadraticCurveTo(x + (w * (x0 + x1)) / 2, y + h * (k - 0.24), x + w * x1, y + h * k);
    c.stroke();
  }
}

/** A ball of spray: white lobes over a blue shade, drops flying off it. */
export function puff(c: Ctx, x: number, y: number, w: number, h: number): void {
  const lobes = [[0.3, 0.62, 0.2], [0.52, 0.44, 0.25], [0.72, 0.6, 0.19], [0.5, 0.72, 0.22]] as const;
  for (const [d, col] of [[4, '#8fd2e6'], [0, '#ffffff']] as const) {
    c.fillStyle = col;
    for (const [u, v, r] of lobes) {
      c.beginPath();
      c.arc(x + w * u + d * 0.4, y + h * v + d, w * r - (d ? 0 : 2), 0, TURN);
      c.fill();
    }
  }
  c.fillStyle = '#ffffff';
  for (const [u, v, r] of [[0.1, 0.3, 5], [0.28, 0.12, 6], [0.8, 0.14, 5], [0.93, 0.36, 4], [0.6, 0.08, 4]] as const) {
    c.beginPath();
    c.arc(x + w * u, y + h * v, r, 0, TURN);
    c.fill();
  }
}

/** Water thrown up over her side, leaning out to the right: a boiling foot, two ragged tongues, drops torn off their tips. */
export function plume(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(5);
  const lobes: [number, number, number][] = [];
  for (const [u0, u1, high, n] of [[0.34, 0.2, 0.62, 13], [0.42, 0.66, 0.9, 19], [0.5, 0.92, 0.5, 11]] as const)
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      // Fat at the foot, thin at the tip, never quite in line.
      lobes.push([u0 + (u1 - u0) * k ** 1.5 + 0.09 * (r() - 0.5) * (1.3 - k), 1 - high * k, (0.15 - 0.115 * k) * (0.8 + 0.4 * r())]);
    }
  for (const [grow, dx, dy, col] of [[6, 0, 3, '#5fb6d6'], [0, 0, 0, '#b9e6f2'], [-5, -4, -4, '#ffffff']] as const) {
    c.fillStyle = col;
    for (const [u, v, q] of lobes) {
      c.beginPath();
      c.arc(x + w * u + dx, y + h * v + dy, Math.max(2, w * q + grow), 0, TURN);
      c.fill();
    }
  }
  c.fillStyle = '#ffffff';
  for (let i = 0; i < 26; i++) {
    const k = r();
    c.beginPath();
    c.arc(x + w * (0.1 + 0.88 * r()), y + 6 + h * 0.62 * k, 2 + r() * 5, 0, TURN);
    c.fill();
  }
}

export function sparkle(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy, r] = [x + w / 2, y + h / 2, w / 2];
  c.fillStyle = '#ffffff';
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const q = i % 2 ? r * 0.2 : r;
    c.lineTo(cx + Math.cos((i * Math.PI) / 4) * q, cy + Math.sin((i * Math.PI) / 4) * q * 0.8);
  }
  c.fill();
}

/** The low sun's road on the water: bars of gold, wider apart as they come. */
export function path(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(29);
  for (let i = 0; i < 26; i++) {
    const k = (i / 26) ** 1.3;
    const half = w * (0.2 + 0.26 * r()) * (1 - 0.25 * k);
    c.strokeStyle = i % 3 === 0 ? 'rgba(255,250,220,0.95)' : 'rgba(255,214,130,0.85)';
    c.lineWidth = 3 + 5 * k;
    c.lineCap = 'round';
    const cx = x + w * (0.5 + 0.12 * (r() - 0.5));
    c.beginPath();
    c.moveTo(cx - half, y + 5 + (h - 10) * k);
    c.lineTo(cx + half, y + 5 + (h - 10) * k);
    c.stroke();
  }
}
