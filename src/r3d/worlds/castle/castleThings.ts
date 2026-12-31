/** What stands about the Castle's hall, painted in code: the throne, empty armour, candle stands, lances, the feast's table, the barrel, the crests and the small pictures of the hall's life. */

import {
  INK,
  LINE,
  ball,
  box,
  oval,
  poly,
  rrPath,
  shade,
  stroke,
  type Ctx,
} from '../toyshop/toyDraw';

const TAU = Math.PI * 2;
const GOLD = '#ffc94f';
const STEEL = '#b9c6de';
const WOOD = '#a86a45';
const RED = '#c8455c';

/** A round of light on polished metal. */
function shine(c: Ctx, x: number, y: number, rx: number, ry: number, turn = -0.5): void {
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, TAU);
  c.fill();
}

export function throne(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  // The tall back: gold, with a crimson cushion buttoned into it.
  poly(
    c,
    [
      [cx - w * 0.3, y + h * 0.66],
      [cx - w * 0.33, y + h * 0.16],
      [cx - w * 0.16, y + h * 0.1],
      [cx, y + h * 0.02],
      [cx + w * 0.16, y + h * 0.1],
      [cx + w * 0.33, y + h * 0.16],
      [cx + w * 0.3, y + h * 0.66],
    ],
    GOLD,
  );
  rrPath(c, cx - w * 0.22, y + h * 0.18, w * 0.44, h * 0.44, 26);
  c.fillStyle = RED;
  c.fill();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      ball(
        c,
        cx + (j - 1) * w * 0.12 * (i % 2 ? 0.6 : 1),
        y + h * (0.26 + i * 0.12),
        4.5,
        '#ffe39a',
        2,
      );
  for (const d of [-1, 1]) ball(c, cx + d * w * 0.33, y + h * 0.13, 13, GOLD);
  ball(c, cx, y + h * 0.055, 15, '#6fc3f0');
  // The seat, the arms and the feet.
  box(c, cx - w * 0.4, y + h * 0.66, w * 0.8, h * 0.17, 9, GOLD);
  box(c, cx - w * 0.32, y + h * 0.6, w * 0.64, h * 0.1, 16, '#dc5a6c');
  box(c, cx - w * 0.27, y + h * 0.72, w * 0.54, h * 0.07, 6, '#e8a63e', LINE * 0.7);
  for (const d of [-1, 1]) {
    box(c, cx + d * w * 0.4 - 15, y + h * 0.46, 30, h * 0.46, 8, GOLD);
    oval(c, cx + d * w * 0.4, y + h * 0.46, 23, 18, '#ffdc80');
    ball(c, cx + d * w * 0.4, y + h * 0.955, 13, GOLD);
  }
  shine(c, cx - w * 0.27, y + h * 0.3, 4, 28, 0.05);
}

/** An empty suit of armour on its stand. No face: only a dark slit, so nobody takes it for one of the gang. */
export function armour(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w * 0.52;
  box(c, x + w * 0.14, y + h * 0.93, w * 0.76, h * 0.06, 5, WOOD);
  // The halberd it leans on.
  stroke(
    c,
    [
      [x + w * 0.12, y + h * 0.95],
      [x + w * 0.12, y + h * 0.07],
    ],
    WOOD,
    7,
  );
  poly(
    c,
    [
      [x + w * 0.12, y + h * 0.01],
      [x + w * 0.05, y + h * 0.09],
      [x + w * 0.12, y + h * 0.13],
      [x + w * 0.27, y + h * 0.17],
      [x + w * 0.27, y + h * 0.07],
    ],
    '#dbe4f2',
  );
  for (const d of [-1, 1]) {
    box(c, cx + d * w * 0.13 - 13, y + h * 0.6, 26, h * 0.31, 9, STEEL);
    ball(c, cx + d * w * 0.13, y + h * 0.74, 13, '#d3dded');
    oval(c, cx + d * w * 0.15, y + h * 0.92, 20, 9, STEEL);
  }
  for (const d of [-1, 1]) {
    stroke(
      c,
      [
        [cx + d * w * 0.25, y + h * 0.34],
        [cx + d * w * 0.31, y + h * 0.47],
        [cx + d * w * (d < 0 ? 0.36 : 0.2), y + h * 0.54],
      ],
      STEEL,
      19,
    );
    ball(c, cx + d * w * (d < 0 ? 0.38 : 0.2), y + h * 0.545, 11, '#8f9dbb');
  }
  poly(
    c,
    [
      [cx - w * 0.23, y + h * 0.3],
      [cx + w * 0.23, y + h * 0.3],
      [cx + w * 0.17, y + h * 0.54],
      [cx, y + h * 0.58],
      [cx - w * 0.17, y + h * 0.54],
    ],
    STEEL,
  );
  poly(
    c,
    [
      [cx - w * 0.18, y + h * 0.55],
      [cx + w * 0.18, y + h * 0.55],
      [cx + w * 0.23, y + h * 0.66],
      [cx - w * 0.23, y + h * 0.66],
    ],
    '#5a78c8',
  );
  stroke(
    c,
    [
      [cx, y + h * 0.33],
      [cx, y + h * 0.53],
    ],
    '#8f9dbb',
    4,
    false,
  );
  for (const d of [-1, 1]) oval(c, cx + d * w * 0.25, y + h * 0.325, 22, 17, '#d3dded');
  // The helmet, with its plume.
  poly(
    c,
    [
      [cx, y + h * 0.13],
      [cx + w * 0.04, y + h * 0.02],
      [cx + w * 0.24, y],
      [cx + w * 0.34, y + h * 0.09],
      [cx + w * 0.22, y + h * 0.07],
      [cx + w * 0.1, y + h * 0.12],
    ],
    '#5a78c8',
  );
  oval(c, cx, y + h * 0.2, w * 0.17, h * 0.085, '#cfd9ea');
  box(c, cx - w * 0.17, y + h * 0.205, w * 0.34, h * 0.075, 9, STEEL);
  c.fillStyle = '#2a2444';
  c.fillRect(cx - w * 0.12, y + h * 0.192, w * 0.24, 7);
  for (let i = -2; i <= 2; i++) c.fillRect(cx + i * w * 0.05 - 1.5, y + h * 0.23, 3, h * 0.03);
  shine(c, cx - w * 0.08, y + h * 0.15, 8, 4);
  shine(c, cx - w * 0.12, y + h * 0.37, 5, 14, 0.15);
}

