/** The moon base itself, painted at load onto the stage's sheet: the rocket and her gantry, the domes, the great dish, the desks of lit screens, lamps, flags, crystals, and what lies on the ground. */

import { INK, LINE, ball, box, oval, paint, poly, rrPath, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

const TAU = Math.PI * 2;
const WHITE = '#f4f3ff';
const VIOLET = '#8a5fe6';
const PINK = '#ff6fb0';
const TEAL = '#4fdcd8';
const GOLD = '#ffc94f';
const STEEL = '#9aa6d8';

/** Her three fins, her red nose, a round window: every child's rocket. */
export function rocket(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  for (const s of [-1, 1])
    poly(c, [[cx + s * w * 0.2, y + h * 0.62], [cx + s * w * 0.46, y + h * 0.8], [cx + s * w * 0.48, y + h * 0.99], [cx + s * w * 0.18, y + h * 0.88]], PINK);
  box(c, cx - w * 0.14, y + h * 0.86, w * 0.28, h * 0.07, 6, '#5d6194');
  const hull = (): void => {
    c.beginPath();
    c.moveTo(cx, y + h * 0.01);
    c.bezierCurveTo(cx + w * 0.34, y + h * 0.2, cx + w * 0.36, y + h * 0.6, cx + w * 0.2, y + h * 0.88);
    c.lineTo(cx - w * 0.2, y + h * 0.88);
    c.bezierCurveTo(cx - w * 0.36, y + h * 0.6, cx - w * 0.34, y + h * 0.2, cx, y + h * 0.01);
    c.closePath();
  };
  hull();
  paint(c, cx - w * 0.3, y, w * 0.6, h, WHITE);
  c.save();
  hull();
  c.clip();
  c.fillStyle = PINK;
  c.fillRect(x, y, w, h * 0.2);
  c.fillStyle = VIOLET;
  c.fillRect(x, y + h * 0.7, w, h * 0.05);
  c.fillStyle = GOLD;
  c.fillRect(x, y + h * 0.77, w, h * 0.022);
  c.fillStyle = 'rgba(60,40,130,0.24)';
  c.fillRect(cx + w * 0.1, y, w * 0.4, h);
  c.restore();
  hull();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  for (const [py, r] of [[0.33, 0.13], [0.52, 0.09]] as const) {
    ball(c, cx, y + h * py, w * r, GOLD);
    ball(c, cx, y + h * py, w * r * 0.7, '#6fd8ff');
  }
  poly(c, [[cx - w * 0.04, y + h * 0.7], [cx + w * 0.04, y + h * 0.7], [cx + w * 0.05, y + h * 0.99], [cx - w * 0.05, y + h * 0.99]], shade(PINK, 0.86));
}

/** The red tower beside her. */
export function gantry(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [l, r] = [x + w * 0.2, x + w * 0.72];
  for (let i = 0; i < 9; i++) {
    const [a, b] = [y + h * (0.08 + i * 0.1), y + h * (0.18 + i * 0.1)];
    stroke(c, [[i % 2 ? l : r, a], [i % 2 ? r : l, b]], '#e88a5c', 4, false);
    stroke(c, [[l, b], [r, b]], '#e88a5c', 4, false);
  }
  for (const px of [l, r]) stroke(c, [[px, y + h * 0.06], [px, y + h * 0.99]], '#ff9a5c', 8);
  for (const py of [0.3, 0.56]) box(c, l, y + h * py, w * 0.76, h * 0.028, 4, GOLD);
  box(c, x + w * 0.12, y + h * 0.05, w * 0.7, h * 0.03, 4, STEEL);
  ball(c, x + w * 0.46, y + h * 0.03, w * 0.07, '#ff5a6e');
}

export function mast(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  stroke(c, [[cx, y + h * 0.06], [cx, y + h]], STEEL, 7);
  for (const [k, s] of [[0.22, 0.42], [0.36, 0.3], [0.5, 0.18]] as const) stroke(c, [[cx - w * s, y + h * k], [cx + w * s, y + h * k]], WHITE, 5);
  ball(c, cx, y + h * 0.06, w * 0.12, TEAL);
}

/** A house on the moon: a dome of white panels, its windows lit, a lock to go in by. */
export function dome(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, foot] = [x + w * 0.46, y + h * 0.94];
  const [rx, ry] = [w * 0.42, h * 0.9];
  const shell = (): void => {
    c.beginPath();
    c.ellipse(cx, foot, rx, ry, 0, Math.PI, TAU);
    c.closePath();
  };
  shell();
  paint(c, cx - rx, foot - ry, rx * 2, ry, '#dcd8ff');
  c.save();
  shell();
  c.clip();
  c.lineWidth = 3;
  c.strokeStyle = 'rgba(100,84,176,0.65)';
  for (const k of [0.36, 0.72]) {
    c.beginPath();
    c.ellipse(cx, foot, rx * k, ry, 0, Math.PI, TAU);
    c.stroke();
  }
  for (const k of [0.34, 0.68]) {
    c.beginPath();
    c.moveTo(cx - rx, foot - ry * k);
    c.lineTo(cx + rx, foot - ry * k);
    c.stroke();
  }
  c.restore();
  for (const [dx, dy] of [[-0.56, 0.5], [-0.18, 0.54], [0.2, 0.54], [0.0, 0.84]] as const) {
    rrPath(c, cx + rx * dx - w * 0.045, foot - ry * dy - h * 0.09, w * 0.09, h * 0.18, 8);
    paint(c, cx + rx * dx - w * 0.045, foot - ry * dy - h * 0.09, w * 0.09, h * 0.18, '#ffe07a');
  }
  box(c, x + w * 0.7, foot - h * 0.42, w * 0.28, h * 0.42, 14, STEEL);
  box(c, x + w * 0.79, foot - h * 0.32, w * 0.14, h * 0.32, 8, PINK);
  box(c, cx - rx * 1.02, foot - h * 0.06, w * 0.9, h * 0.1, 6, VIOLET);
}

