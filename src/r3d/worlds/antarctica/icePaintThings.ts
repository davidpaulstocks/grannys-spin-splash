/** The pictures of what is left standing about the camp: the mast, stores, the sledge, signs, the lantern. Drawn in code at load. */

import {
  ball,
  box,
  glow,
  letter,
  oval,
  poly,
  rrPath,
  shade,
  stroke,
  type Ctx,
} from '../toyshop/toyDraw';
import { COLD } from './icePaint';

const WOOD = '#c98d55';

type Draw = (c: Ctx, x: number, y: number, w: number, h: number) => void;

/** The radio mast: a lattice with a dish and a red light. */
export const mast: Draw = (c, x, y, w, h) => {
  const cx = x + w * 0.5;
  const col = '#8b95c0';
  const at = (k: number): number => w * (0.06 + 0.24 * k);
  for (const s of [-1, 1])
    stroke(
      c,
      [
        [cx + s * at(0), y + h * 0.1],
        [cx + s * at(1), y + h],
      ],
      col,
      6,
    );
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i / 6, (i + 1) / 6];
    const [ya, yb] = [y + h * (0.1 + 0.9 * a), y + h * (0.1 + 0.9 * b)];
    stroke(
      c,
      [
        [cx - at(a), ya],
        [cx + at(b), yb],
      ],
      col,
      3.4,
      false,
    );
    stroke(
      c,
      [
        [cx + at(a), ya],
        [cx - at(b), yb],
      ],
      col,
      3.4,
      false,
    );
  }
  oval(c, cx + w * 0.22, y + h * 0.26, w * 0.2, h * 0.12, '#f2f6ff');
  ball(c, cx + w * 0.22, y + h * 0.26, 7, '#5a628a', 2);
  ball(c, cx, y + h * 0.07, 9, '#ff5a4a', 2.6);
};

export const crate: Draw = (c, x, y, w, h) => {
  box(c, x + 2, y + h * 0.12, w - 4, h * 0.86, 6, WOOD);
  for (const v of [0.34, 0.6]) {
    c.fillStyle = 'rgba(96,56,60,0.5)';
    c.fillRect(x + 6, y + h * v, w - 12, 3);
  }
  stroke(
    c,
    [
      [x + 14, y + h * 0.24],
      [x + w - 14, y + h * 0.88],
    ],
    shade(WOOD, 1.2),
    9,
  );
  box(c, x + w * 0.3, y + h * 0.42, w * 0.4, h * 0.26, 4, '#fff4e6', 2.6);
  poly(
    c,
    [
      [x + w * 0.38, y + h * 0.55],
      [x + w * 0.52, y + h * 0.48],
      [x + w * 0.62, y + h * 0.55],
      [x + w * 0.52, y + h * 0.62],
    ],
    '#3f8fd0',
    0,
  );
  cap(c, x, y + h * 0.13, w, h * 0.14);
};

/** Snow lying along the top of a thing. */
function cap(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.moveTo(x, y + h * 0.4);
  c.quadraticCurveTo(x + w * 0.1, y - h * 0.7, x + w * 0.5, y - h * 0.6);
  c.quadraticCurveTo(x + w * 0.9, y - h * 0.7, x + w, y + h * 0.4);
  for (let i = 5; i > 0; i--)
    c.quadraticCurveTo(
      x + ((i - 0.5) * w) / 5,
      y + h * (i % 2 ? 1.5 : 1),
      x + ((i - 1) * w) / 5,
      y + h * 0.4,
    );
  c.fill();
  c.strokeStyle = 'rgba(120,156,214,0.7)';
  c.lineWidth = 2;
  c.stroke();
}

export const barrel: Draw = (c, x, y, w, h) => {
  rrPath(c, x + 4, y + h * 0.1, w - 8, h * 0.88, w * 0.2);
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#5fb6d8');
  g.addColorStop(0.3, '#3f8fc4');
  g.addColorStop(1, '#234f8c');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = COLD;
  c.lineWidth = 3.4;
  c.stroke();
  for (const v of [0.3, 0.72]) box(c, x + 1, y + h * v, w - 2, h * 0.07, 4, '#8fa2cc', 2.4);
  letter(c, '!', x + w * 0.5, y + h * 0.54, h * 0.24, '#ffffff');
  cap(c, x + 6, y + h * 0.12, w - 12, h * 0.12);
};

/** A sledge of supplies under a strapped sheet. */
export const sledge: Draw = (c, x, y, w, h) => {
  for (const dy of [0.95, 0.84])
    stroke(
      c,
      [
        [x + w * 0.96, y + h * dy],
        [x + w * 0.16, y + h * dy],
        [x + w * 0.05, y + h * (dy - 0.12)],
        [x + w * 0.09, y + h * (dy - 0.24)],
      ],
      dy > 0.9 ? WOOD : shade(WOOD, 0.8),
      8,
    );
  for (const u of [0.26, 0.56, 0.86])
    stroke(
      c,
      [
        [x + w * u, y + h * 0.95],
        [x + w * u, y + h * 0.7],
      ],
      WOOD,
      7,
    );
  box(c, x + w * 0.18, y + h * 0.36, w * 0.36, h * 0.34, 8, '#57a878');
  box(c, x + w * 0.5, y + h * 0.18, w * 0.4, h * 0.52, 14, '#f0943a');
  for (const u of [0.6, 0.78])
    stroke(
      c,
      [
        [x + w * u, y + h * 0.18],
        [x + w * u, y + h * 0.7],
      ],
      '#6a4a52',
      5,
      false,
    );
  box(c, x + w * 0.12, y + h * 0.66, w * 0.84, h * 0.09, 4, WOOD);
  cap(c, x + w * 0.5, y + h * 0.2, w * 0.4, h * 0.13);
  cap(c, x + w * 0.18, y + h * 0.38, w * 0.32, h * 0.1);
};

