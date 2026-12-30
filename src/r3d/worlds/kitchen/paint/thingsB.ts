/** The smaller things of the Kitchen's set (2 of 3): the last hanging utensils, the towel, rail, clock, stool, bin and stacked pots. */

import { KC } from '../kitchen.data';
import { dot, ellipse, flat, gloss, line, poly, rrect, shadeSide, solid, type C } from './brush';

export function hWhisk(c: C, w: number, h: number): void {
  line(
    c,
    [
      [w / 2, 6],
      [w / 2, h * 0.4],
    ],
    KC.ink,
    11,
  );
  line(
    c,
    [
      [w / 2, 6],
      [w / 2, h * 0.4],
    ],
    KC.wood,
    6,
  );
  for (const k of [-0.7, -0.3, 0.3, 0.7]) {
    c.beginPath();
    c.moveTo(w / 2, h * 0.4);
    c.quadraticCurveTo(w / 2 + k * w * 0.9, h * 0.7, w / 2, h * 0.97);
    c.lineWidth = 3;
    c.strokeStyle = KC.ink;
    c.stroke();
  }
}

export function hColander(c: C, w: number, h: number): void {
  line(
    c,
    [
      [w / 2, 4],
      [w / 2, h * 0.3],
    ],
    KC.ink,
    4,
  );
  const bowl = poly(
    [
      [3, h * 0.35],
      [w - 3, h * 0.35],
      [w * 0.8, h - 4],
      [w * 0.2, h - 4],
    ],
    12,
  );
  solid(c, bowl, [3, h * 0.35, w - 6, h * 0.65], KC.steel, 3);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 5; i++)
      dot(c, w * (0.2 + i * 0.15 + (j % 2) * 0.07), h * (0.52 + j * 0.14), 3, KC.ink, 0.5);
}

export function towel(c: C, w: number, h: number): void {
  const rod = rrect(0, 2, w, 10, 5);
  solid(c, rod, [0, 2, w, 10], KC.copper, 3);
  const cloth = poly(
    [
      [w * 0.14, 10],
      [w * 0.86, 10],
      [w * 0.8, h - 4],
      [w * 0.2, h - 4],
    ],
    6,
  );
  c.save();
  c.fillStyle = KC.cream;
  c.fill(cloth);
  c.clip(cloth);
  c.fillStyle = 'rgba(216,67,78,0.5)';
  for (let j = 0; j < 8; j++) c.fillRect(0, 12 + j * 18, w, 9);
  for (let i = 0; i < 5; i++) c.fillRect(w * 0.1 + i * 15, 0, 8, h);
  c.restore();
  c.lineWidth = 3;
  c.strokeStyle = KC.ink;
  c.stroke(cloth);
}

export function rail(c: C, w: number, h: number): void {
  const bar = rrect(0, 4, w, h - 8, 7);
  solid(c, bar, [0, 4, w, h - 8], KC.copper, 3);
  gloss(c, bar, 10, 5, w * 0.3, h - 10, 0.5);
  for (const x of [14, w - 14]) dot(c, x, h / 2, 5, KC.copperDark, 2);
}

export function clock(c: C, w: number, h: number): void {
  const face = ellipse(w / 2, h / 2, w * 0.46, h * 0.46);
  solid(c, face, [w * 0.04, h * 0.04, w * 0.92, h * 0.92], KC.cream, 4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(
      c,
      [
        [w / 2 + Math.sin(a) * w * 0.34, h / 2 - Math.cos(a) * h * 0.34],
        [w / 2 + Math.sin(a) * w * 0.4, h / 2 - Math.cos(a) * h * 0.4],
      ],
      KC.ink,
      3,
    );
  }
  line(
    c,
    [
      [w / 2, h / 2],
      [w / 2 + w * 0.12, h / 2 - h * 0.22],
    ],
    KC.ink,
    5,
  );
  line(
    c,
    [
      [w / 2, h / 2],
      [w / 2 - w * 0.2, h / 2 - h * 0.04],
    ],
    KC.tomato,
    4,
  );
  dot(c, w / 2, h / 2, 5, KC.ink, 1);
}

export function stool(c: C, w: number, h: number): void {
  for (const [x0, x1] of [
    [0.2, 0.08],
    [0.8, 0.92],
  ] as const) {
    line(
      c,
      [
        [w * x0, h * 0.28],
        [w * x1, h - 4],
      ],
      KC.ink,
      13,
    );
    line(
      c,
      [
        [w * x0, h * 0.28],
        [w * x1, h - 4],
      ],
      KC.wood,
      8,
    );
  }
  line(
    c,
    [
      [w * 0.14, h * 0.7],
      [w * 0.86, h * 0.7],
    ],
    KC.woodDark,
    6,
  );
  const seat = rrect(2, h * 0.1, w - 4, h * 0.22, 12);
  solid(c, seat, [2, h * 0.1, w - 4, h * 0.22], KC.tomato, 3);
  gloss(c, seat, 12, h * 0.12, w * 0.3, h * 0.18, 0.5);
}

export function bin(c: C, w: number, h: number): void {
  const body = poly(
    [
      [w * 0.1, h * 0.2],
      [w * 0.9, h * 0.2],
      [w * 0.82, h - 4],
      [w * 0.18, h - 4],
    ],
    8,
  );
  solid(c, body, [w * 0.1, h * 0.2, w * 0.8, h * 0.8], KC.steel, 3);
  shadeSide(c, body, [w * 0.1, h * 0.2, w * 0.8, h * 0.8], 'right', 0.2);
  const lid = rrect(w * 0.04, h * 0.1, w * 0.92, h * 0.14, 7);
  solid(c, lid, [w * 0.04, h * 0.1, w * 0.92, h * 0.14], KC.steelDark, 3);
  const pedal = rrect(w * 0.35, h * 0.9, w * 0.3, h * 0.07, 3);
  flat(c, pedal, KC.ink, 2);
  line(
    c,
    [
      [w * 0.3, h * 0.4],
      [w * 0.7, h * 0.4],
    ],
    'rgba(255,255,255,0.4)',
    4,
  );
}

export function stackpots(c: C, w: number, h: number): void {
  const p = (y: number, ww: number, col: string): void => {
    const b = rrect((w - ww) / 2, y, ww, h * 0.3, 10);
    solid(c, b, [(w - ww) / 2, y, ww, h * 0.3], col, 3);
    gloss(c, b, (w - ww) / 2 + 8, y + 3, ww * 0.18, h * 0.26, 0.5);
    dot(c, (w - ww) / 2 - 2, y + h * 0.1, 5, KC.ink, 1);
    dot(c, (w + ww) / 2 + 2, y + h * 0.1, 5, KC.ink, 1);
  };
  p(h * 0.66, w * 0.92, KC.steelDark);
  p(h * 0.36, w * 0.74, KC.copper);
  p(h * 0.08, w * 0.56, KC.tomato);
}
