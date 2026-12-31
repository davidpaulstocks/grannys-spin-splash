/** The five false fronts of the street, painted in code: the saloon, the general store, the bank, the hotel and the livery barn. No words: a picture on each sign. */

import { ball, box, glow, INK, oval, poly, rrPath, stroke, type Ctx } from '../toyshop/toyDraw';
import { boarded, cornice, lantern, pane, sign, star } from './saloonParts';
import { DOORWAY } from './saloon.data';

type Pt = readonly [number, number];

/** A dark room with a lamp in it, seen through an open door. */
function doorway(c: Ctx, x: number, y: number, w: number, h: number, frame: string): void {
  box(c, x - 9, y - 9, w + 18, h + 12, 6, frame, 3.4);
  rrPath(c, x, y, w, h + 4, 4);
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#7a3f58');
  g.addColorStop(1, '#40264c');
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  glow(c, x + w * 0.5, y + h * 0.25, w * 0.9, '255,196,110', 0.8);
  c.restore();
  c.lineWidth = 3;
  c.strokeStyle = INK;
  c.stroke();
}

/** A panelled door with a brass knob and a little window. */
function door(c: Ctx, x: number, y: number, w: number, h: number, col: string): void {
  box(c, x - 7, y - 7, w + 14, h + 10, 5, '#f7e3b2', 3);
  box(c, x, y, w, h + 3, 4, col, 3);
  box(c, x + w * 0.18, y + h * 0.09, w * 0.64, h * 0.34, 4, '#ffd98a', 2.6);
  box(c, x + w * 0.18, y + h * 0.55, w * 0.64, h * 0.34, 4, shadeOf(col), 2.2);
  ball(c, x + w * 0.88, y + h * 0.5, 4, '#ffd257', 2);
}
const shadeOf = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number): string => Math.round(v * 0.84).toString(16).padStart(2, '0');
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
};

export function saloon(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  const top: Pt[] = [
    [px(0.01), py(0.99)], [px(0.01), py(0.14)], [px(0.2), py(0.14)], [px(0.24), py(0.075)], [px(0.34), py(0.075)],
    [px(0.4), py(0.01)], [px(0.6), py(0.01)], [px(0.66), py(0.075)], [px(0.76), py(0.075)], [px(0.8), py(0.14)],
    [px(0.99), py(0.14)], [px(0.99), py(0.99)],
  ];
  boarded(c, top, '#e58a90', h * 0.042, 3);
  cornice(c, px(0), py(0.13), w * 0.21, '#f7e3b2');
  cornice(c, px(0.79), py(0.13), w * 0.21, '#f7e3b2');
  star(c, px(0.5), py(0.062), h * 0.046, '#ffd257');
  sign(c, px(0.23), py(0.13), w * 0.54, h * 0.15, 'note', '#a83f52');
  for (const t of [0.075, 0.845]) pane(c, px(t), py(0.27), w * 0.08, h * 0.17, '#f7e3b2', '#4fa8a4');
  for (const t of [0.33, 0.59]) pane(c, px(t), py(0.325), w * 0.08, h * 0.12, '#f7e3b2', '#4fa8a4');
  // The ground floor: two big lit windows either side of the swing doors.
  for (const t of [0.07, 0.69]) {
    pane(c, px(t), py(0.635), w * 0.24, h * 0.2, '#f7e3b2', '#c8493f');
    box(c, px(t) - 6, py(0.89), w * 0.24 + 12, h * 0.07, 4, '#c96f78', 2.4);
  }
  const d = DOORWAY;
  doorway(c, px(d.left), py(d.top), (d.right - d.left) * w, (d.foot - d.top) * h, '#f7e3b2');
  for (const t of [0.352, 0.608]) lantern(c, px(t), py(0.6), w * 0.04, h * 0.12);
}

export function store(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  boarded(
    c,
    [[px(0.01), py(0.99)], [px(0.01), py(0.1)], [px(0.16), py(0.1)], [px(0.16), py(0.03)], [px(0.84), py(0.03)], [px(0.84), py(0.1)], [px(0.99), py(0.1)], [px(0.99), py(0.99)]],
    '#5fb0a8',
    h * 0.05,
    8,
  );
  cornice(c, px(0.14), py(0.015), w * 0.72, '#f7e3b2');
  sign(c, px(0.14), py(0.14), w * 0.72, h * 0.2, 'star', '#2f7f88');
  // Sacks, jars and a boot in the windows.
  for (const t of [0.07, 0.62]) {
    box(c, px(t) - 5, py(0.6), w * 0.31 + 10, h * 0.29, 5, '#f7e3b2', 3);
    box(c, px(t), py(0.62), w * 0.31, h * 0.25, 3, '#ffcf7c', 2.6);
    for (let i = 0; i < 3; i++) {
      const jx = px(t) + w * (0.02 + i * 0.1);
      box(c, jx, py(0.755), w * 0.068, h * 0.11, 6, ['#e5657a', '#f5f2e8', '#7fc8dc'][(i + (t > 0.5 ? 1 : 0)) % 3] as string, 2.4);
      box(c, jx + 3, py(0.725), w * 0.068 - 6, h * 0.03, 3, '#a56c4c', 2);
    }
  }
  door(c, px(0.42), py(0.61), w * 0.16, h * 0.37, '#c8593f');
}