/** The great dish by itself (it swings on `legs`). */
export function dish(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.save();
  c.translate(x + w * 0.5, y + h * 0.5);
  c.rotate(-0.42);
  oval(c, 0, h * 0.1, w * 0.42, h * 0.32, shade(STEEL, 0.8));
  oval(c, 0, 0, w * 0.44, h * 0.3, WHITE);
  oval(c, 0, h * 0.02, w * 0.35, h * 0.22, '#c5c0f4', LINE * 0.6);
  for (const a of [-0.24, 0.24]) stroke(c, [[w * a, h * 0.02], [0, -h * 0.4]], STEEL, 4);
  ball(c, 0, -h * 0.4, w * 0.06, PINK);
  c.restore();
}
export function legs(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [a, b] of [[0.5, 0.14], [0.5, 0.86], [0.5, 0.5]] as const) stroke(c, [[x + w * a, y + h * 0.1], [x + w * b, y + h * 0.94]], STEEL, 9);
  box(c, x + w * 0.36, y, w * 0.28, h * 0.34, 8, VIOLET);
}

/** A desk of the control room, stood out in the open: slanted, its screens left dark for the lit ones laid on it. */
export function desk(c: Ctx, x: number, y: number, w: number, h: number): void {
  poly(c, [[x + w * 0.1, y + h * 0.56], [x + w * 0.9, y + h * 0.56], [x + w * 0.84, y + h], [x + w * 0.16, y + h]], '#6f63b8');
  box(c, x + w * 0.03, y + h * 0.02, w * 0.94, h * 0.42, 16, '#5a4fa6');
  for (const k of [0.09, 0.53]) box(c, x + w * k, y + h * 0.07, w * 0.38, h * 0.3, 8, '#241c58', LINE * 0.7);
  poly(c, [[x + w * 0.08, y + h * 0.46], [x + w * 0.92, y + h * 0.46], [x + w, y + h * 0.66], [x, y + h * 0.66]], '#c8c4f2');
  const cols = [PINK, GOLD, TEAL, '#b4f23c', WHITE];
  for (let i = 0; i < 9; i++) ball(c, x + w * (0.13 + i * 0.092), y + h * 0.56, w * 0.026, cols[(i * 3) % 5] ?? WHITE, LINE * 0.6);
  stroke(c, [[x + w * 0.3, y + h * 0.78], [x + w * 0.7, y + h * 0.78]], '#4a3f96', 4, false);
}
/** What the screens show: a wave, and a scope with a blip. */
export function screenA(c: Ctx, x: number, y: number, w: number, h: number): void {
  rrPath(c, x, y, w, h, 7);
  c.fillStyle = '#1f7f94';
  c.fill();
  const wave: [number, number][] = [];
  for (let i = 0; i <= 24; i++) wave.push([x + w * (0.06 + (0.88 * i) / 24), y + h * (0.5 + 0.32 * Math.sin(i * 0.9) * Math.sin((i / 24) * Math.PI))]);
  stroke(c, wave, '#aefff2', 4, false);
}
export function screenB(c: Ctx, x: number, y: number, w: number, h: number): void {
  rrPath(c, x, y, w, h, 7);
  c.fillStyle = '#a43a8e';
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = '#ffb4e2';
  for (const r of [0.18, 0.36]) {
    c.beginPath();
    c.arc(x + w / 2, y + h / 2, h * r, 0, TAU);
    c.stroke();
  }
  ball(c, x + w * 0.62, y + h * 0.36, h * 0.09, '#fff2a0', 0);
}

