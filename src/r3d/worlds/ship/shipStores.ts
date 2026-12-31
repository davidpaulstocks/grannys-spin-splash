/** The Pirate Ship's guns and stores, and what is out at sea, painted at load onto the stage's sheet. */

import { ball, box, glow, INK, oval, paint, poly, rrPath, seeded, stroke, type Ctx } from '../toyshop/toyDraw';
import { iron, line, WOOD } from './shipPaint';

const GOLD = '#ffc93c';

/** A gun on its carriage, pointing out over the left rail. */
export function cannon(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.save();
  c.translate(x + w * 0.52, y + h * 0.42);
  c.rotate(0.13);
  poly(c, [[-w * 0.5, -h * 0.13], [w * 0.3, -h * 0.23], [w * 0.38, -h * 0.12], [w * 0.38, h * 0.12], [w * 0.3, h * 0.23], [-w * 0.5, h * 0.13]], iron(0.92), 5);
  ball(c, w * 0.43, 0, h * 0.085, iron(1.1), 4.4);
  for (const [k, b] of [[-0.52, 0.19], [-0.2, 0.19], [0.12, 0.23]] as const) box(c, w * k, -h * b, w * 0.065, h * b * 2, 4, '#d9a03c', 4.4);
  line(c, [[-w * 0.4, -h * 0.075], [w * 0.24, -h * 0.13]], 6, 'rgba(214,226,255,0.6)');
  c.restore();
  poly(c, [[x + w * 0.3, y + h * 0.6], [x + w * 0.5, y + h * 0.5], [x + w * 0.94, y + h * 0.5], [x + w * 0.98, y + h * 0.82], [x + w * 0.24, y + h * 0.82]], '#b5583f', 5);
  for (const k of [0.37, 0.84]) {
    ball(c, x + w * k, y + h * 0.83, h * 0.16, '#8a5238', 5);
    ball(c, x + w * k, y + h * 0.83, h * 0.05, GOLD, 3);
  }
}

/** One cask, standing: slate staves and brass hoops. */
function cask(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x + w * 0.12, y + h * 0.08);
  c.quadraticCurveTo(x - w * 0.08, y + h * 0.5, x + w * 0.12, y + h * 0.96);
  c.quadraticCurveTo(x + w * 0.5, y + h * 1.04, x + w * 0.88, y + h * 0.96);
  c.quadraticCurveTo(x + w * 1.08, y + h * 0.5, x + w * 0.88, y + h * 0.08);
  c.closePath();
  paint(c, x, y, w, h, '#6f8fa3', 5);
  for (const k of [0.28, 0.44, 0.6, 0.76]) line(c, [[x + w * k, y + h * 0.1], [x + w * (0.5 + (k - 0.5) * 1.25), y + h * 0.5], [x + w * k, y + h * 0.98]], 2.6, 'rgba(40,36,70,0.6)');
  for (const k of [0.24, 0.72]) {
    c.beginPath();
    c.moveTo(x + w * 0.02, y + h * k);
    c.quadraticCurveTo(x + w * 0.5, y + h * (k + 0.09), x + w * 0.98, y + h * k);
    c.lineWidth = 15;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 8;
    c.strokeStyle = '#d9a03c';
    c.stroke();
  }
  oval(c, x + w * 0.5, y + h * 0.08, w * 0.38, h * 0.075, '#93b0bd', 4.4);
}
export function barrels(c: Ctx, x: number, y: number, w: number, h: number): void {
  cask(c, x + w * 0.22, y, w * 0.5, h * 0.52);
  cask(c, x, y + h * 0.42, w * 0.52, h * 0.56);
  cask(c, x + w * 0.48, y + h * 0.42, w * 0.52, h * 0.56);
}