/** A signpost with three arms, a fish, a star and a snowflake on them: no words. */
export const signpost: Draw = (c, x, y, w, h) => {
  box(c, x + w * 0.44, y + h * 0.04, w * 0.13, h, 4, WOOD);
  const arm = (v: number, dir: 1 | -1, col: string): readonly [number, number] => {
    const [l, r, t, b] = [x + w * 0.1, x + w * 0.9, y + h * v, y + h * (v + 0.17)];
    const m = (t + b) / 2;
    poly(
      c,
      dir > 0
        ? [
            [l, t],
            [r - w * 0.1, t],
            [r + w * 0.08, m],
            [r - w * 0.1, b],
            [l, b],
          ]
        : [
            [r, t],
            [l + w * 0.1, t],
            [l - w * 0.08, m],
            [l + w * 0.1, b],
            [r, b],
          ],
      col,
      3,
    );
    return [(l + r) / 2, m];
  };
  const [ax, ay] = arm(0.1, 1, '#ffcf5c');
  oval(c, ax, ay, w * 0.14, h * 0.035, '#3f8fd0', 2);
  poly(
    c,
    [
      [ax - w * 0.12, ay],
      [ax - w * 0.24, ay - h * 0.035],
      [ax - w * 0.24, ay + h * 0.035],
    ],
    '#3f8fd0',
    2,
  );
  const [bx, by] = arm(0.32, -1, '#f2efe6');
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    stroke(
      c,
      [
        [bx - Math.cos(a) * h * 0.06, by - Math.sin(a) * h * 0.06],
        [bx + Math.cos(a) * h * 0.06, by + Math.sin(a) * h * 0.06],
      ],
      '#3f8fd0',
      4,
      false,
    );
  }
  cap(c, x + w * 0.36, y + h * 0.05, w * 0.28, h * 0.06);
  cap(c, x + w * 0.14, y + h * 0.325, w * 0.74, h * 0.045);
};

/** A storm lantern on a crooked stick. */
export const lamp: Draw = (c, x, y, w, h) => {
  stroke(
    c,
    [
      [x + w * 0.24, y + h],
      [x + w * 0.24, y + h * 0.1],
      [x + w * 0.4, y + h * 0.05],
      [x + w * 0.66, y + h * 0.1],
      [x + w * 0.66, y + h * 0.2],
    ],
    WOOD,
    8,
  );
  box(c, x + w * 0.38, y + h * 0.36, w * 0.56, h * 0.24, 8, '#ffcf63');
  glow(c, x + w * 0.66, y + h * 0.48, w * 0.3, '255,250,214', 1);
  box(c, x + w * 0.34, y + h * 0.3, w * 0.64, h * 0.07, 5, '#c33b3f');
  box(c, x + w * 0.34, y + h * 0.58, w * 0.64, h * 0.05, 5, '#c33b3f');
  stroke(
    c,
    [
      [x + w * 0.5, y + h * 0.3],
      [x + w * 0.66, y + h * 0.2],
      [x + w * 0.82, y + h * 0.3],
    ],
    '#5a628a',
    3.4,
    false,
  );
  cap(c, x + w * 0.36, y + h * 0.3, w * 0.6, h * 0.05);
};

/** Stones piled to mark the way. */
export const cairn: Draw = (c, x, y, w, h) => {
  for (const [u, v, rx, ry, col] of [
    [0.5, 0.86, 0.46, 0.13, '#7a83a8'],
    [0.46, 0.64, 0.34, 0.12, '#959fc4'],
    [0.52, 0.45, 0.25, 0.1, '#7a83a8'],
    [0.48, 0.28, 0.16, 0.09, '#a9b3d4'],
  ] as const)
    oval(c, x + w * u, y + h * v, w * rx, h * ry, col, 3);
  cap(c, x + w * 0.34, y + h * 0.21, w * 0.3, h * 0.1);
};

/** A fishing rod left leaning over the hole. */
export const rod: Draw = (c, x, y, w, h) => {
  stroke(
    c,
    [
      [x + w * 0.92, y + h * 0.96],
      [x + w * 0.5, y + h * 0.34],
      [x + w * 0.16, y + h * 0.08],
    ],
    WOOD,
    5,
  );
  c.strokeStyle = 'rgba(39,48,94,0.8)';
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(x + w * 0.16, y + h * 0.08);
  c.lineTo(x + w * 0.14, y + h * 0.9);
  c.stroke();
  ball(c, x + w * 0.14, y + h * 0.9, 6, '#ff5a4a', 2);
};
