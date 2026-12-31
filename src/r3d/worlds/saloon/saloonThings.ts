/** What lies about the frontier street and the desert behind it, painted in code. */

import { ball, box, INK, oval, paint, poly, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

type Pt = readonly [number, number];
const TAU = Math.PI * 2;

/** A table mountain in the evening haze: banded rock, a lit face and a violet one, scree at its foot. */
export function mesa(c: Ctx, x: number, y: number, w: number, h: number, seed: number): void {
  const r = seeded(seed);
  const top: Pt[] = [];
  const steps: readonly Pt[] = [
    [0, 1], [0.08, 0.78], [0.17, 0.66], [0.2, 0.24], [0.26, 0.12], [0.43, 0.06], [0.52, 0.1], [0.55, 0.5],
    [0.62, 0.56], [0.65, 0.34], [0.78, 0.3], [0.82, 0.62], [0.92, 0.8], [1, 1],
  ];
  for (const [tx, ty] of steps)
    top.push([x + w * Math.min(1, Math.max(0, tx + (tx > 0 && tx < 1 ? (r() - 0.5) * 0.03 : 0))), y + h * ty]);
  const trace = (): void => {
    c.beginPath();
    top.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.closePath();
  };
  c.save();
  trace();
  c.clip();
  const g = c.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#f0936c');
  g.addColorStop(0.45, '#d9786e');
  g.addColorStop(1, '#a8688e');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 ? 'rgba(255,214,160,0.3)' : 'rgba(116,52,104,0.2)';
    const by = y + h * (0.1 + i * 0.1);
    c.beginPath();
    c.moveTo(x, by);
    for (let k = 0; k <= 12; k++) c.lineTo(x + (k * w) / 12, by + (r() - 0.5) * 5);
    c.lineTo(x + w, by + h * 0.045);
    c.lineTo(x, by + h * 0.045);
    c.fill();
  }
  for (let i = 0; i < 16; i++) {
    const cx = x + r() * w;
    c.fillStyle = 'rgba(104,44,100,0.24)';
    c.fillRect(cx, y + h * (0.1 + r() * 0.3), 3 + r() * 5, h * (0.2 + r() * 0.3));
  }
  const foot = c.createLinearGradient(0, y + h * 0.7, 0, y + h);
  foot.addColorStop(0, 'rgba(250,200,150,0)');
  foot.addColorStop(1, 'rgba(250,200,150,0.85)');
  c.fillStyle = foot;
  c.fillRect(x, y + h * 0.7, w, h * 0.3);
  c.restore();
}

/** The town's water tower on its four legs. */
export function tower(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  for (const [a, b] of [[0.3, 0.2], [0.7, 0.8]] as const) stroke(c, [[px(a), py(0.5)], [px(b), py(0.98)]], '#a87058', 9);
  stroke(c, [[px(0.27), py(0.6)], [px(0.78), py(0.9)]], '#96604e', 6);
  stroke(c, [[px(0.73), py(0.6)], [px(0.22), py(0.9)]], '#96604e', 6);
  box(c, px(0.12), py(0.5), w * 0.76, h * 0.045, 3, '#c98f66', 3);
  box(c, px(0.16), py(0.2), w * 0.68, h * 0.31, 8, '#cf9468', 3.4);
  for (let i = 1; i < 6; i++) stroke(c, [[px(0.16 + i * 0.113), py(0.21)], [px(0.16 + i * 0.113), py(0.5)]], '#a86c50', 2.4, false);
  for (const t of [0.26, 0.43]) box(c, px(0.145), py(t), w * 0.71, h * 0.022, 3, '#6b6f8c', 2.2);
  poly(c, [[px(0.06), py(0.21)], [px(0.5), py(0.02)], [px(0.94), py(0.21)]], '#c8493f', 3.4);
  oval(c, px(0.5), py(0.345), w * 0.11, h * 0.058, '#7fc8dc', 2.6);
}