/** A sea chest standing open on its gold: teal, with brass corners and no face. */
export function chest(c: Ctx, x: number, y: number, w: number, h: number): void {
  glow(c, x + w * 0.5, y + h * 0.42, w * 0.5, '255,214,90', 0.6);
  rrPath(c, x + w * 0.08, y + h * 0.04, w * 0.84, h * 0.44, 26);
  paint(c, x, y, w, h * 0.5, '#2f7f86', 5);
  rrPath(c, x + w * 0.15, y + h * 0.13, w * 0.7, h * 0.36, 16);
  paint(c, x, y, w, h * 0.5, '#234a5e', 4);
  const r = seeded(5);
  for (let i = 0; i < 26; i++) {
    const k = i / 25;
    oval(c, x + w * (0.14 + 0.72 * k), y + h * (0.52 - 0.17 * Math.sin(k * Math.PI) + r() * 0.05), 14, 11, i % 3 ? GOLD : '#ffe07a', 2.8);
  }
  for (const [i, j, col] of [[0.36, 0.36, '#ff6ba8'], [0.62, 0.32, '#4db3e5'], [0.5, 0.42, '#7fd9a8']] as const)
    poly(c, [[x + w * i - 12, y + h * j], [x + w * i, y + h * j - 13], [x + w * i + 12, y + h * j], [x + w * i, y + h * j + 14]], col, 3);
  box(c, x + w * 0.05, y + h * 0.52, w * 0.9, h * 0.46, 8, '#38939a', 5);
  for (const k of [0.05, 0.83]) box(c, x + w * k, y + h * 0.52, w * 0.12, h * 0.46, 5, '#d9a03c', 4);
  box(c, x + w * 0.42, y + h * 0.5, w * 0.16, h * 0.22, 6, GOLD, 4);
  ball(c, x + w * 0.5, y + h * 0.6, 5, '#5d3732', 0);
}

export function balls(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + 2, y + h * 0.84, w - 4, h * 0.14, 5, WOOD, 4);
  const r = w * 0.152;
  for (const [n, k] of [[3, 0.72], [2, 0.44], [1, 0.17]] as const)
    for (let i = 0; i < n; i++) ball(c, x + w / 2 + (i - (n - 1) / 2) * r * 2, y + h * k, r, '#4d5270', 4.4);
}

export function coil(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (let i = 0; i < 4; i++) {
    const v = y + h * (0.76 - i * 0.16);
    const k = w * (0.48 - i * 0.012);
    c.beginPath();
    c.ellipse(x + w / 2, v, k, h * 0.2, 0, 0, Math.PI * 2);
    c.fillStyle = '#5d3732';
    c.fill();
    for (const [lw, col] of [[25, INK], [17, i % 2 ? '#dcb679' : '#cfa564']] as const) {
      c.lineWidth = lw;
      c.strokeStyle = col;
      c.beginPath();
      c.ellipse(x + w / 2, v, k - 13, h * 0.2 - 6, 0, 0, Math.PI * 2);
      c.stroke();
    }
    for (let j = 0; j < 9; j++) {
      const a = 0.25 + (j / 8) * 2.65;
      const [px, py] = [x + w / 2 + Math.cos(a) * (k - 13), v + Math.sin(a) * (h * 0.2 - 6)];
      line(c, [[px - 4, py - 7], [px + 4, py + 7]], 2.4, '#96683f');
    }
  }
}

export function lantern(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.lineWidth = 5;
  c.strokeStyle = INK;
  c.beginPath();
  c.arc(x + w / 2, y + 14, 11, 0, Math.PI * 2);
  c.stroke();
  poly(c, [[x + w * 0.5, y + 22], [x + w * 0.9, y + h * 0.3], [x + w * 0.1, y + h * 0.3]], '#d9a03c', 5);
  box(c, x + w * 0.16, y + h * 0.3, w * 0.68, h * 0.54, 6, '#fff0a8', 5);
  glow(c, x + w / 2, y + h * 0.58, w * 0.4, '255,176,60', 0.95);
  oval(c, x + w / 2, y + h * 0.6, 9, 18, '#fffbe6', 0);
  for (const k of [0.36, 0.64]) line(c, [[x + w * k, y + h * 0.3], [x + w * k, y + h * 0.84]], 4);
  box(c, x + w * 0.08, y + h * 0.83, w * 0.84, h * 0.15, 5, '#d9a03c', 5);
}

export function crate(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [k, col] of [[0.16, '#ff8a3d'], [0.4, '#ffb52e'], [0.62, '#ff8a3d'], [0.84, '#ffb52e']] as const) ball(c, x + w * k, y + h * 0.26, h * 0.17, col, 4);
  for (const k of [0.28, 0.5, 0.74]) ball(c, x + w * k, y + h * 0.17, h * 0.16, '#ff9d3f', 4);
  box(c, x + 3, y + h * 0.34, w - 6, h * 0.64, 5, '#d39a5c', 5);
  for (const k of [0.55, 0.77]) line(c, [[x + 5, y + h * k], [x + w - 5, y + h * k]], 4);
  for (const k of [0.04, 0.84]) box(c, x + w * k, y + h * 0.34, w * 0.12, h * 0.64, 3, '#b87a48', 4);
}

