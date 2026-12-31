/** What else stands about the Haunted House, painted in code: the plant nobody watered, the gramophone, the trunk, the books and the cobweb. No faces here either. */

import { INK, LINE, ball, box, oval, poly, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

const TAU = Math.PI * 2;
const GILT = '#f0bc55';
const WOOD = '#9a6070';

/** A plant in a pot: all stalk and curl. */
export function plant(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w * 0.5;
  for (const [a, b, d] of [
    [0.14, 0.3, -1],
    [0.36, 0.06, -1],
    [0.7, 0.12, 1],
    [0.92, 0.36, 1],
    [0.5, 0.22, 1],
  ] as const) {
    const [tx, ty] = [x + w * a, y + h * b];
    stroke(
      c,
      [
        [cx, y + h * 0.74],
        [(cx + tx) / 2 - d * 6, y + h * 0.42],
        [tx, ty],
        [tx + d * 13, ty + 6],
        [tx + d * 12, ty + 20],
      ],
      '#4f9a86',
      8,
    );
    for (const k of [0.3, 0.6]) {
      const [lx, ly] = [cx + (tx - cx) * k, y + h * 0.74 + (ty - y - h * 0.74) * k];
      poly(
        c,
        [
          [lx, ly],
          [lx + d * 26, ly - 12],
          [lx + d * 36, ly + 8],
          [lx + d * 16, ly + 10],
        ],
        '#6fc4a0',
        LINE * 0.8,
      );
    }
  }
  poly(
    c,
    [
      [cx - w * 0.27, y + h * 0.76],
      [cx + w * 0.27, y + h * 0.76],
      [cx + w * 0.19, y + h * 0.985],
      [cx - w * 0.19, y + h * 0.985],
    ],
    '#c8658a',
  );
  box(c, cx - w * 0.31, y + h * 0.7, w * 0.62, h * 0.08, 6, '#e0809e');
}

/** A gramophone on a small table, its horn all petals. */
export function gramophone(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w * 0.5;
  for (const d of [-1, 1])
    stroke(
      c,
      [
        [cx + d * w * 0.26, y + h * 0.66],
        [cx + d * w * 0.34, y + h * 0.97],
      ],
      WOOD,
      11,
    );
  box(c, cx - w * 0.44, y + h * 0.62, w * 0.88, h * 0.06, 6, shade(WOOD, 1.2));
  poly(
    c,
    [
      [cx - w * 0.4, y + h * 0.67],
      [cx + w * 0.4, y + h * 0.67],
      [cx + w * 0.32, y + h * 0.77],
      [cx + w * 0.16, y + h * 0.7],
      [cx, y + h * 0.78],
      [cx - w * 0.16, y + h * 0.7],
      [cx - w * 0.32, y + h * 0.77],
    ],
    '#7fd0c0',
  );
  box(c, cx - w * 0.3, y + h * 0.5, w * 0.6, h * 0.125, 6, '#a86f78');
  oval(c, cx - w * 0.02, y + h * 0.495, w * 0.27, h * 0.026, '#3a2c55');
  oval(c, cx - w * 0.02, y + h * 0.493, w * 0.09, h * 0.01, '#ff9ab0', LINE * 0.5);
  stroke(
    c,
    [
      [cx + w * 0.3, y + h * 0.56],
      [cx + w * 0.42, y + h * 0.56],
      [cx + w * 0.42, y + h * 0.51],
    ],
    GILT,
    7,
  );
  stroke(
    c,
    [
      [cx + w * 0.22, y + h * 0.5],
      [cx + w * 0.24, y + h * 0.38],
      [cx + w * 0.06, y + h * 0.3],
    ],
    GILT,
    13,
  );
  const [hx, hy] = [cx - w * 0.08, y + h * 0.2];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    oval(c, hx + Math.cos(a) * w * 0.25, hy + Math.sin(a) * h * 0.125, w * 0.15, h * 0.078, i % 2 ? '#ffcf6e' : '#f0b24c');
  }
  oval(c, hx, hy, w * 0.25, h * 0.13, '#e09a44', 0);
  oval(c, hx, hy, w * 0.13, h * 0.065, '#5a3350');
}

export function trunk(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.04, y + h * 0.42, w * 0.92, h * 0.55, 9, '#b06a5c');
  c.beginPath();
  c.moveTo(x + w * 0.02, y + h * 0.45);
  c.quadraticCurveTo(x + w * 0.06, y + h * 0.06, x + w * 0.5, y + h * 0.05);
  c.quadraticCurveTo(x + w * 0.94, y + h * 0.06, x + w * 0.98, y + h * 0.45);
  c.closePath();
  c.fillStyle = '#c8806c';
  c.fill();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  for (const k of [0.16, 0.76]) box(c, x + w * k, y + h * 0.12, w * 0.09, h * 0.85, 4, GILT, LINE * 0.8);
  box(c, x + w * 0.43, y + h * 0.36, w * 0.14, h * 0.24, 6, GILT);
  ball(c, x + w * 0.5, y + h * 0.47, 5, INK, 0);
  poly(
    c,
    [
      [x + w * 0.6, y + h * 0.7],
      [x + w * 0.72, y + h * 0.66],
      [x + w * 0.73, y + h * 0.86],
      [x + w * 0.61, y + h * 0.88],
    ],
    '#7fd0c0',
    LINE * 0.7,
  );
}

export function books(c: Ctx, x: number, y: number, w: number, h: number): void {
  let at = y + h * 0.96;
  for (const [k, l, t, col] of [
    [0.04, 0.9, 0.2, '#5a78c8'],
    [0.12, 0.74, 0.17, '#d9607e'],
    [0.02, 0.82, 0.19, '#5fae9c'],
    [0.2, 0.62, 0.15, '#f0bc55'],
  ] as const) {
    at -= h * t;
    box(c, x + w * k, at, w * l, h * t, 5, col);
    c.fillStyle = '#fff4dc';
    c.fillRect(x + w * (k + l) - 14, at + 5, 11, h * t - 10);
    c.fillStyle = 'rgba(255,240,200,0.8)';
    c.fillRect(x + w * k + 14, at + 4, 5, h * t - 8);
  }
}

/** A cobweb slung from the box's upper left corner. */
export function web(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(4);
  const n = 6;
  const arms = Array.from({ length: n }, (_, i) => {
    const a = (i / (n - 1)) * (TAU / 4);
    const l = 0.86 + (i % 2) * 0.12;
    return [Math.cos(a) * w * l, Math.sin(a) * h * l] as const;
  });
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(240,234,255,0.92)';
  c.lineWidth = 3.4;
  for (const [ax, ay] of arms) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + ax, y + ay);
    c.stroke();
  }
  c.lineWidth = 2.6;
  for (let k = 1; k <= 6; k++) {
    const t = k / 6.6;
    c.beginPath();
    arms.forEach(([ax, ay], i) => {
      const [px, py] = [x + ax * t, y + ay * t];
      if (i === 0) c.moveTo(px, py);
      else {
        const [bx, by] = arms[i - 1] ?? [0, 0];
        c.quadraticCurveTo(x + ((ax + bx) / 2) * t * 0.84, y + ((ay + by) / 2) * t * 0.84, px, py);
      }
    });
    c.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const t = 0.3 + r() * 0.6;
    const [ax, ay] = arms[1 + Math.floor(r() * 4)] ?? [w, h];
    c.fillStyle = 'rgba(190,255,240,0.95)';
    c.beginPath();
    c.arc(x + ax * t, y + ay * t, 4.5, 0, TAU);
    c.fill();
  }
}
