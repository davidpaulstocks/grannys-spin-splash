/** Pictures of the Haunted House's small live things (`hauntedCards.ts`): the night in the window and its bars, clouds, candles, flames, the portraits' pupils and lids, the clock's pendulum and spook, the moonlight on the floor. */

import { INK, LINE, ball, box, glow, oval, poly, stroke, type Ctx } from '../toyshop/toyDraw';

const TAU = Math.PI * 2;
const GILT = '#f0bc55';

export function candle(c: Ctx, w: number, h: number): void {
  box(c, w * 0.18, h * 0.14, w * 0.64, h * 0.82, 7, '#fff1d0');
  c.fillStyle = '#ffdca0';
  c.fillRect(w * 0.24, h * 0.17, w * 0.5, h * 0.12);
  stroke(
    c,
    [
      [w * 0.72, h * 0.2],
      [w * 0.74, h * 0.52],
    ],
    '#ffe6b4',
    6,
    false,
  );
  stroke(
    c,
    [
      [w * 0.5, h * 0.15],
      [w * 0.52, h * 0.04],
    ],
    INK,
    3,
    false,
  );
}

/** A flame, hot at its heart; the fire is five of them over the logs. */
export function flame(c: Ctx, w: number, h: number): void {
  tongue(c, w / 2, h * 0.94, w * 0.42, h * 0.86);
}
function tongue(c: Ctx, cx: number, foot: number, half: number, tall: number): void {
  for (const [k, col] of [
    [1, '#ff9a3c'],
    [0.72, '#ffcf4f'],
    [0.42, '#fff6cc'],
  ] as const) {
    const q = half * k;
    c.beginPath();
    c.moveTo(cx, foot - tall * k);
    c.quadraticCurveTo(cx + q * 1.5, foot - tall * 0.4 * k, cx + q * 0.8, foot - tall * 0.12 * k);
    c.quadraticCurveTo(cx, foot + tall * 0.08 * k, cx - q * 0.8, foot - tall * 0.12 * k);
    c.quadraticCurveTo(cx - q * 1.4, foot - tall * 0.42 * k, cx, foot - tall * k);
    c.fillStyle = col;
    c.fill();
  }
}
export function fire(c: Ctx, w: number, h: number): void {
  for (const [k, t, q] of [
    [0.16, 0.5, 0.1],
    [0.84, 0.46, 0.1],
    [0.32, 0.74, 0.13],
    [0.7, 0.68, 0.13],
    [0.5, 0.94, 0.17],
  ] as const)
    tongue(c, w * k, h * 0.96, w * q, h * t);
}

export function pupil(c: Ctx, w: number, h: number): void {
  c.fillStyle = INK;
  c.beginPath();
  c.arc(w / 2, h / 2, w * 0.44, 0, TAU);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(w * 0.38, h * 0.34, w * 0.13, 0, TAU);
  c.fill();
}
/** Both the lids of one eye, shut. */
export function lid(c: Ctx, w: number, h: number): void {
  oval(c, w / 2, h / 2, w * 0.44, h * 0.42, '#c9b6dc', LINE * 0.8);
  stroke(
    c,
    [
      [w * 0.12, h * 0.56],
      [w * 0.5, h * 0.7],
      [w * 0.88, h * 0.56],
    ],
    INK,
    3,
    false,
  );
}

/** What lives in the clock: a very small spook, waving. */
export function spook(c: Ctx, w: number, h: number): void {
  c.beginPath();
  c.moveTo(w * 0.16, h * 0.98);
  c.quadraticCurveTo(w * 0.1, h * 0.12, w * 0.5, h * 0.1);
  c.quadraticCurveTo(w * 0.9, h * 0.12, w * 0.84, h * 0.98);
  c.closePath();
  c.fillStyle = '#eafff2';
  c.fill();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  for (const d of [-1, 1]) {
    ball(c, w * (0.5 + d * 0.14), h * 0.4, w * 0.075, INK, 0);
    oval(c, w * (0.5 + d * 0.24), h * 0.54, w * 0.07, h * 0.04, '#ffb3c4', 0);
    oval(c, w * (0.5 + d * 0.38), h * 0.62, w * 0.09, h * 0.12, '#eafff2');
  }
  oval(c, w * 0.5, h * 0.58, w * 0.08, h * 0.09, '#d9607e', LINE * 0.7);
}

export function pendulum(c: Ctx, w: number, h: number): void {
  stroke(
    c,
    [
      [w / 2, 2],
      [w / 2, h * 0.78],
    ],
    GILT,
    6,
  );
  ball(c, w / 2, h * 0.82, w * 0.36, GILT);
}

/** Six candles on a crooked iron ring, dripping glass. */
export function chandelier(c: Ctx, w: number, h: number): void {
  const cx = w / 2;
  stroke(
    c,
    [
      [cx, 0],
      [cx + 3, h * 0.4],
    ],
    GILT,
    6,
  );
  for (const d of [-1, 1])
    stroke(
      c,
      [
        [cx, h * 0.3],
        [cx + d * w * 0.4, h * 0.62],
      ],
      GILT,
      5,
    );
  for (let i = 0; i < 6; i++) {
    const d = (i - 2.5) / 2.5;
    const by = h * (0.62 + 0.1 * (1 - d * d));
    glow(c, cx + d * w * 0.4, by - h * 0.32, 26, '255,206,120', 0.9);
    box(c, cx + d * w * 0.4 - 7, by - h * 0.22, 14, h * 0.2, 4, '#fff1d0', LINE * 0.8);
    poly(
      c,
      [
        [cx + d * w * 0.4, by - h * 0.38],
        [cx + d * w * 0.4 + 7, by - h * 0.27],
        [cx + d * w * 0.4, by - h * 0.22],
        [cx + d * w * 0.4 - 7, by - h * 0.27],
      ],
      '#ffcf4f',
      0,
    );
  }
  c.beginPath();
  c.ellipse(cx, h * 0.66, w * 0.43, h * 0.11, 0, 0, Math.PI);
  c.lineWidth = 15;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = 9;
  c.strokeStyle = GILT;
  c.stroke();
  for (let i = 0; i < 5; i++) ball(c, cx + (i - 2) * w * 0.16, h * (0.86 - Math.abs(i - 2) * 0.035), 7, '#aef0e4', LINE * 0.7);
}