export function crate(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.04, y + h * 0.1, w * 0.92, h * 0.88, 12, '#ff9a5c');
  box(c, x + w * 0.14, y + h * 0.24, w * 0.72, h * 0.6, 8, '#ffb982', LINE * 0.7);
  poly(c, [[x + w * 0.5, y + h * 0.32], [x + w * 0.66, y + h * 0.7], [x + w * 0.34, y + h * 0.7]], WHITE, LINE * 0.7);
  box(c, x + w * 0.3, y, w * 0.4, h * 0.14, 5, STEEL);
}

/** Captain Zorp's own flag: a rod along its top holds it out, for there is no wind. */
export function flag(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w * 0.12, y + h * 0.04], [x + w * 0.12, y + h]], WHITE, 6);
  box(c, x + w * 0.13, y + h * 0.06, w * 0.82, h * 0.42, 5, VIOLET);
  const [cx, cy] = [x + w * 0.55, y + h * 0.27];
  ball(c, cx, cy, w * 0.2, '#b4f23c');
  c.fillStyle = INK;
  for (const [dx, dy] of [[-0.09, 0.01], [0, -0.05], [0.09, 0.01]] as const) {
    c.beginPath();
    c.arc(cx + w * dx, cy + w * dy, w * 0.034, 0, TAU);
    c.fill();
  }
}

export function rover(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w * 0.78, y + h * 0.4], [x + w * 0.84, y + h * 0.08]], STEEL, 5);
  oval(c, x + w * 0.86, y + h * 0.1, w * 0.09, h * 0.08, WHITE);
  box(c, x + w * 0.08, y + h * 0.4, w * 0.84, h * 0.24, 10, GOLD);
  box(c, x + w * 0.26, y + h * 0.12, w * 0.34, h * 0.32, 12, '#8fe6ff');
  for (const k of [0.18, 0.5, 0.82]) {
    ball(c, x + w * k, y + h * 0.78, h * 0.2, '#4b4684');
    ball(c, x + w * k, y + h * 0.78, h * 0.09, STEEL, 0);
  }
}

/** Crystals with a light of their own. */
export function crystal(c: Ctx, x: number, y: number, w: number, h: number): void {
  const one = (px: number, top: number, wide: number, lean: number, col: string): void => {
    const [cx, foot] = [x + w * px, y + h * 0.97];
    const t = y + h * top;
    const q = w * wide;
    poly(c, [[cx + lean * w, t], [cx + lean * w * 0.8 + q, t + h * 0.18], [cx + q * 0.8, foot], [cx - q * 0.8, foot], [cx + lean * w * 0.8 - q, t + h * 0.18]], col);
    poly(c, [[cx + lean * w, t], [cx + lean * w * 0.8 - q * 0.1, t + h * 0.22], [cx - q * 0.1, foot], [cx - q * 0.74, foot], [cx + lean * w * 0.8 - q, t + h * 0.18]], shade(col, 1.45), 0);
  };
  one(0.24, 0.42, 0.1, -0.1, PINK);
  one(0.78, 0.36, 0.11, 0.08, '#b98cff');
  one(0.5, 0.03, 0.14, 0, TEAL);
  one(0.36, 0.56, 0.08, -0.03, '#8ff0ff');
  one(0.66, 0.6, 0.07, 0.04, '#ffa6d4');
}