/** A covered wagon, its canvas patched with a red bandana. */
export function wagon(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  c.beginPath();
  c.moveTo(px(0.08), py(0.62));
  c.bezierCurveTo(px(-0.02), py(0.0), px(0.16), py(0.04), px(0.5), py(0.09));
  c.bezierCurveTo(px(0.84), py(0.04), px(1.02), py(0), px(0.92), py(0.62));
  c.closePath();
  paint(c, x, y, w, h * 0.62, '#fbefd4', 3.6);
  for (const t of [0.3, 0.5, 0.7]) stroke(c, [[px(t), py(0.09)], [px(0.5 + (t - 0.5) * 0.9), py(0.6)]], '#d9c096', 3, false);
  box(c, px(0.06), py(0.58), w * 0.88, h * 0.18, 6, '#b87350', 3.4);
  stroke(c, [[px(0.08), py(0.67)], [px(0.92), py(0.67)]], '#965640', 2.6, false);
  spokes(c, px(0.24), py(0.78), h * 0.2);
  spokes(c, px(0.76), py(0.78), h * 0.2);
}

function spokes(c: Ctx, cx: number, cy: number, r: number): void {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.2;
    stroke(c, [[cx, cy], [cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86]], '#d99a62', r * 0.1);
  }
  c.beginPath();
  c.arc(cx, cy, r * 0.88, 0, TAU);
  c.lineWidth = r * 0.3;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = r * 0.19;
  c.strokeStyle = '#c4804e';
  c.stroke();
  c.lineWidth = r * 0.05;
  c.strokeStyle = 'rgba(255,238,200,0.6)';
  c.stroke();
  ball(c, cx, cy, r * 0.22, '#d9564e', 2.6);
}

/** A cart wheel leaning on a post. */
export function wheel(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.72, y + h * 0.16, w * 0.13, h * 0.82, 4, '#b87350');
  spokes(c, x + w * 0.44, y + h * 0.56, w * 0.43);
}

/** A wooden trough brimming with water. */
export function trough(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const t of [0.12, 0.8]) box(c, x + w * t, y + h * 0.6, w * 0.08, h * 0.38, 3, '#96604e');
  box(c, x + w * 0.02, y + h * 0.2, w * 0.96, h * 0.2, 6, '#a86c50');
  box(c, x + w * 0.06, y + h * 0.23, w * 0.88, h * 0.15, 5, '#6cc4e4', 2.4);
  c.fillStyle = 'rgba(255,255,255,0.7)';
  for (const [a, b] of [[0.14, 0.2], [0.5, 0.26]] as const) c.fillRect(x + w * a, y + h * 0.27, w * b, 3);
  box(c, x, y + h * 0.36, w, h * 0.42, 7, '#cf9468');
  stroke(c, [[x + 8, y + h * 0.57], [x + w - 8, y + h * 0.57]], '#a86c50', 2.6, false);
  for (const t of [0.12, 0.84]) box(c, x + w * t, y + h * 0.33, w * 0.05, h * 0.48, 2, '#6b6f8c', 2.2);
}

/** A hitching rail with a looped rope. */
export function hitch(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const t of [0.08, 0.84]) {
    box(c, x + w * t, y + h * 0.06, w * 0.075, h * 0.92, 5, '#b87350');
    ball(c, x + w * (t + 0.037), y + h * 0.1, w * 0.036, '#d99a62', 2.6);
  }
  box(c, x, y + h * 0.2, w, h * 0.14, 6, '#cf9468');
  c.beginPath();
  c.ellipse(x + w * 0.42, y + h * 0.48, w * 0.06, h * 0.26, 0, 0, TAU);
  for (const [lw, col] of [[8, INK], [4.4, '#f2d08a']] as const) {
    c.lineWidth = lw;
    c.strokeStyle = col;
    c.stroke();
  }
  box(c, x + w * 0.345, y + h * 0.17, w * 0.15, h * 0.2, 5, '#f2d08a', 2.6);
}

function barrel(c: Ctx, cx: number, foot: number, w: number, h: number, col: string): void {
  c.beginPath();
  c.moveTo(cx - w * 0.4, foot - h);
  c.quadraticCurveTo(cx - w * 0.6, foot - h / 2, cx - w * 0.4, foot);
  c.lineTo(cx + w * 0.4, foot);
  c.quadraticCurveTo(cx + w * 0.6, foot - h / 2, cx + w * 0.4, foot - h);
  c.closePath();
  paint(c, cx - w / 2, foot - h, w, h, col);
  for (const t of [-0.2, 0, 0.2])
    stroke(c, [[cx + t * w, foot - h + 4], [cx + t * w * 1.3, foot - h / 2], [cx + t * w, foot - 4]], shade(col, 0.8), 2.2, false);
  for (const t of [0.2, 0.8]) box(c, cx - w * 0.48, foot - h * t - h * 0.045, w * 0.96, h * 0.09, 3, '#6b6f8c', 2.2);
  oval(c, cx, foot - h, w * 0.4, h * 0.085, col === '#cf9468' ? '#e4b48a' : '#c98f66');
}