export function bucket(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w * 0.72, y + 4], [x + w * 0.4, y + h * 0.6]], '#d39a5c', 8);
  poly(c, [[x + w * 0.08, y + h * 0.42], [x + w * 0.92, y + h * 0.42], [x + w * 0.8, y + h * 0.97], [x + w * 0.2, y + h * 0.97]], '#a8683f', 5);
  for (const k of [0.36, 0.64]) line(c, [[x + w * k, y + h * 0.44], [x + w * (0.5 + (k - 0.5) * 0.7), y + h * 0.96]], 3);
  stroke(c, [[x + w * 0.13, y + h * 0.66], [x + w * 0.87, y + h * 0.66]], '#8f98b8', 7);
  oval(c, x + w * 0.5, y + h * 0.42, w * 0.42, h * 0.08, '#8fd8f0', 5);
  for (const [i, j, r] of [[0.3, 0.38, 9], [0.45, 0.36, 12], [0.6, 0.39, 8]] as const) ball(c, x + w * i, y + h * j, r, '#fffdf4', 2.4);
}

/** A far island: a green hump, a beach, two palms. */
export function island(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x + w * 0.12, y + h * 0.9);
  c.quadraticCurveTo(x + w * 0.3, y + h * 0.3, x + w * 0.46, y + h * 0.5);
  c.quadraticCurveTo(x + w * 0.62, y + h * 0.08, x + w * 0.86, y + h * 0.9);
  c.closePath();
  paint(c, x, y + h * 0.2, w, h * 0.7, '#6fb58c', 4);
  oval(c, x + w * 0.5, y + h * 0.92, w * 0.48, h * 0.075, '#ffdf9c', 4);
  for (const [k, d] of [[0.16, 1], [0.24, -1]] as const) {
    const [px, py] = [x + w * k + d * 8, y + h * (0.3 + (d > 0 ? 0 : 0.12))];
    stroke(c, [[x + w * k, y + h * 0.9], [px, py]], '#a8683f', 6);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (1.05 + 0.225 * i);
      stroke(c, [[px, py], [px + Math.cos(a) * 24, py + Math.sin(a) * 15 + 4]], '#4fa45f', 7);
    }
  }
}

/** Another ship, far off, her sails lit pink and gold. */
export function galleon(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [k, t, b, wide] of [[0.3, 0.16, 0.66, 0.3], [0.62, 0.04, 0.66, 0.38]] as const) {
    const m = x + w * k;
    stroke(c, [[m, y + h * t], [m, y + h * 0.76]], '#a8683f', 5);
    for (const [i, j] of [[t + 0.03, (t + b) / 2 - 0.02], [(t + b) / 2 + 0.01, b]] as const) {
      const half = (w * wide * (i < 0.3 ? 0.8 : 1)) / 2;
      c.beginPath();
      c.moveTo(m - half, y + h * i);
      c.lineTo(m + half, y + h * i);
      c.quadraticCurveTo(m + half * 1.35, y + h * (i + j) * 0.5, m + half * 1.05, y + h * j);
      c.quadraticCurveTo(m, y + h * (j - 0.05), m - half * 1.05, y + h * j);
      c.quadraticCurveTo(m - half * 0.8, y + h * (i + j) * 0.5, m - half, y + h * i);
      c.closePath();
      paint(c, m - half, y + h * i, half * 2.2, h * (j - i), '#ffe6c0', 3.6);
    }
    poly(c, [[m, y + h * t - 4], [m + 24, y + h * t + 2], [m, y + h * t + 10]], '#ff6ba8', 2.6);
  }
  poly(c, [[x + w * 0.02, y + h * 0.72], [x + w * 0.14, y + h * 0.77], [x + w * 0.8, y + h * 0.77], [x + w * 0.98, y + h * 0.66], [x + w * 0.86, y + h * 0.99], [x + w * 0.14, y + h * 0.99]], '#96543a', 4);
  line(c, [[x + w * 0.1, y + h * 0.84], [x + w * 0.9, y + h * 0.84]], 5, GOLD);
}

