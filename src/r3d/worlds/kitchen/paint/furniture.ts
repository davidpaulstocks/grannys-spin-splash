/** The Kitchen's furniture, painted on a canvas at load: cabinet runs, wall units, the window, the wall and floor tiles. Each painter draws into a (0,0,w,h) box with the origin already moved. */

import { KC } from '../kitchen.data';
import {
  dot,
  ellipse,
  flat,
  gloss,
  line,
  darker,
  poly,
  rrect,
  shadeSide,
  solid,
  type Box,
  type C,
} from './brush';

/** The worktop's slab and the plinth shared by every cabinet; returns the body box under the top. */
function carcass(c: C, w: number, h: number, body: string): Box {
  const top = h * 0.14;
  const slab = rrect(2, 2, w - 4, top, 8);
  solid(c, slab, [2, 2, w - 4, top], KC.top, 3);
  gloss(c, slab, 20, 4, w * 0.5, top * 0.6, 0.55);
  const front = rrect(8, top + 2, w - 16, h - top - 18, 6);
  solid(c, front, [8, top + 2, w - 16, h - top - 18], body, 3);
  shadeSide(c, front, [8, top + 2, w - 16, h - top - 18], 'right', 0.14);
  const plinth = rrect(14, h - 20, w - 28, 18, 4);
  flat(c, plinth, darker(KC.cabDark, 0.4), 3);
  return [8, top + 2, w - 16, h - top - 18];
}

function door(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  knobAt: 'l' | 'r',
): void {
  const p = rrect(x, y, w, h, 7);
  solid(c, p, [x, y, w, h], base, 2.5);
  const inner = rrect(x + 10, y + 10, w - 20, h - 20, 5);
  c.fillStyle = 'rgba(31,33,56,0.1)';
  c.fill(inner);
  line(
    c,
    [
      [x + 12, y + 12],
      [x + w - 12, y + 12],
    ],
    'rgba(255,255,255,0.45)',
    2.5,
  );
  dot(c, knobAt === 'l' ? x + 16 : x + w - 16, y + h * 0.3, 7, KC.knob, 2.5);
}

function drawer(c: C, x: number, y: number, w: number, h: number, base: string): void {
  const p = rrect(x, y, w, h, 6);
  solid(c, p, [x, y, w, h], base, 2.5);
  line(
    c,
    [
      [x + 8, y + 7],
      [x + w - 8, y + 7],
    ],
    'rgba(255,255,255,0.45)',
    2.5,
  );
  const k = rrect(x + w / 2 - 20, y + h / 2 - 4, 40, 9, 4);
  solid(c, k, [x + w / 2 - 20, y + h / 2 - 4, 40, 9], KC.knob, 2.5);
}

/** Cabinet module A: two doors. */
export function cabA(c: C, w: number, h: number): void {
  const [x, y, bw, bh] = carcass(c, w, h, KC.cab);
  door(c, x + 8, y + 8, bw / 2 - 12, bh - 16, KC.cab, 'r');
  door(c, x + bw / 2 + 4, y + 8, bw / 2 - 12, bh - 16, KC.cab, 'l');
}

/** Module B: three drawers. */
export function cabB(c: C, w: number, h: number): void {
  const [x, y, bw, bh] = carcass(c, w, h, KC.cabLight);
  const dh = (bh - 28) / 3;
  for (let i = 0; i < 3; i++) drawer(c, x + 8, y + 8 + i * (dh + 6), bw - 16, dh, KC.cabLight);
}

/** Module C: the cooker, an oven with a window and a row of knobs. */
export function cabC(c: C, w: number, h: number): void {
  const [x, y, bw, bh] = carcass(c, w, h, KC.cream);
  const knobs = bh * 0.2;
  const panel = rrect(x + 8, y + 8, bw - 16, knobs, 5);
  flat(c, panel, '#e5dccb', 2.5);
  for (let i = 0; i < 4; i++)
    dot(c, x + 30 + i * ((bw - 60) / 3), y + 8 + knobs / 2, 8, KC.tomato, 2.5);
  const oven = rrect(x + 14, y + knobs + 22, bw - 28, bh - knobs - 34, 8);
  solid(c, oven, [x + 14, y + knobs + 22, bw - 28, bh - knobs - 34], '#d9d2c2', 3);
  const glass = rrect(x + 30, y + knobs + 48, bw - 60, bh - knobs - 90, 8);
  flat(c, glass, '#4a5368', 3);
  gloss(c, glass, x + 36, y + knobs + 50, bw * 0.35, bh - knobs - 90, 0.5);
  line(
    c,
    [
      [x + 28, y + knobs + 34],
      [x + bw - 28, y + knobs + 34],
    ],
    KC.steel,
    7,
  );
}

/** Module D: open below, a shelf of plates and a pot behind a curtain. */
export function cabD(c: C, w: number, h: number): void {
  const [x, y, bw, bh] = carcass(c, w, h, KC.cab);
  const hole = rrect(x + 10, y + 10, bw - 20, bh - 20, 6);
  flat(c, hole, darker(KC.cabDark, 0.55), 3);
  const cur = poly(
    [
      [x + 10, y + 10],
      [x + bw - 10, y + 10],
      [x + bw - 10, y + bh * 0.7],
      [x + 10, y + bh * 0.7],
    ],
    4,
  );
  c.save();
  c.clip(hole);
  c.fillStyle = KC.cream;
  c.fill(cur);
  c.fillStyle = 'rgba(216,67,78,0.55)';
  for (let i = 0; i < 6; i++) c.fillRect(x + 10 + i * (bw / 5.5), y + 10, bw / 11, bh * 0.7);
  c.restore();
  c.lineWidth = 2.5;
  c.strokeStyle = KC.ink;
  c.stroke(cur);
  const pot = ellipse(x + bw * 0.5, y + bh * 0.84, 26, 18);
  solid(c, pot, [x + bw * 0.5 - 26, y + bh * 0.84 - 18, 52, 36], KC.copper, 2.5);
}

