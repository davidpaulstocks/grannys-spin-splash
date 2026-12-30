/** The things that stand about the Football Stadium's pitch, painted in code: cones, bottles, a camera, a kit bag and the dugout. */

import { ball, box, oval, poly, rrPath, shade, stroke, type Ctx } from '../toyshop/toyDraw';
import { star } from './stadiumProps';

/** A stack of training cones, one lying on its side. */
export function cones(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cone = (cx: number, foot: number, r: number, tall: number): void => {
    oval(c, cx, foot, r, r * 0.28, '#e8702c');
    poly(
      c,
      [
        [cx - r * 0.72, foot - 2],
        [cx - r * 0.16, foot - tall],
        [cx + r * 0.16, foot - tall],
        [cx + r * 0.72, foot - 2],
      ],
      '#ff8a3d',
    );
    poly(
      c,
      [
        [cx - r * 0.48, foot - tall * 0.38],
        [cx - r * 0.34, foot - tall * 0.62],
        [cx + r * 0.34, foot - tall * 0.62],
        [cx + r * 0.48, foot - tall * 0.38],
      ],
      '#fdf7e6',
      0,
    );
  };
  cone(x + w * 0.7, y + h * 0.88, w * 0.24, h * 0.62);
  cone(x + w * 0.32, y + h * 0.9, w * 0.29, h * 0.84);
}

/** A crate of drink bottles. */
export function crate(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (let i = 0; i < 5; i++) {
    const bx = x + w * (0.1 + i * 0.17);
    box(c, bx, y + h * 0.16, w * 0.13, h * 0.5, 7, i % 2 ? '#4db3e5' : '#f5f2e8', 2.6);
    box(c, bx + w * 0.03, y + h * 0.03, w * 0.07, h * 0.15, 3, '#f26b9e', 2.4);
  }
  box(c, x, y + h * 0.42, w, h * 0.57, 9, '#4a68c9');
  for (const t of [0.12, 0.42, 0.72])
    box(c, x + w * t, y + h * 0.56, w * 0.18, h * 0.24, 5, '#33489a', 0);
}

/** The photographers' camera on its three legs. */
export function camera(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  for (const d of [-0.42, 0.02, 0.42])
    stroke(
      c,
      [
        [cx, y + h * 0.42],
        [cx + d * w, y + h * 0.97],
      ],
      '#6b6f8c',
      6,
    );
  box(c, x + w * 0.1, y + h * 0.14, w * 0.8, h * 0.3, 9, '#3c4266');
  box(c, x + w * 0.34, y + h * 0.05, w * 0.32, h * 0.12, 5, '#565d86');
  ball(c, cx, y + h * 0.29, w * 0.19, '#8fd4f2');
  ball(c, cx, y + h * 0.29, w * 0.09, '#2b3154', 0);
  box(c, x + w * 0.74, y + h * 0.19, w * 0.09, h * 0.05, 2, '#ff5a5a', 0);
}

/** A kit bag with a towel over it. */
export function bag(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(
    c,
    [
      [x + w * 0.3, y + h * 0.42],
      [x + w * 0.36, y + h * 0.1],
      [x + w * 0.62, y + h * 0.1],
      [x + w * 0.68, y + h * 0.42],
    ],
    '#f5f2e8',
    7,
  );
  box(c, x, y + h * 0.32, w, h * 0.64, 26, '#e0588c');
  box(c, x + w * 0.4, y + h * 0.32, w * 0.2, h * 0.64, 0, '#f5f2e8', 2.4);
  poly(c, star(x + w * 0.5, y + h * 0.62, 15), '#ffc93c', 2.4);
}

/** The bench under its clear roof. */
export function shelter(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + 4, y + h * 0.12, w - 8, h * 0.84, 26, '#3f6fb8');
  rrPath(c, x + 18, y + h * 0.22, w - 36, h * 0.52, 16);
  c.fillStyle = '#a9dcf5';
  c.fill();
  poly(
    c,
    [
      [x + 40, y + h * 0.24],
      [x + 96, y + h * 0.24],
      [x + 60, y + h * 0.72],
      [x + 22, y + h * 0.72],
    ],
    '#d8f1fc',
    0,
  );
  for (let i = 0; i < 5; i++) {
    const sx = x + w * (0.09 + i * 0.17);
    box(c, sx, y + h * 0.42, w * 0.13, h * 0.34, 9, i % 2 ? '#ffc93c' : '#f26b9e', 2.8);
    box(
      c,
      sx - 2,
      y + h * 0.72,
      w * 0.14,
      h * 0.13,
      5,
      shade(i % 2 ? '#ffc93c' : '#f26b9e', 0.86),
      2.8,
    );
  }
  box(c, x, y + 4, w, h * 0.16, 14, '#5b8bd6');
}