export function dolphin(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x + w * 0.98, y + h * 0.56);
  c.quadraticCurveTo(x + w * 0.86, y + h * 0.42, x + w * 0.8, y + h * 0.36);
  c.quadraticCurveTo(x + w * 0.68, y + h * 0.2, x + w * 0.54, y + h * 0.22);
  c.lineTo(x + w * 0.4, y + h * 0.02);
  c.quadraticCurveTo(x + w * 0.42, y + h * 0.2, x + w * 0.36, y + h * 0.28);
  c.quadraticCurveTo(x + w * 0.2, y + h * 0.4, x + w * 0.13, y + h * 0.62);
  c.lineTo(x + w * 0.01, y + h * 0.72);
  c.lineTo(x + w * 0.1, y + h * 0.8);
  c.lineTo(x + w * 0.1, y + h * 0.98);
  c.quadraticCurveTo(x + w * 0.22, y + h * 0.9, x + w * 0.22, y + h * 0.76);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.7, x + w * 0.78, y + h * 0.72);
  c.quadraticCurveTo(x + w * 0.9, y + h * 0.68, x + w * 0.98, y + h * 0.56);
  c.closePath();
  paint(c, x, y, w, h, '#5f8fc4', 4.4);
  poly(c, [[x + w * 0.42, y + h * 0.66], [x + w * 0.76, y + h * 0.56], [x + w * 0.9, y + h * 0.62], [x + w * 0.76, y + h * 0.69]], '#eaf6ff', 0);
  c.fillStyle = INK;
  c.beginPath();
  c.arc(x + w * 0.79, y + h * 0.48, 4.5, 0, Math.PI * 2);
  c.fill();
}

export function sparkle(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy] = [x + w / 2, y + h / 2];
  glow(c, cx, cy, w * 0.4, '255,232,150', 0.8);
  c.fillStyle = '#fffbe0';
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4;
    const r = (i % 2 ? 0.09 : 0.48) * w;
    c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  c.fill();
}

/** One swell's back: a dark hollow under a pale broken lip. It meets itself at the ends and the middle. */
export function crest(c: Ctx, x: number, y: number, w: number, h: number): void {
  const top = (u: number): number => y + h * (0.36 + 0.16 * Math.sin(u * Math.PI * 4) + 0.07 * Math.sin(u * Math.PI * 8 + 1));
  const run = (dy: number, back: number): void => {
    c.beginPath();
    for (let i = 0; i <= 64; i++) c.lineTo(x + (w * i) / 64, top(i / 64) + dy);
    for (let i = 64; i >= 0; i--) c.lineTo(x + (w * i) / 64, top(i / 64) + dy + back * (0.6 + 0.4 * Math.sin((i / 64) * Math.PI * 12)));
    c.closePath();
  };
  c.fillStyle = 'rgba(14,66,112,0.42)';
  run(8, h * 0.34);
  c.fill();
  c.fillStyle = 'rgba(255,248,226,0.92)';
  run(-4, h * 0.17);
  c.fill();
}

export function plash(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [k, up, r] of [[0.14, 0.7, 10], [0.3, 0.34, 13], [0.5, 0.18, 15], [0.7, 0.36, 13], [0.86, 0.7, 10]] as const) {
    stroke(c, [[x + w * (0.5 + (k - 0.5) * 0.5), y + h * 0.95], [x + w * k, y + h * up]], '#bfeafa', r * 0.9, false);
    ball(c, x + w * k, y + h * up, r, '#f4fdff', 3);
  }
}

export function gull(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const k of [0.46, 0.56]) line(c, [[x + w * k, y + h * 0.72], [x + w * k, y + h]], 4, '#ff8a3d');
  poly(c, [[x + 2, y + h * 0.56], [x + w * 0.4, y + h * 0.34], [x + w * 0.4, y + h * 0.7]], '#8f98b8', 3.4);
  oval(c, x + w * 0.5, y + h * 0.54, w * 0.25, h * 0.27, '#fffdf4', 3.6);
  oval(c, x + w * 0.42, y + h * 0.52, w * 0.2, h * 0.15, '#a9b3cc', 3);
  ball(c, x + w * 0.73, y + h * 0.27, h * 0.22, '#fffdf4', 3.6);
  poly(c, [[x + w * 0.84, y + h * 0.22], [x + w * 0.99, y + h * 0.32], [x + w * 0.84, y + h * 0.4]], '#ffb52e', 3);
  c.fillStyle = INK;
  c.beginPath();
  c.arc(x + w * 0.76, y + h * 0.23, 4, 0, Math.PI * 2);
  c.fill();
}

export function flat(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#ffffff';
  c.fillRect(x, y, w, h);
}
export const halo = (c: Ctx, x: number, y: number, w: number, h: number): void => glow(c, x + w / 2, y + h / 2, w / 2, '255,206,96', 0.85);