/** A tall iron stand with three fat candles. The flames are alive, so they are not here. */
export function stand(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const iron = '#6b5f8c';
  for (const d of [-1, 0, 1])
    stroke(
      c,
      [
        [cx, y + h * 0.84],
        [cx + d * w * 0.36, y + h * 0.97],
      ],
      iron,
      9,
    );
  stroke(
    c,
    [
      [cx, y + h * 0.3],
      [cx, y + h * 0.88],
    ],
    iron,
    10,
  );
  ball(c, cx, y + h * 0.55, 11, GOLD);
  stroke(
    c,
    [
      [cx - w * 0.34, y + h * 0.27],
      [cx - w * 0.26, y + h * 0.35],
      [cx, y + h * 0.37],
      [cx + w * 0.26, y + h * 0.35],
      [cx + w * 0.34, y + h * 0.27],
    ],
    iron,
    8,
  );
  for (const [d, top] of CANDLES) {
    oval(c, cx + d * w, y + h * 0.27, 15, 6, GOLD);
    box(c, cx + d * w - 10, y + h * top, 20, h * (0.265 - top), 5, '#fff1d0');
    c.fillStyle = '#fffaf0';
    c.fillRect(cx + d * w - 7, y + h * top + 3, 5, 18);
  }
}
/** Each candle: how far from the middle (a share of the stand's width), where its top is (a share of its height down). */
export const CANDLES = [
  [-0.34, 0.16],
  [0.34, 0.14],
  [0, 0.1],
] as const;

/** Tilting lances and a round shield in a rack. */
export function lances(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [k, lean, col] of [
    [0.22, -0.06, '#ff9dbf'],
    [0.42, 0, '#ffd66a'],
    [0.62, 0.05, '#7fc8f4'],
    [0.8, 0.1, '#8fe0c0'],
  ] as const) {
    const [bx, tx] = [x + w * k, x + w * (k + lean)];
    stroke(
      c,
      [
        [bx, y + h * 0.94],
        [tx, y + h * 0.08],
      ],
      col,
      10,
    );
    for (let i = 0; i < 5; i++) {
      const t = 0.14 + i * 0.16;
      stroke(
        c,
        [
          [tx + (bx - tx) * t - 5, y + h * (0.08 + 0.86 * t) + 5],
          [tx + (bx - tx) * t + 5, y + h * (0.08 + 0.86 * t) - 5],
        ],
        '#fffaf0',
        4,
        false,
      );
    }
    ball(c, tx, y + h * 0.07, 9, GOLD);
  }
  for (const k of [0.5, 0.8]) box(c, x + w * 0.05, y + h * k, w * 0.9, 17, 6, WOOD);
  for (const k of [0.06, 0.86]) box(c, x + w * k, y + h * 0.46, 15, h * 0.52, 5, shade(WOOD, 0.88));
  const [sx, sy] = [x + w * 0.46, y + h * 0.72];
  ball(c, sx, sy, w * 0.3, GOLD);
  ball(c, sx, sy, w * 0.235, '#5a78c8');
  poly(
    c,
    [...Array(10).keys()].map((i) => {
      const a = (i / 10) * TAU - TAU / 4;
      const q = w * (i % 2 ? 0.075 : 0.165);
      return [sx + Math.cos(a) * q, sy + Math.sin(a) * q] as const;
    }),
    '#fff1c8',
    LINE * 0.8,
  );
}
