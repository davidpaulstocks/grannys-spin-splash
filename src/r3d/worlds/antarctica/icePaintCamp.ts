/** The pictures of the camp: the hut's red boards, its snowy roof, windows and door, the crew's flag, the mast, and what is left standing about. Drawn in code at load. */

import { ball, box, oval, poly, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';
import { COLD } from './icePaint';

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;
const RED = '#e2543f';
const RED_DK = '#a8323a';
const NAVY = '#2f4691';
const GOLD = '#f7bd3d';

/** The hut's boards: coral red, laid level, snow blown on to the lowest. */
export const wall: Draw = (c, x, y, w, h) => {
  const n = 7;
  for (let i = 0; i < n; i++) {
    const by = y + (i * h) / n;
    const g = c.createLinearGradient(0, by, 0, by + h / n);
    g.addColorStop(0, shade(RED, 1.16));
    g.addColorStop(0.7, RED);
    g.addColorStop(1, RED_DK);
    c.fillStyle = g;
    c.fillRect(x, by, w, h / n + 1);
  }
  c.fillStyle = '#fff4e6';
  for (const bx of [x, x + w - 14]) c.fillRect(bx, y, 14, h);
  c.fillStyle = 'rgba(39,48,94,0.6)';
  c.fillRect(x + 14, y, 3, h);
  c.fillRect(x + w - 17, y, 3, h);
  const s = seeded(8);
  c.fillStyle = 'rgba(255,255,255,0.92)';
  c.beginPath();
  c.moveTo(x, y + h);
  for (let i = 0; i <= 10; i++) c.lineTo(x + (i * w) / 10, y + h - 8 - s() * 15);
  c.lineTo(x + w, y + h);
  c.fill();
};

/** Boards set upright: the gable, the step. */
export const plank: Draw = (c, x, y, w, h) => {
  for (let i = 0; i < 6; i++) {
    c.fillStyle = shade(RED, i % 2 ? 0.94 : 1.1);
    c.fillRect(x + (i * w) / 6, y, w / 6 + 1, h);
    c.fillStyle = 'rgba(39,48,94,0.45)';
    c.fillRect(x + (i * w) / 6, y, 2.4, h);
  }
};

/** One slope of the roof, deep in snow, with icicles off its lower edge. */
export const roof: Draw = (c, x, y, w, h) => {
  const lip = y + h * 0.78;
  const s = seeded(14);
  for (let i = 0; i < 13; i++) {
    const cx = x + ((i + 0.5) * w) / 13;
    const l = h * (0.08 + 0.14 * s());
    poly(
      c,
      [
        [cx - 7, lip - 4],
        [cx + 7, lip - 4],
        [cx, lip + l],
      ],
      '#b6e2f8',
      0,
    );
  }
  const g = c.createLinearGradient(0, y, 0, lip);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.7, '#e9f3ff');
  g.addColorStop(1, '#b4cef0');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + w, y);
  c.lineTo(x + w, lip);
  for (let i = 12; i >= 0; i--)
    c.quadraticCurveTo(x + ((i + 0.5) * w) / 13 + w / 26, lip + 9, x + (i * w) / 13, lip - 2);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(120,156,214,0.5)';
  c.lineWidth = 3;
  for (const v of [0.3, 0.52]) {
    c.beginPath();
    c.moveTo(x + w * 0.06, y + h * v);
    c.quadraticCurveTo(x + w * 0.5, y + h * (v + 0.07), x + w * 0.94, y + h * v);
    c.stroke();
  }
};

/** A window with the lamp lit behind it, frost in its corners. */
export const window: Draw = (c, x, y, w, h) => {
  c.fillStyle = '#fff4e6';
  c.fillRect(x, y, w, h);
  const g = c.createRadialGradient(x + w / 2, y + h * 0.56, 3, x + w / 2, y + h / 2, w * 0.6);
  g.addColorStop(0, '#fff8d2');
  g.addColorStop(0.55, '#ffcf63');
  g.addColorStop(1, '#f08a3a');
  const p = w * 0.13;
  c.fillStyle = g;
  c.fillRect(x + p, y + p, w - p * 2, h - p * 2);
  c.fillStyle = '#fff4e6';
  c.fillRect(x + w / 2 - 4, y, 8, h);
  c.fillRect(x, y + h / 2 - 4, w, 8);
  c.strokeStyle = COLD;
  c.lineWidth = 3;
  c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.ellipse(x + w / 2, y + h, w * 0.56, h * 0.14, 0, 0, Math.PI * 2);
  c.fill();
};

export const door: Draw = (c, x, y, w, h) => {
  box(c, x + 2, y + 2, w - 4, h, 12, '#2f7f92');
  c.fillStyle = 'rgba(20,40,80,0.35)';
  for (let i = 1; i < 4; i++) c.fillRect(x + (i * w) / 4, y + 6, 2.6, h);
  ball(c, x + w / 2, y + h * 0.3, w * 0.22, '#ffd06a', 3);
  ball(c, x + w * 0.8, y + h * 0.6, 5, GOLD, 2);
};

export const chimney: Draw = (c, x, y, w, h) => {
  box(c, x + w * 0.2, y + h * 0.2, w * 0.6, h * 0.8, 3, '#7d86ad');
  box(c, x + w * 0.04, y + h * 0.08, w * 0.92, h * 0.2, 5, '#5a628a');
  oval(c, x + w / 2, y + h * 0.08, w * 0.4, h * 0.06, '#ffffff', 0);
};

/** The camp's flag: navy with a gold edge and a gold snowflake. No face on it, or it would be taken for a target. */
export const flag: Draw = (c, x, y, w, h) => {
  c.fillStyle = NAVY;
  c.fillRect(x, y, w, h);
  c.fillStyle = GOLD;
  c.fillRect(x, y, w, 9);
  c.fillRect(x, y + h - 9, w, 9);
  const [cx, cy, r] = [x + w / 2, y + h / 2, h * 0.32];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const at = (k: number, off: number): readonly [number, number] => [
      cx + Math.sin(a + off) * r * k,
      cy - Math.cos(a + off) * r * k,
    ];
    stroke(c, [[cx, cy], at(1, 0)], '#ffe9b0', 7, false);
    stroke(c, [at(0.94, 0.36), at(0.62, 0), at(0.94, -0.36)], '#ffe9b0', 5, false);
  }
};

export const pole: Draw = (c, x, y, w, h) => {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#f6ead8');
  g.addColorStop(0.5, '#c7a884');
  g.addColorStop(1, '#6d5470');
  c.fillStyle = g;
  c.fillRect(x + w * 0.18, y + w * 0.6, w * 0.64, h);
  ball(c, x + w / 2, y + w * 0.5, w * 0.44, GOLD, 2);
};