export function rock(c: Ctx, x: number, y: number, w: number, h: number): void {
  poly(c, [[x + w * 0.04, y + h], [x + w * 0.12, y + h * 0.46], [x + w * 0.4, y + h * 0.08], [x + w * 0.7, y + h * 0.24], [x + w * 0.94, y + h * 0.7], [x + w * 0.98, y + h]], '#a79ad2');
  poly(c, [[x + w * 0.4, y + h * 0.12], [x + w * 0.5, y + h * 0.54], [x + w * 0.2, y + h * 0.62], [x + w * 0.15, y + h * 0.46]], '#cfc4f0', 0);
}

/** A lamp of the landing strip: a stub with a round head (its light is laid over it). */
export function lamp(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.3, y + h * 0.4, w * 0.4, h * 0.6, 5, '#5d55a8');
  box(c, x + w * 0.16, y + h * 0.86, w * 0.68, h * 0.14, 5, '#5d55a8');
  ball(c, x + w * 0.5, y + h * 0.28, w * 0.4, '#fff0a0');
}

/** One plate of the landing strip, seen from over it: meets the next at both ends. */
export function plate(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#a49dbd';
  c.fillRect(x, y, w, h);
  for (const [px, col] of [[0, '#928bae'], [0.5, '#aaa3c4']] as const) {
    c.fillStyle = col;
    c.fillRect(x + w * (px + 0.06), y + h * 0.05, w * 0.38, h * 0.9);
  }
  c.fillStyle = 'rgba(255,255,255,0.16)';
  c.fillRect(x + w * 0.06, y + h * 0.05, w * 0.88, h * 0.03);
  c.fillStyle = 'rgba(40,24,100,0.35)';
  c.fillRect(x, y + h * 0.965, w, h * 0.035);
  c.fillRect(x + w * 0.485, y, w * 0.03, h);
  for (const [px, py] of [[0.1, 0.12], [0.4, 0.12], [0.6, 0.12], [0.9, 0.12], [0.1, 0.88], [0.4, 0.88], [0.6, 0.88], [0.9, 0.88]] as const) {
    c.beginPath();
    c.arc(x + w * px, y + h * py, w * 0.014, 0, TAU);
    c.fillStyle = '#c9c2f2';
    c.fill();
  }
  // A chevron toward the hills, and a stripe down each side.
  c.fillStyle = 'rgba(255,214,110,0.85)';
  c.beginPath();
  for (const [px, py] of [[0.5, 0.3], [0.66, 0.52], [0.66, 0.66], [0.5, 0.44], [0.34, 0.66], [0.34, 0.52]] as const) c.lineTo(x + w * px, y + h * py);
  c.fill();
  for (const px of [0, 0.965]) {
    c.fillStyle = '#ffcf5c';
    c.fillRect(x + w * px, y, w * 0.035, h);
    c.fillStyle = INK;
    c.fillRect(x + w * (px ? 0.96 : 0.035), y, w * 0.008, h);
  }
}

/** A crater, from straight over it: the near rim lit, the far wall in shade. */
export function crater(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy, r] = [x + w / 2, y + h / 2, w * 0.46];
  const dot = (k: number, dx: number, dy: number, col: string): void => {
    c.beginPath();
    c.arc(cx + dx * r, cy + dy * r, r * k, 0, TAU);
    c.fillStyle = col;
    c.fill();
  };
  dot(1, 0, 0, 'rgba(236,228,255,0.75)');
  dot(0.86, 0.02, 0.03, '#6c5fae');
  dot(0.74, 0.07, 0.1, '#8a7dc8');
  dot(0.52, 0.12, 0.17, '#a297da');
  c.lineWidth = 3;
  c.strokeStyle = 'rgba(66,50,130,0.8)';
  c.beginPath();
  c.arc(cx, cy, r * 0.88, 0, TAU);
  c.stroke();
}

export function pebbles(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(8);
  for (let i = 0; i < 9; i++) oval(c, x + w * (0.1 + r() * 0.8), y + h * (0.2 + r() * 0.6), w * (0.02 + r() * 0.03), h * (0.05 + r() * 0.05), '#cbbfee', 2);
}

/** Somebody's boots have been this way. */
export function prints(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = 'rgba(74,58,140,0.6)';
  for (let i = 0; i < 5; i++) {
    const [px, py] = [x + w * (i % 2 ? 0.66 : 0.3), y + h * (0.1 + i * 0.2)];
    for (let k = 0; k < 4; k++) c.fillRect(px - w * 0.09, py - h * 0.05 + k * h * 0.028, w * 0.18, h * 0.017);
  }
}
