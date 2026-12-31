/** The Jungle's old stones, each painted into its box on the sheet: the temple's courses and stair, its shrine, the slabs of the causeway, the cliff, the pool, the carved cat and the broken pillar. All moss-edged. */

import { box, glow, INK, oval, poly, rrPath, seeded, stroke, type Ctx } from '../toyshop/toyDraw';
import { flower, leaf, tone } from './jungleLeaves';

const STONE = '#d9ccab';
const MOSSES = ['#9bd45f', '#7cc45c', '#5fae5a'] as const;

/** Moss hanging over an edge from `x` for `w`, in small rounded drips. */
function moss(c: Ctx, x: number, y: number, w: number, deep: number, seed: number, share = 0.7): void {
  const r = seeded(seed);
  for (let i = 0; i < w / 9; i++) {
    if (r() > share) continue;
    const cx = x + 5 + i * 9;
    const d = deep * (0.35 + r() * 0.65);
    c.fillStyle = MOSSES[Math.floor(r() * 3)] as string;
    c.beginPath();
    c.ellipse(cx, y, 8, d, 0, 0, Math.PI);
    c.fill();
    c.beginPath();
    c.ellipse(cx, y + 1, 9, 4.5, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/** One course of a temple's step: big blocks, a carved band, moss over the top edge. Its ends meet the next length. */
export function course(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(17);
  c.fillStyle = tone(STONE, 0.62);
  c.fillRect(x, y, w, h);
  let at = x;
  for (const n of [0.13, 0.17, 0.12, 0.16, 0.14, 0.15, 0.13]) {
    const bw = n * w;
    c.fillStyle = tone(STONE, 0.9 + r() * 0.24);
    c.fillRect(at + 2, y + 3, bw - 4, h * 0.6);
    c.fillStyle = 'rgba(255,250,224,0.55)';
    c.fillRect(at + 2, y + 3, bw - 4, 4);
    c.fillStyle = 'rgba(70,60,90,0.24)';
    c.fillRect(at + bw - 7, y + 3, 5, h * 0.6);
    at += bw;
  }
  // The carved band: squared spirals.
  c.fillStyle = tone(STONE, 0.86);
  c.fillRect(x, y + h * 0.66, w, h * 0.3);
  c.strokeStyle = 'rgba(94,72,92,0.8)';
  c.lineWidth = 3.4;
  c.lineJoin = 'miter';
  const step = w / 12;
  for (let i = 0; i < 12; i++) {
    const l = x + i * step + step * 0.16;
    const [t, b, q] = [y + h * 0.72, y + h * 0.91, step * 0.68];
    c.beginPath();
    c.moveTo(l, b);
    c.lineTo(l, t);
    c.lineTo(l + q, t);
    c.lineTo(l + q, b - 1);
    c.lineTo(l + q * 0.4, b - 1);
    c.lineTo(l + q * 0.4, (t + b) / 2 + 1);
    c.stroke();
  }
  moss(c, x, y + 2, w, h * 0.34, 3, 0.62);
  c.fillStyle = INK;
  c.globalAlpha = 0.75;
  c.fillRect(x, y, w, 2.6);
  c.fillRect(x, y + h - 3, w, 3);
  c.globalAlpha = 1;
}

/** The flat top of a step: paving with moss in its joints. */
export function ledge(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = tone(STONE, 1.16);
  c.fillRect(x, y, w, h);
  const r = seeded(9);
  for (let i = 0; i < 40; i++) {
    c.fillStyle = MOSSES[i % 3] as string;
    c.globalAlpha = 0.75;
    c.beginPath();
    c.ellipse(x + r() * w, y + (r() < 0.6 ? r() * h * 0.3 : r() * h), 6 + r() * 16, 3 + r() * 5, 0, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}

/** The stair up the front: treads lit, risers in shade, worn in the middle. */
export function stair(c: Ctx, x: number, y: number, w: number, h: number): void {
  const n = 12;
  for (let i = 0; i < n; i++) {
    const [t, q] = [y + (i * h) / n, h / n];
    c.fillStyle = tone(STONE, 1.24);
    c.fillRect(x, t, w, q * 0.52);
    c.fillStyle = tone(STONE, 0.74);
    c.fillRect(x, t + q * 0.52, w, q * 0.48);
    c.fillStyle = 'rgba(47,35,66,0.5)';
    c.fillRect(x, t + q - 1.6, w, 1.6);
  }
  const r = seeded(26);
  for (let i = 0; i < 16; i++) {
    c.fillStyle = MOSSES[i % 3] as string;
    c.beginPath();
    c.ellipse(x + (r() < 0.5 ? r() * 0.16 : 1 - r() * 0.16) * w, y + r() * h, 6 + r() * 8, 3 + r() * 3, 0, 0, 7);
    c.fill();
  }
}

/** The shrine on the top: a doorway with a warm light in it, a carved smiling sun over it, a crest of stones and ferns. */
export function shrine(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  for (let i = 0; i < 5; i++) box(c, px(0.16 + i * 0.14), py(i === 2 ? 0.02 : 0.08), w * 0.12, h * 0.2, 4, tone(STONE, 1.06), 3.2);
  box(c, px(0.02), py(0.2), w * 0.96, h * 0.15, 5, tone(STONE, 1.08), 3.6);
  box(c, px(0.08), py(0.34), w * 0.84, h * 0.66, 3, STONE, 3.6);
  c.fillStyle = INK;
  c.fillRect(px(0.34), py(0.52), w * 0.32, h * 0.48);
  const g = c.createLinearGradient(0, py(0.52), 0, py(1));
  g.addColorStop(0, '#6b3f4e');
  g.addColorStop(1, '#ffb64c');
  c.fillStyle = g;
  c.fillRect(px(0.36), py(0.545), w * 0.28, h * 0.46);
  glow(c, px(0.5), py(0.92), w * 0.2, '255,236,150', 0.9);
  for (const t of [0.18, 0.82])
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = 'rgba(94,72,92,0.7)';
      c.lineWidth = 3.4;
      c.strokeRect(px(t) - w * 0.055, py(0.56 + i * 0.14), w * 0.11, h * 0.09);
    }
  // The carved sun.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    stroke(c, [[px(0.5) + Math.cos(a) * h * 0.09, py(0.31) + Math.sin(a) * h * 0.09], [px(0.5) + Math.cos(a) * h * 0.13, py(0.31) + Math.sin(a) * h * 0.13]], '#ffc94a', 4);
  }
  oval(c, px(0.5), py(0.31), h * 0.095, h * 0.095, '#ffd76a', 3);
  c.strokeStyle = INK;
  c.lineWidth = 2.8;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.arc(px(0.5) + s * h * 0.038, py(0.3), h * 0.018, Math.PI, 0);
    c.stroke();
  }
  c.beginPath();
  c.arc(px(0.5), py(0.32), h * 0.042, 0.2, Math.PI - 0.2);
  c.stroke();
  moss(c, px(0.03), py(0.21), w * 0.94, h * 0.13, 41, 0.42);
  for (const t of [0.1, 0.9]) for (const a of [-2.1, -1.57, -1.04]) leaf(c, px(t), py(0.22), h * 0.14, 12, a, '#6cc35a', 2.2);
}

/** Two rows of the causeway's slabs, moss and small flowers between. Its foot meets the next length's head. */
export function flag(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(63);
  for (const [row, cuts] of [[0, [0.05, 0.36, 0.7, 0.95]], [1, [0.02, 0.29, 0.6, 0.97]]] as const)
    for (let i = 0; i < 3; i++) {
      const [a, b] = [cuts[i] ?? 0, cuts[i + 1] ?? 1];
      const [l, t, q, k] = [x + a * w + 4, y + (row * h) / 2 + 4, (b - a) * w - 8, h / 2 - 8];
      rrPath(c, l, t + 4, q, k, 11);
      c.fillStyle = 'rgba(52,70,66,0.55)';
      c.fill();
      rrPath(c, l, t, q, k, 11);
      const g = c.createLinearGradient(l, t, l + q * 0.5, t + k);
      g.addColorStop(0, tone('#e6dabb', 1.2));
      g.addColorStop(1, tone('#d8c9a6', 0.92 + r() * 0.12));
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = 'rgba(110,92,98,0.6)';
      c.lineWidth = 2.4;
      c.stroke();
      c.strokeStyle = 'rgba(120,100,104,0.4)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(l + q * (0.2 + r() * 0.5), t + 2);
      c.lineTo(l + q * (0.3 + r() * 0.3), t + k * 0.5);
      c.lineTo(l + q * (0.2 + r() * 0.6), t + k * 0.85);
      c.stroke();
      for (let m = 0; m < 4; m++) {
        c.fillStyle = MOSSES[m % 3] as string;
        c.beginPath();
        c.ellipse(l + (r() < 0.5 ? r() * 0.12 : 1 - r() * 0.12) * q, t + r() * k, 7 + r() * 7, 4 + r() * 4, 0, 0, 7);
        c.fill();
      }
    }
}

/** The cliff the water falls from: stacked boulders, dark behind the fall, moss and ferns on every shelf. */
export function cliff(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  c.beginPath();
  for (const [i, [a, b]] of ([[0.02, 1], [0.03, 0.5], [0.12, 0.3], [0.2, 0.08], [0.36, 0.03], [0.64, 0.05], [0.8, 0.02], [0.92, 0.2], [0.97, 0.55], [0.98, 1]] as const).entries())
    if (i) c.lineTo(px(a), py(b));
    else c.moveTo(px(a), py(b));
  c.closePath();
  const g = c.createLinearGradient(px(0), py(0), px(1), py(0.6));
  g.addColorStop(0, '#b3b7a4');
  g.addColorStop(0.5, '#848f92');
  g.addColorStop(1, '#69707f');
  c.fillStyle = g;
  c.lineWidth = 6;
  c.strokeStyle = INK;
  c.lineJoin = 'round';
  c.stroke();
  c.fill();
  c.fillStyle = 'rgba(40,54,84,0.5)';
  c.fillRect(px(0.3), py(0.05), w * 0.4, h * 0.95);
  for (const [a, b, q, k, col] of [
    [0.03, 0.62, 0.3, 0.36, '#a4aa9e'], [0.68, 0.66, 0.29, 0.33, '#7d8790'], [0.1, 0.32, 0.24, 0.32, '#b7bba6'], [0.7, 0.34, 0.24, 0.34, '#8d969a'], [0.17, 0.06, 0.18, 0.28, '#c3c6ae'], [0.66, 0.05, 0.2, 0.3, '#9ba3a0'],
  ] as const)
    box(c, px(a), py(b), q * w, k * h, 18, col, 3);
  for (const [a, b, q] of [[0.03, 0.64, 0.28], [0.7, 0.68, 0.26], [0.11, 0.34, 0.22], [0.71, 0.36, 0.22], [0.18, 0.08, 0.17], [0.66, 0.07, 0.2]] as const) moss(c, px(a), py(b), q * w, 20, Math.round(a * 90 + b * 9), 0.85);
  for (const [a, b] of [[0.1, 0.32], [0.88, 0.34], [0.22, 0.07], [0.8, 0.06], [0.06, 0.63]] as const) for (const q of [-2.5, -1.95, -1.4, -0.8]) leaf(c, px(a), py(b), 32, 12, q, q < -1.6 ? '#5fb65a' : '#86cf56', 2.2);
}

/** The pool at its foot, lying flat: pale at the fall, blue at the rim, round stones and lily pads. */
export function pool(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy] = [x + w / 2, y + h / 2];
  oval(c, cx, cy, w * 0.48, h * 0.46, '#c9c4ac', 3);
  c.beginPath();
  c.ellipse(cx, cy, w * 0.43, h * 0.4, 0, 0, 7);
  const g = c.createRadialGradient(cx, cy - h * 0.25, 6, cx, cy, w * 0.46);
  g.addColorStop(0, '#e8fbff');
  g.addColorStop(0.4, '#7fd8ec');
  g.addColorStop(1, '#3f9fd0');
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = INK;
  c.stroke();
  for (let i = 0; i < 17; i++) {
    const a = (i / 17) * Math.PI * 2;
    oval(c, cx + Math.cos(a) * w * 0.445, cy + Math.sin(a) * h * 0.42, 13 + (i % 3) * 3, 11 + (i % 2) * 3, i % 2 ? '#b9b9a6' : '#a1a79f', 2.4);
  }
  for (const [a, b, q] of [[-0.24, 0.16, 20], [0.26, 0.06, 17], [0.08, 0.25, 15]] as const) {
    c.beginPath();
    c.moveTo(cx + a * w, cy + b * h);
    c.arc(cx + a * w, cy + b * h, q, 0.5, Math.PI * 2 - 0.1);
    c.closePath();
    c.fillStyle = '#7ccb58';
    c.fill();
    c.lineWidth = 2.6;
    c.strokeStyle = INK;
    c.stroke();
  }
  flower(c, cx - 0.24 * w, cy + 0.16 * h, 13, '#ff8fc4');
}

/** A carved stone cat, half asleep and half covered in moss, a flower behind its ear. */
export function statue(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  const col = '#c9c6ae';
  box(c, px(0.06), py(0.84), w * 0.88, h * 0.15, 6, tone(col, 0.86), 3.6);
  box(c, px(0.16), py(0.52), w * 0.68, h * 0.35, 26, col, 3.8);
  for (const s of [-1, 1]) box(c, px(0.5 + s * 0.17) - w * 0.1, py(0.72), w * 0.2, h * 0.15, 12, tone(col, 1.12), 3.2);
  for (const s of [-1, 1]) poly(c, [[px(0.5 + s * 0.2), py(0.12)], [px(0.5 + s * 0.42), py(0.02)], [px(0.5 + s * 0.41), py(0.26)]], tone(col, 0.96), 3.8);
  box(c, px(0.08), py(0.09), w * 0.84, h * 0.47, 34, tone(col, 1.06), 4);
  c.strokeStyle = 'rgba(94,72,92,0.85)';
  c.lineWidth = 5;
  c.lineCap = 'round';
  for (const s of [-1, 1]) {
    c.beginPath();
    c.arc(px(0.5 + s * 0.2), py(0.27), w * 0.09, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
    for (const k of [0, 1]) {
      c.beginPath();
      c.moveTo(px(0.5 + s * 0.24), py(0.4 + k * 0.05));
      c.lineTo(px(0.5 + s * 0.37), py(0.385 + k * 0.07));
      c.stroke();
    }
  }
  oval(c, px(0.5), py(0.35), w * 0.06, h * 0.025, '#e09a9a', 2.6);
  c.beginPath();
  c.arc(px(0.44), py(0.385), w * 0.06, 0, Math.PI);
  c.arc(px(0.56), py(0.385), w * 0.06, Math.PI, 0, true);
  c.stroke();
  for (const t of [0.36, 0.5, 0.64]) stroke(c, [[px(t), py(0.11)], [px(0.5 + (t - 0.5) * 0.7), py(0.18)]], '#a39c94', 5, false);
  moss(c, px(0.12), py(0.115), w * 0.5, h * 0.07, 7, 0.8);
  moss(c, px(0.08), py(0.85), w * 0.84, h * 0.07, 71, 0.7);
  flower(c, px(0.84), py(0.13), 18, '#ff6fae');
}

/** A broken pillar with a ring of carving, a vine up it. */
export function pillar(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  box(c, px(0.06), py(0.88), w * 0.88, h * 0.11, 5, tone(STONE, 0.92), 3.4);
  poly(c, [[px(0.18), py(0.9)], [px(0.2), py(0.1)], [px(0.4), py(0.03)], [px(0.56), py(0.1)], [px(0.7), py(0.05)], [px(0.8), py(0.16)], [px(0.82), py(0.9)]], STONE, 3.8);
  for (const t of [0.3, 0.52, 0.72]) stroke(c, [[px(0.19), py(t)], [px(0.81), py(t)]], 'rgba(94,72,92,0.6)', 3, false);
  box(c, px(0.14), py(0.36), w * 0.72, h * 0.1, 4, tone(STONE, 1.1), 3);
  for (let i = 0; i < 3; i++) oval(c, px(0.3 + i * 0.2), py(0.41), w * 0.06, w * 0.06, '#e8a84c', 2.2);
  stroke(c, [[px(0.2), py(0.88)], [px(0.7), py(0.7)], [px(0.3), py(0.52)], [px(0.68), py(0.26)], [px(0.5), py(0.1)]], '#6fbf55', 6);
  for (const [a, b, q] of [[0.7, 0.7, 0.3], [0.32, 0.53, 2.6], [0.66, 0.27, 0.2], [0.5, 0.78, 2]] as const) leaf(c, px(a), py(b), 26, 14, q, '#86cf56', 2.2);
  moss(c, px(0.2), py(0.11), w * 0.56, h * 0.06, 5, 0.8);
}

/** Round river stones with moss on. */
export function rocks(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  for (const [a, b, q, k, col] of [[0.3, 0.6, 0.27, 0.36, '#a9ae9f'], [0.72, 0.68, 0.25, 0.29, '#959d9c'], [0.5, 0.8, 0.2, 0.17, '#bcbca8']] as const) oval(c, px(a), py(b), q * w, k * h, col, 3.6);
  moss(c, px(0.14), py(0.34), w * 0.32, h * 0.2, 11, 0.9);
  moss(c, px(0.6), py(0.46), w * 0.26, h * 0.16, 12, 0.9);
  for (const a of [-2.4, -1.8, -1.2, -0.6]) leaf(c, px(0.5), py(0.5), 40, 15, a, '#6cc35a', 2.6);
}