export function bank(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  boarded(
    c,
    [[px(0.01), py(0.99)], [px(0.01), py(0.16)], [px(0.5), py(0.01)], [px(0.99), py(0.16)], [px(0.99), py(0.99)]],
    '#f3dcaa',
    h * 0.062,
    14,
  );
  poly(c, [[px(0.0), py(0.17)], [px(0.5), py(0.01)], [px(1), py(0.17)], [px(1), py(0.2)], [px(0), py(0.2)]], '#d98a5c', 3.4);
  oval(c, px(0.5), py(0.115), h * 0.042, h * 0.042, '#ffd257', 2.6);
  sign(c, px(0.16), py(0.24), w * 0.68, h * 0.17, 'coin', '#7a5a9a');
  for (const t of [0.03, 0.87]) {
    box(c, px(t), py(0.22), w * 0.1, h * 0.76, 4, '#fff3d6', 3);
    box(c, px(t) - 5, py(0.21), w * 0.1 + 10, h * 0.04, 3, '#d98a5c', 2.6);
  }
  for (const t of [0.19, 0.65]) {
    pane(c, px(t), py(0.62), w * 0.16, h * 0.22, '#d98a5c', '#8b78b0');
    for (const k of [0.25, 0.5, 0.75]) stroke(c, [[px(t) + w * 0.16 * k, py(0.62)], [px(t) + w * 0.16 * k, py(0.84)]], '#6b6f8c', 3, false);
  }
  door(c, px(0.41), py(0.61), w * 0.18, h * 0.37, '#7a5a9a');
}

export function hotel(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  boarded(
    c,
    [[px(0.01), py(0.99)], [px(0.01), py(0.09)], [px(0.24), py(0.09)], [px(0.32), py(0.015)], [px(0.68), py(0.015)], [px(0.76), py(0.09)], [px(0.99), py(0.09)], [px(0.99), py(0.99)]],
    '#a78cc0',
    h * 0.046,
    21,
  );
  cornice(c, px(0), py(0.08), w, '#f7e3b2');
  sign(c, px(0.12), py(0.16), w * 0.76, h * 0.13, 'bed', '#6a4f8e');
  for (const t of [0.1, 0.41, 0.72]) pane(c, px(t), py(0.335), w * 0.18, h * 0.12, '#f7e3b2', '#e58a90');
  for (const t of [0.1, 0.7]) pane(c, px(t), py(0.63), w * 0.2, h * 0.2, '#f7e3b2', '#e58a90');
  door(c, px(0.39), py(0.62), w * 0.22, h * 0.36, '#4fa8a4');
}

export function livery(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  boarded(
    c,
    [[px(0.03), py(0.99)], [px(0.03), py(0.4)], [px(0.2), py(0.14)], [px(0.5), py(0.02)], [px(0.8), py(0.14)], [px(0.97), py(0.4)], [px(0.97), py(0.99)]],
    '#c4615a',
    w * 0.058,
    27,
    true,
  );
  const eave: Pt[] = [[px(0.01), py(0.42)], [px(0.19), py(0.145)], [px(0.5), py(0.022)], [px(0.81), py(0.145)], [px(0.99), py(0.42)]];
  stroke(c, eave, '#f7e3b2', 9);
  sign(c, px(0.36), py(0.16), w * 0.28, h * 0.22, 'shoe', '#8a3a48');
  // The big doors, one leaf open on the dark and the hay.
  doorway(c, px(0.27), py(0.52), w * 0.46, h * 0.465, '#f7e3b2');
  c.save();
  c.beginPath();
  c.rect(px(0.27), py(0.52), w * 0.46, h * 0.465);
  c.clip();
  for (const [t, k, r] of [[0.62, 0.95, 0.1], [0.55, 1.0, 0.09], [0.69, 1.0, 0.09]] as const) ball(c, px(t), py(k), w * r, '#f0c050', 2.6);
  c.restore();
  const lx = px(0.27);
  const lw = w * 0.23;
  box(c, lx, py(0.52), lw, h * 0.465, 3, '#d9746a', 3);
  stroke(c, [[lx + 9, py(0.55)], [lx + lw - 9, py(0.95)]], '#f7e3b2', 7);
  stroke(c, [[lx + lw - 9, py(0.55)], [lx + 9, py(0.95)]], '#f7e3b2', 7);
  for (const t of [0.09, 0.8]) pane(c, px(t), py(0.6), w * 0.1, h * 0.15, '#f7e3b2', '#c4615a');
}
