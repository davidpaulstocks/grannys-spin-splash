/** What stands about the Haunted House, painted in code: the crooked clock, the armchair, and the candle stand. None of it has a face, so nobody takes it for one of the gang. */

import { INK, LINE, ball, box, oval, poly, shade, stroke, type Ctx } from '../toyshop/toyDraw';

const TAU = Math.PI * 2;
const GILT = '#f0bc55';
const WOOD = '#9a6070';
const IRON = '#6b5f8c';

/** Where the clock's dial, its pendulum's nail and its hood's little door are, shares of its height down from the top. */
export const CLOCK = { dial: 0.235, nail: 0.4, hatch: 0.075 } as const;

export function clock(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  // It leans one way at the waist and the other at the head.
  poly(
    c,
    [
      [cx - w * 0.3, y + h * 0.36],
      [cx + w * 0.34, y + h * 0.36],
      [cx + w * 0.3, y + h * 0.82],
      [cx - w * 0.33, y + h * 0.82],
    ],
    WOOD,
  );
  poly(
    c,
    [
      [cx - w * 0.42, y + h * 0.8],
      [cx + w * 0.42, y + h * 0.8],
      [cx + w * 0.46, y + h * 0.985],
      [cx - w * 0.46, y + h * 0.985],
    ],
    shade(WOOD, 0.9),
  );
  box(c, cx - w * 0.2, y + h * 0.39, w * 0.4, h * 0.38, 10, '#2f2250');
  poly(
    c,
    [
      [cx - w * 0.46, y + h * 0.13],
      [cx + w * 0.4, y + h * 0.12],
      [cx + w * 0.46, y + h * 0.35],
      [cx - w * 0.42, y + h * 0.36],
    ],
    shade(WOOD, 1.1),
  );
  poly(
    c,
    [
      [cx - w * 0.5, y + h * 0.145],
      [cx - w * 0.3, y + h * 0.07],
      [cx - w * 0.1, y + h * 0.03],
      [cx + w * 0.02, y + h * 0.005],
      [cx + w * 0.14, y + h * 0.03],
      [cx + w * 0.32, y + h * 0.065],
      [cx + w * 0.49, y + h * 0.13],
    ],
    shade(WOOD, 1.2),
  );
  c.beginPath();
  c.arc(cx, y + h * CLOCK.hatch + 8, w * 0.13, Math.PI, 0);
  c.closePath();
  c.fillStyle = '#2f2250';
  c.fill();
  const dy = y + h * CLOCK.dial;
  ball(c, cx, dy, w * 0.33, GILT);
  c.beginPath();
  c.arc(cx, dy, w * 0.265, 0, TAU);
  c.fillStyle = '#fff4d6';
  c.fill();
  c.lineWidth = LINE * 0.8;
  c.strokeStyle = INK;
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ball(c, cx + Math.sin(a) * w * 0.215, dy - Math.cos(a) * w * 0.215, i % 3 ? 2.2 : 4, INK, 0);
  }
  stroke(
    c,
    [
      [cx, dy],
      [cx - w * 0.05, dy - w * 0.18],
    ],
    INK,
    5,
    false,
  );
  stroke(
    c,
    [
      [cx, dy],
      [cx + w * 0.02, dy - w * 0.13],
    ],
    INK,
    6,
    false,
  );
  for (const d of [-1, 1]) ball(c, cx + d * w * 0.38, y + h * 0.985 - 6, 8, GILT, LINE * 0.8);
}

/** A wing armchair in buttoned velvet, a lace cloth over its back. */
export function armchair(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [RED, LIT] = ['#c25478', '#d9708f'];
  for (const k of [0.13, 0.8]) box(c, x + w * k, y + h * 0.86, w * 0.08, h * 0.13, 4, WOOD);
  // The back with its two wings.
  c.beginPath();
  c.moveTo(x + w * 0.16, y + h * 0.66);
  c.lineTo(x + w * 0.12, y + h * 0.2);
  c.quadraticCurveTo(x + w * 0.16, y + h * 0.03, x + w * 0.34, y + h * 0.1);
  c.quadraticCurveTo(x + w * 0.5, y - h * 0.02, x + w * 0.66, y + h * 0.1);
  c.quadraticCurveTo(x + w * 0.84, y + h * 0.03, x + w * 0.88, y + h * 0.2);
  c.lineTo(x + w * 0.84, y + h * 0.66);
  c.closePath();
  c.fillStyle = RED;
  c.fill();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  box(c, x + w * 0.26, y + h * 0.13, w * 0.48, h * 0.5, 26, LIT, LINE * 0.8);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - (j % 2); i++) ball(c, x + w * (0.36 + (j % 2) * 0.07 + i * 0.14), y + h * (0.33 + j * 0.1), 5, GILT, LINE * 0.5);
  poly(
    c,
    [
      [x + w * 0.34, y + h * 0.05],
      [x + w * 0.66, y + h * 0.05],
      [x + w * 0.66, y + h * 0.2],
      [x + w * 0.58, y + h * 0.26],
      [x + w * 0.5, y + h * 0.2],
      [x + w * 0.42, y + h * 0.26],
      [x + w * 0.34, y + h * 0.2],
    ],
    '#fff6e2',
    LINE * 0.7,
  );
  // The seat, its cushion and the two fat arms.
  box(c, x + w * 0.12, y + h * 0.66, w * 0.76, h * 0.24, 10, '#a8436a');
  box(c, x + w * 0.2, y + h * 0.56, w * 0.6, h * 0.16, 16, '#e58aa2');
  for (const k of [0.02, 0.78]) {
    box(c, x + w * k, y + h * 0.5, w * 0.2, h * 0.4, 18, RED);
    ball(c, x + w * (k + 0.1), y + h * 0.56, w * 0.085, LIT);
  }
}

/** Each candle of the stand: how far from the middle (a share of the stand's width), where its top is (a share of its height down). */
export const WICKS = [
  [-0.36, 0.17],
  [0.36, 0.13],
  [0, 0.09],
] as const;

/** A tall iron stand that has been bent and bent back, wax down it. The flames are alive, so they are not here. */
export function stand(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  for (const d of [-1, 0, 1])
    stroke(
      c,
      [
        [cx, y + h * 0.84],
        [cx + d * w * 0.36, y + h * 0.97],
      ],
      IRON,
      9,
    );
  stroke(
    c,
    [
      [cx, y + h * 0.28],
      [cx + 5, y + h * 0.42],
      [cx - 5, y + h * 0.58],
      [cx + 4, y + h * 0.74],
      [cx, y + h * 0.88],
    ],
    IRON,
    10,
  );
  stroke(
    c,
    [
      [cx - w * 0.36, y + h * 0.28],
      [cx - w * 0.3, y + h * 0.36],
      [cx, y + h * 0.33],
      [cx + w * 0.3, y + h * 0.36],
      [cx + w * 0.36, y + h * 0.26],
    ],
    IRON,
    8,
  );
  for (const [d, top] of WICKS) {
    const foot = d === 0 ? 0.28 : d < 0 ? 0.275 : 0.255;
    oval(c, cx + d * w, y + h * foot, 16, 6, GILT);
    box(c, cx + d * w - 10, y + h * top, 20, h * (foot - top), 5, '#fff1d0');
    stroke(
      c,
      [
        [cx + d * w + 9, y + h * top + 6],
        [cx + d * w + 10, y + h * (foot + 0.03)],
      ],
      '#ffe6b4',
      6,
      false,
    );
  }
}
