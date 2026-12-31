/** The Haunted House's joinery, painted in code: striped paper over teal panelling, the fireplace, the door with too many locks, the far wall, the stairs' boards. */

import { INK, LINE, ball, box, glow, oval, poly, rrPath, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';
import { PORTRAIT, WINDOW } from './haunted.data';
import { portrait, TILT } from './hauntedPortraits';

const PAPER = '#9a80cc';
const PANEL = '#66a6b2';
const WOOD = '#8d5a6a';
const GILT = '#e8b04c';
const PLUM = '#2f2250';

/** Paper in crooked stripes with small moons and bats in every other one, worn through here and there. */
function paper(c: Ctx, x: number, y: number, w: number, h: number, seed: number): void {
  const r = seeded(seed);
  c.fillStyle = PAPER;
  c.fillRect(x, y, w, h);
  const n = Math.round(w / 50);
  const sw = w / n;
  for (let i = 0; i < n; i += 2) {
    c.fillStyle = shade(PAPER, 0.86);
    c.beginPath();
    c.moveTo(x + i * sw, y);
    for (let k = 0; k <= 6; k++) c.lineTo(x + i * sw + Math.sin(k * 1.7 + seed + i) * 3, y + (h * k) / 6);
    for (let k = 6; k >= 0; k--) c.lineTo(x + (i + 1) * sw + Math.sin(k * 1.4 + i * 2) * 3, y + (h * k) / 6);
    c.fill();
  }
  c.fillStyle = 'rgba(214,196,255,0.34)';
  for (let i = 1; i < n; i += 2)
    for (let k = 0; k < h / 62; k++) {
      const [cx, cy] = [x + (i + 0.5) * sw, y + 26 + k * 62 + (i % 4) * 9];
      c.beginPath();
      if ((k + i) % 2) {
        c.arc(cx, cy, 9, 0.6, 5.2);
        c.arc(cx + 5, cy - 1, 7, 4.7, 1.1, true);
      } else {
        c.moveTo(cx, cy + 6);
        c.quadraticCurveTo(cx - 4, cy, cx - 13, cy + 4);
        c.quadraticCurveTo(cx - 9, cy - 7, cx - 3, cy - 5);
        c.lineTo(cx, cy - 3);
        c.lineTo(cx + 3, cy - 5);
        c.quadraticCurveTo(cx + 9, cy - 7, cx + 13, cy + 4);
        c.quadraticCurveTo(cx + 4, cy, cx, cy + 6);
      }
      c.fill();
    }
  for (let k = 0; k < 2; k++) {
    const [px, py] = [x + (0.1 + r() * 0.8) * w, y + (0.05 + r() * 0.3) * h];
    poly(
      c,
      [
        [px, py],
        [px + 24, py + 7],
        [px + 15, py + 34],
        [px + 4, py + 46],
        [px - 7, py + 20],
      ],
      '#a99ac6',
      LINE * 0.7,
    );
  }
}

/** The panelling along a wall's foot, and the moulding along its head. */
function panelling(c: Ctx, x: number, y: number, w: number, h: number): void {
  const top = y + h * 0.68;
  c.fillStyle = PANEL;
  c.fillRect(x, top, w, h * 0.32);
  const n = Math.max(3, Math.round(w / 80));
  for (let i = 0; i < n; i++) {
    const q = w / n;
    rrPath(c, x + i * q + 9, top + 22, q - 18, h * 0.32 - 62, 6);
    c.fillStyle = shade(PANEL, 0.84);
    c.fill();
    c.lineWidth = 2.4;
    c.strokeStyle = 'rgba(47,35,66,0.55)';
    c.stroke();
    c.fillStyle = 'rgba(220,255,255,0.22)';
    c.fillRect(x + i * q + 14, top + 26, q - 28, 4);
  }
  for (const [at, t, col] of [
    [0, 15, shade(PANEL, 1.2)],
    [h * 0.32 - 28, 28, shade(PANEL, 0.72)],
    [-h * 0.68, 16, shade(WOOD, 0.9)],
  ] as const) {
    c.fillStyle = col;
    c.fillRect(x, top + at, w, t);
    c.fillStyle = 'rgba(255,250,255,0.35)';
    c.fillRect(x, top + at + 2, w, 3);
    c.fillStyle = INK;
    c.fillRect(x, top + at + t, w, 3);
  }
}

function wall(c: Ctx, x: number, y: number, w: number, h: number, seed: number): void {
  paper(c, x, y, w, h, seed);
  panelling(c, x, y, w, h);
}

export function bayPortrait(c: Ctx, x: number, y: number, w: number, h: number): void {
  wall(c, x, y, w, h, 5);
  const p = PORTRAIT.bay;
  portrait(c, x + w * p.x, y + h * p.y, w * p.w, h * p.h, 'cat', TILT.bay);
}

/** The fireplace, with a clock-less mantel, two candlesticks and a mirror gone cloudy. The fire itself is alive, so it is not here. */
export function bayFire(c: Ctx, x: number, y: number, w: number, h: number): void {
  wall(c, x, y, w, h, 9);
  const cx = x + w / 2;
  glow(c, cx, y + h * 0.78, w * 0.7, '255,176,96', 0.5);
  oval(c, cx, y + h * 0.27, w * 0.23, h * 0.17, GILT);
  oval(c, cx, y + h * 0.27, w * 0.18, h * 0.135, '#a9d6de');
  stroke(
    c,
    [
      [cx - w * 0.1, y + h * 0.3],
      [cx + w * 0.03, y + h * 0.19],
    ],
    'rgba(255,255,255,0.7)',
    9,
    false,
  );
  box(c, cx - w * 0.36, y + h * 0.53, w * 0.72, h * 0.46, 6, '#b7a3c8');
  box(c, cx - w * 0.43, y + h * 0.5, w * 0.86, h * 0.055, 7, '#d9c8e2');
  for (const d of [-1, 1]) {
    box(c, cx + d * w * 0.3 - 14, y + h * 0.57, 28, h * 0.42, 6, '#cdb9da');
    box(c, cx + d * w * 0.33 - 6, y + h * 0.42, 12, h * 0.08, 3, '#fff1d0', LINE * 0.7);
  }
  c.beginPath();
  c.moveTo(cx - w * 0.23, y + h);
  c.lineTo(cx - w * 0.23, y + h * 0.72);
  c.quadraticCurveTo(cx, y + h * 0.54, cx + w * 0.23, y + h * 0.72);
  c.lineTo(cx + w * 0.23, y + h);
  c.closePath();
  c.fillStyle = PLUM;
  c.fill();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  glow(c, cx, y + h * 0.92, w * 0.24, '255,140,60', 0.7);
  for (const [a, b] of [
    [-0.13, 0.965],
    [0.02, 0.975],
    [-0.05, 0.94],
  ] as const)
    box(c, cx + a * w, y + h * b - 9, w * 0.18, 17, 8, WOOD, LINE * 0.8);
}

/** A tall door in a crooked frame, bolted, chained and padlocked by somebody who meant it. */
export function bayDoor(c: Ctx, x: number, y: number, w: number, h: number): void {
  wall(c, x, y, w, h, 14);
  const [l, t] = [x + w * 0.22, y + h * 0.2];
  poly(
    c,
    [
      [l - 18, y + h - 2],
      [l - 10, t - 12],
      [l + w * 0.6, t - 24],
      [l + w * 0.6 + 10, y + h - 2],
    ],
    shade(WOOD, 1.16),
  );
  poly(
    c,
    [
      [l, y + h - 2],
      [l + 6, t + 4],
      [l + w * 0.55, t - 6],
      [l + w * 0.55, y + h - 2],
    ],
    '#6d7fae',
  );
  for (const k of [0.32, 0.62]) for (const q of [0.08, 0.31]) box(c, l + q * w + 2, y + h * k, w * 0.18, h * 0.24, 7, '#8497c4', LINE * 0.8);
  for (const k of [0.38, 0.58, 0.76])
    stroke(
      c,
      [
        [l + 8, y + h * k],
        [l + w * 0.54, y + h * (k + 0.03)],
      ],
      '#c8a0c0',
      8,
    );
  ball(c, l + w * 0.47, y + h * 0.66, 11, GILT);
  box(c, l + w * 0.2, y + h * 0.58, 30, 30, 6, GILT);
}

/** Traces the great window's round-headed opening. */
export function arched(c: Ctx, cx: number, foot: number, half: number, tall: number): void {
  c.beginPath();
  c.moveTo(cx - half, foot);
  c.lineTo(cx - half, foot - tall + half);
  c.arc(cx, foot - tall + half, half, Math.PI, 0);
  c.lineTo(cx + half, foot);
  c.closePath();
}

/** The far wall: a stone surround for the window (which is alive, so the night in it is not here), heavy curtains and two portraits. */
export function farWall(c: Ctx, x: number, y: number, w: number, h: number): void {
  wall(c, x, y, w, h, 3);
  const cx = x + w / 2;
  const [half, foot, tall] = [WINDOW.half.tall * h, y + h * (1 - WINDOW.foot), WINDOW.h * h];
  glow(c, cx, y + h * 0.45, w * 0.55, '170,230,255', 0.5);
  arched(c, cx, foot + 6, half + 15, tall + 20);
  c.fillStyle = '#cbbfe0';
  c.fill();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  arched(c, cx, foot, half, tall);
  c.fillStyle = '#7fc4d8';
  c.fill();
  c.stroke();
  box(c, cx - half - 24, foot + 2, half * 2 + 48, 16, 5, '#dcd2ec');
  stroke(
    c,
    [
      [cx - half - 44, y + h * 0.06],
      [cx + half + 44, y + h * 0.045],
    ],
    GILT,
    9,
  );
  for (const d of [-1, 1]) {
    const e = cx + d * (half + 6);
    poly(
      c,
      [
        [e - d * 26, y + h * 0.055],
        [e + d * 32, y + h * 0.055],
        [e + d * 36, y + h * 0.86],
        [e + d * 4, y + h * 0.84],
        [e + d * 20, y + h * 0.52],
        [e - d * 8, y + h * 0.3],
      ],
      '#3f8f96',
    );
    for (const k of [12, 23])
      stroke(
        c,
        [
          [e + d * k, y + h * 0.08],
          [e + d * (k + 6), y + h * 0.5],
          [e + d * (k + 4), y + h * 0.82],
        ],
        '#2c6f7c',
        4,
        false,
      );
    box(c, e + d * 24 - 12, y + h * 0.5, 24, 12, 5, GILT, LINE * 0.8);
  }
  PORTRAIT.back.forEach((p, i) => portrait(c, x + w * p.x, y + h * p.y, w * p.w, h * p.h, p.who, TILT.back[i] ?? 0));
}
