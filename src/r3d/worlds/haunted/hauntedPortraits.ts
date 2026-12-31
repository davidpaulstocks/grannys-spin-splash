/** The Haunted House's portraits, painted in code: a lady, a gentleman and the house cat, each in a gilt frame. Their eyes follow the water (`hauntedLife.ts`). */

import { INK, LINE, ball, box, glow, oval, poly, rrPath, stroke, type Ctx } from '../toyshop/toyDraw';
import { PORTRAIT } from './haunted.data';

const GILT = '#e8b04c';

/** A sitter in a gilt frame hung a little crooked. The whites of the eyes are painted; what is in them moves, so it is not. */
export function portrait(c: Ctx, cx: number, cy: number, w: number, h: number, who: 'lady' | 'gent' | 'cat', tilt: number): void {
  c.save();
  c.translate(cx, cy);
  c.rotate(tilt);
  const t = w * 0.09;
  box(c, -w / 2 - t, -h / 2 - t, w + t * 2, h + t * 2, t * 1.4, GILT);
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const)
    ball(c, a * (w / 2 + t * 0.4), b * (h / 2 + t * 0.4), t * 0.8, '#ffd27a', LINE * 0.7);
  rrPath(c, -w / 2, -h / 2, w, h, t * 0.6);
  c.fillStyle = who === 'lady' ? '#35606e' : '#4a3a74';
  c.fill();
  c.lineWidth = LINE * 0.8;
  c.strokeStyle = INK;
  c.stroke();
  c.save();
  c.clip();
  glow(c, 0, -h * 0.05, w * 0.7, '190,240,255', 0.35);
  const L = LINE * Math.min(1, w / 130);
  if (who === 'cat') catFace(c, w, h);
  else person(c, w, h, who, L);
  c.restore();
  c.restore();
}

/** The house cat, sat for her likeness in a ruff. */
function catFace(c: Ctx, w: number, h: number): void {
  const FUR = '#8f7fc4';
  oval(c, 0, h * 0.5, w * 0.34, h * 0.2, '#fff1dc');
  for (const d of [-1, 1]) {
    poly(
      c,
      [
        [d * w * 0.3, -h * 0.02],
        [d * w * 0.29, -h * 0.44],
        [d * w * 0.05, -h * 0.26],
      ],
      FUR,
    );
    poly(
      c,
      [
        [d * w * 0.25, -h * 0.12],
        [d * w * 0.25, -h * 0.34],
        [d * w * 0.12, -h * 0.24],
      ],
      '#ffa9c0',
      0,
    );
  }
  oval(c, 0, h * 0.06, w * 0.33, h * 0.33, FUR);
  oval(c, 0, h * 0.2, w * 0.16, h * 0.13, '#d9cdf2', 0);
  eyes(c, w, h, LINE);
  poly(
    c,
    [
      [-w * 0.035, h * 0.12],
      [w * 0.035, h * 0.12],
      [0, h * 0.17],
    ],
    '#ff8fae',
    LINE * 0.6,
  );
  stroke(
    c,
    [
      [-w * 0.09, h * 0.21],
      [-w * 0.045, h * 0.25],
      [0, h * 0.19],
      [w * 0.045, h * 0.25],
      [w * 0.09, h * 0.21],
    ],
    INK,
    3.4,
    false,
  );
  for (const d of [-1, 1])
    for (const k of [0.13, 0.19])
      stroke(
        c,
        [
          [d * w * 0.19, h * k],
          [d * w * 0.4, h * (k * 1.7 - 0.12)],
        ],
        '#fff',
        2.6,
        false,
      );
}

/** The whites of a pair of eyes. */
function eyes(c: Ctx, w: number, h: number, line: number): void {
  const e = PORTRAIT.eyes;
  for (const d of [-1, 1]) oval(c, d * e.x * w, -e.y * h, e.r * w * 1.16, e.r * w * 1.3, '#fffbe8', line);
}

function person(c: Ctx, w: number, h: number, who: 'lady' | 'gent', L: number): void {
  const [face, y] = [w * 0.25, -h * 0.02];
  // Shoulders, then hair, then the pale long face.
  oval(c, 0, h * 0.5, w * 0.42, h * 0.24, who === 'lady' ? '#b85f94' : '#3c7f88', L);
  if (who === 'lady') {
    oval(c, 0, -h * 0.28, w * 0.26, h * 0.22, '#e9e2f4', L);
    for (const k of [-0.36, -0.26, -0.16])
      stroke(
        c,
        [
          [-w * 0.2, h * k],
          [w * 0.2, h * (k + 0.05)],
        ],
        '#b9a9d8',
        w * 0.03,
        false,
      );
    oval(c, w * 0.24, -h * 0.06, w * 0.09, h * 0.13, '#e9e2f4', L);
    oval(c, -w * 0.24, -h * 0.06, w * 0.09, h * 0.13, '#e9e2f4', L);
  } else {
    poly(
      c,
      [
        [-w * 0.24, -h * 0.4],
        [w * 0.24, -h * 0.4],
        [w * 0.2, -h * 0.16],
        [-w * 0.2, -h * 0.16],
      ],
      '#5a3d55',
      L,
    );
    box(c, -w * 0.32, -h * 0.21, w * 0.64, h * 0.05, 4, '#5a3d55', L);
  }
  oval(c, 0, y, face, h * 0.22, '#f0dfe0', L);
  const e = PORTRAIT.eyes;
  eyes(c, w, h, L);
  for (const d of [-1, 1]) {
    oval(c, d * w * 0.17, h * 0.06, w * 0.05, h * 0.025, '#ff9fb6', 0);
    stroke(
      c,
      [
        [d * w * 0.06, -h * (e.y + 0.1)],
        [d * w * 0.24, -h * (e.y + (who === 'lady' ? 0.13 : 0.09))],
      ],
      INK,
      w * 0.025,
      false,
    );
  }
  oval(c, 0, h * 0.045, w * 0.045, h * 0.035, '#e8b4b8', L);
  if (who === 'gent') {
    for (const d of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, h * 0.085);
      c.quadraticCurveTo(d * w * 0.14, h * 0.06, d * w * 0.26, h * 0.02);
      c.quadraticCurveTo(d * w * 0.2, h * 0.15, 0, h * 0.125);
      c.fillStyle = '#5a3d55';
      c.fill();
    }
    poly(
      c,
      [
        [-w * 0.12, h * 0.26],
        [w * 0.12, h * 0.36],
        [w * 0.12, h * 0.26],
        [-w * 0.12, h * 0.36],
      ],
      '#e0607e',
      L,
    );
  } else {
    stroke(
      c,
      [
        [-w * 0.08, h * 0.11],
        [0, h * 0.13],
        [w * 0.09, h * 0.1],
      ],
      '#c8456c',
      w * 0.035,
      false,
    );
    for (let i = -2; i <= 2; i++) ball(c, i * w * 0.075, h * (0.27 - Math.abs(i) * 0.015), w * 0.04, '#fff6e2', L * 0.7);
  }
}

/** How crooked a portrait hangs; its live eyes hang with it. */
export const TILT = { bay: -0.05, back: [0.06, -0.05] } as const;
