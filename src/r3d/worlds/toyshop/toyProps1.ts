/** The Toy Shop's room: the wall's shelves, the window, the bunting, the fairy lights and the rafter. Every one is painted on a canvas at load. */

import { INK, LINE, box, glow, poly, seeded, stroke, type Ctx } from './toyDraw';
import { MINIS, MINI_COLOURS } from './toyMini';

/** A bookcase of three shelves, every nook with a toy. */
export function shelf(c: Ctx, x: number, y: number, w: number, h: number, seed: number): void {
  const r = seeded(seed);
  const WOOD = '#d79a58';
  box(c, x, y, w, h, 12, WOOD);
  const bx = x + 16;
  const by = y + 16;
  const bw = w - 32;
  const bh = h - 32;
  box(c, bx, by, bw, bh, 6, '#8e5c3c', LINE * 0.8);
  const rows = 3;
  const rh = bh / rows;
  for (let i = 0; i < rows; i++) {
    const top = by + i * rh;
    // The toys stand on the board under them.
    const n = 3 + Math.floor(r() * 2);
    for (let k = 0; k < n; k++) {
      const mini = MINIS[Math.floor(r() * MINIS.length)] ?? MINIS[0];
      const col = MINI_COLOURS[Math.floor(r() * MINI_COLOURS.length)] ?? '#ff6ba8';
      const s = rh * (0.66 + r() * 0.22);
      mini?.(c, bx + ((k + 0.5) / n) * bw + (r() - 0.5) * 8, top + rh - 11, s, col);
    }
    box(c, bx - 4, top + rh - 12, bw + 8, 14, 4, shadeWood(i));
  }
  // The top gets a small carved cap.
  box(c, x - 4, y - 2, w + 8, 18, 8, '#e7ad6a');
}

const shadeWood = (i: number): string => (i % 2 ? '#c88a4e' : '#d9a063');

/** The tall window: panes of warm light, a painted sill, the sun's colour spilling. */
export function windowPane(c: Ctx, x: number, y: number, w: number, h: number): void {
  const arch = w / 2;
  box(c, x, y + arch * 0.55, w, h - arch * 0.55, 8, '#e0a766');
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#cfeaff');
  g.addColorStop(0.55, '#fff4cf');
  g.addColorStop(1, '#ffd9a0');
  c.beginPath();
  c.moveTo(x + 18, y + h - 22);
  c.lineTo(x + 18, y + arch);
  c.arc(x + w / 2, y + arch, w / 2 - 18, Math.PI, 0);
  c.lineTo(x + w - 18, y + h - 22);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  glow(c, x + w / 2, y + h * 0.4, w * 0.55, '255,246,200', 0.5);
  const bar = '#c98a4f';
  stroke(c, [[x + w / 2, y + 16], [x + w / 2, y + h - 22]], bar, 10);
  stroke(c, [[x + 18, y + h * 0.45], [x + w - 18, y + h * 0.45]], bar, 10);
  box(c, x - 10, y + h - 24, w + 20, 22, 8, '#e7ad6a');
}

const FLAGS = ['#ff6ba8', '#ffc93c', '#4db3e5', '#7fd9a8', '#ff8a3d', '#c79bf0'] as const;

/** A string of paper flags hung in a sag. */
export function bunting(c: Ctx, x: number, y: number, w: number, h: number): void {
  const sag = (u: number): number => y + 6 + Math.sin(u * Math.PI) * h * 0.18;
  const n = 11;
  for (let i = 0; i < n; i++) {
    const u0 = (i + 0.12) / n;
    const u1 = (i + 0.88) / n;
    const um = (u0 + u1) / 2;
    poly(c, [[x + u0 * w, sag(u0)], [x + u1 * w, sag(u1)], [x + um * w, sag(um) + h * 0.7]], FLAGS[i % FLAGS.length] ?? '#ff6ba8');
  }
  const pts: [number, number][] = [];
  for (let i = 0; i <= 24; i++) pts.push([x + (i / 24) * w, sag(i / 24)]);
  stroke(c, pts, '#f5f2e8', 3);
}

/** A string of warm bulbs. */
export function lights(c: Ctx, x: number, y: number, w: number, h: number): void {
  const sag = (u: number): number => y + 10 + Math.sin(u * Math.PI) * h * 0.2;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 24; i++) pts.push([x + (i / 24) * w, sag(i / 24)]);
  stroke(c, pts, '#3a2d4a', 3, false);
  const n = 14;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const bx = x + u * w;
    const by = sag(u) + 8;
    glow(c, bx, by, h * 0.5, '255,214,120', 0.7);
    c.beginPath();
    c.ellipse(bx, by, 5, 7, 0, 0, Math.PI * 2);
    c.fillStyle = '#fff3c0';
    c.fill();
    c.lineWidth = 1.6;
    c.strokeStyle = INK;
    c.stroke();
  }
}

/** A dark rafter across the top of the room. */
export function beam(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y + h * 0.1, w, h * 0.8, 8, '#a9693f');
  c.strokeStyle = 'rgba(60,30,20,0.35)';
  c.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const gy = y + h * (0.28 + i * 0.1);
    c.beginPath();
    c.moveTo(x + 14, gy);
    c.bezierCurveTo(x + w * 0.3, gy - 5, x + w * 0.6, gy + 5, x + w - 14, gy);
    c.stroke();
  }
}