export function barrels(c: Ctx, x: number, y: number, w: number, h: number): void {
  barrel(c, x + w * 0.68, y + h * 0.9, w * 0.5, h * 0.7, '#b87350');
  barrel(c, x + w * 0.31, y + h * 0.98, w * 0.54, h * 0.74, '#cf9468');
}

/** A saguaro with pink flowers. */
export function cactus(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  const green = '#6fb07a';
  const arm = (pts: readonly Pt[], wide: number): void => {
    stroke(c, pts, green, wide);
    stroke(c, pts.map(([a, b]) => [a - wide * 0.2, b] as const), '#97cf94', wide * 0.2, false);
  };
  arm([[px(0.5), py(0.66)], [px(0.16), py(0.6)], [px(0.16), py(0.36)]], w * 0.17);
  arm([[px(0.5), py(0.54)], [px(0.85), py(0.5)], [px(0.85), py(0.26)]], w * 0.16);
  arm([[px(0.5), py(0.94)], [px(0.5), py(0.14)]], w * 0.26);
  c.fillStyle = '#fdf7e6';
  for (let i = 0; i < 14; i++) c.fillRect(px(0.42 + (i % 3) * 0.08), py(0.18 + i * 0.053), 3, 6);
  for (const [a, b] of [[0.5, 0.075], [0.16, 0.31], [0.85, 0.21]] as const) ball(c, px(a), py(b), w * 0.075, '#f58ab0', 2.6);
  oval(c, px(0.5), py(0.965), w * 0.3, h * 0.028, '#c9916c', 2.4);
}

/** Dry sage. */
export function bush(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(6);
  for (const [t, k, s] of [[0.24, 0.66, 0.2], [0.76, 0.68, 0.2], [0.5, 0.5, 0.29]] as const) oval(c, x + w * t, y + h * k, w * s, h * s * 1.5, '#a9b07c');
  for (let i = 0; i < 26; i++) {
    const a = x + w * (0.12 + r() * 0.76);
    const b = y + h * (0.4 + r() * 0.5);
    stroke(c, [[a, b], [a + (r() - 0.5) * 12, b - 10]], r() < 0.5 ? '#cdd09a' : '#7f8c66', 2.4, false);
  }
}

export function hay(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(4);
  box(c, x + w * 0.03, y + h * 0.1, w * 0.94, h * 0.88, 9, '#f0c65c');
  for (let i = 0; i < 60; i++) {
    const a = x + w * (0.08 + r() * 0.8);
    const b = y + h * (0.18 + r() * 0.7);
    stroke(c, [[a, b], [a + 8 + r() * 8, b + (r() - 0.5) * 7]], r() < 0.5 ? '#ffe49a' : '#cf9a3e', 2, false);
  }
  for (const t of [0.27, 0.68]) box(c, x + w * t, y + h * 0.08, w * 0.035, h * 0.92, 2, '#d9564e', 2.2);
}

export function sacks(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [t, k] of [[0.02, 0.46], [0.5, 0.46], [0.25, 0.06]] as const) {
    box(c, x + w * t, y + h * k, w * 0.48, h * 0.52, 20, '#e6cda0');
    box(c, x + w * (t + 0.15), y + h * (k + 0.17), w * 0.18, h * 0.17, 5, '#4fa8a4', 0);
  }
}

/** A tumbleweed: a ball of dry twigs. */
export function weed(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(19);
  const cx = x + w / 2;
  const cy = y + h / 2;
  oval(c, cx, cy, w * 0.43, h * 0.43, '#b98a52', 3);
  for (let i = 0; i < 34; i++) {
    const a = r() * TAU;
    const k = w * (0.14 + r() * 0.32);
    c.beginPath();
    c.ellipse(cx + (r() - 0.5) * w * 0.12, cy + (r() - 0.5) * h * 0.12, k, k * (0.35 + r() * 0.5), a, 0, TAU * (0.5 + r() * 0.5));
    c.lineWidth = 2.6;
    c.strokeStyle = ['#e2ba78', '#8a5c3c', '#f2d49a'][i % 3] as string;
    c.stroke();
  }
}