/** A hanging wall unit: A two doors, B open shelf with plates. */
export function upA(c: C, w: number, h: number): void {
  const body = rrect(6, 6, w - 12, h - 14, 8);
  solid(c, body, [6, 6, w - 12, h - 14], KC.cab, 3);
  shadeSide(c, body, [6, 6, w - 12, h - 14], 'right', 0.14);
  const dw = (w - 28) / 2;
  door(c, 12, 12, dw, h - 28, KC.cabLight, 'r');
  door(c, 16 + dw, 12, dw, h - 28, KC.cabLight, 'l');
}

export function upB(c: C, w: number, h: number): void {
  const body = rrect(6, 6, w - 12, h - 14, 8);
  solid(c, body, [6, 6, w - 12, h - 14], darker(KC.cabDark, 0.1), 3);
  const shelf = (y: number): void => {
    const s = rrect(12, y, w - 24, 10, 3);
    solid(c, s, [12, y, w - 24, 10], KC.wood, 2.5);
  };
  shelf(h * 0.45);
  shelf(h - 28);
  for (let i = 0; i < 4; i++) {
    const px = 34 + i * 54;
    const plate = ellipse(px, h * 0.45 - 20, 22, 20);
    solid(c, plate, [px - 22, h * 0.45 - 40, 44, 40], i % 2 ? KC.cream : '#bcd8e8', 2.5);
    dot(c, px, h * 0.45 - 20, 6, i % 2 ? KC.tomato : KC.cream, 2);
  }
  for (let i = 0; i < 3; i++) {
    const px = 44 + i * 70;
    const mug = rrect(px - 16, h - 28 - 38, 32, 38, 7);
    solid(c, mug, [px - 16, h - 66, 32, 38], [KC.butter, KC.tomato, KC.leaf][i] as string, 2.5);
    c.beginPath();
    c.arc(px + 20, h - 47, 9, -Math.PI / 2, Math.PI / 2);
    c.lineWidth = 4;
    c.strokeStyle = KC.ink;
    c.stroke();
  }
}

/** The window: a frame, four panes of morning sky, a sill and gingham curtains tied back. */
export function windowArt(c: C, w: number, h: number): void {
  const frame = rrect(34, 12, w - 68, h - 70, 10);
  solid(c, frame, [34, 12, w - 68, h - 70], KC.cream, 4);
  const pane = rrect(52, 30, w - 104, h - 106, 6);
  const g = c.createLinearGradient(0, 30, 0, h - 76);
  g.addColorStop(0, '#9fd6f0');
  g.addColorStop(1, '#eaf6fa');
  c.fillStyle = g;
  c.fill(pane);
  c.save();
  c.clip(pane);
  c.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [cx, cy, r] of [
    [110, 110, 34],
    [150, 100, 26],
    [215, 150, 30],
    [248, 140, 22],
  ] as const) {
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = KC.leaf;
  c.fillRect(52, h - 130, w, 40);
  c.restore();
  c.lineWidth = 4;
  c.strokeStyle = KC.ink;
  c.stroke(pane);
  line(
    c,
    [
      [w / 2, 30],
      [w / 2, h - 76],
    ],
    KC.cream,
    10,
  );
  line(
    c,
    [
      [52, (h - 40) / 2 + 6],
      [w - 52, (h - 40) / 2 + 6],
    ],
    KC.cream,
    10,
  );
  line(
    c,
    [
      [w / 2, 30],
      [w / 2, h - 76],
    ],
    KC.ink,
    2,
  );
  line(
    c,
    [
      [52, (h - 40) / 2 + 6],
      [w - 52, (h - 40) / 2 + 6],
    ],
    KC.ink,
    2,
  );
  const sill = rrect(22, h - 64, w - 44, 18, 6);
  solid(c, sill, [22, h - 64, w - 44, 18], KC.wood, 3);
  for (const side of [0, 1]) {
    const x0 = side ? w - 70 : 4;
    const cur = poly(
      [
        [x0, 8],
        [x0 + 66, 8],
        [x0 + 52, h - 70],
        [x0 + 14, h - 70],
      ],
      6,
    );
    c.save();
    c.fillStyle = KC.cream;
    c.fill(cur);
    c.clip(cur);
    c.fillStyle = 'rgba(216,67,78,0.5)';
    for (let i = 0; i < 6; i++) c.fillRect(x0 + i * 14, 0, 7, h);
    for (let j = 0; j < 14; j++) c.fillRect(x0, 8 + j * 30, 80, 15);
    c.restore();
    c.lineWidth = 3;
    c.strokeStyle = KC.ink;
    c.stroke(cur);
  }
  const rod = rrect(0, 4, w, 10, 5);
  solid(c, rod, [0, 4, w, 10], KC.copper, 3);
}
