/** What the Castle's feast left about (painted at load, `castleBake.ts`): the table, the barrel, the chandelier, the bunting, the carpet and the windows' light on the floor. */

import {
  INK,
  LINE,
  ball,
  box,
  glow,
  oval,
  poly,
  seeded,
  shade,
  stroke,
  type Ctx,
} from '../toyshop/toyDraw';

const GOLD = '#ffc94f';
const WOOD = '#a86a45';

/** The end of the feast: a long board under a cloth, with goblets, a pie and grapes. */
export function table(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const k of [0.1, 0.84]) box(c, x + w * k, y + h * 0.6, 22, h * 0.38, 5, shade(WOOD, 0.86));
  poly(
    c,
    [
      [x + w * 0.02, y + h * 0.42],
      [x + w * 0.98, y + h * 0.42],
      [x + w * 0.96, y + h * 0.74],
      [x + w * 0.8, y + h * 0.68],
      [x + w * 0.65, y + h * 0.78],
      [x + w * 0.5, y + h * 0.7],
      [x + w * 0.35, y + h * 0.78],
      [x + w * 0.2, y + h * 0.68],
      [x + w * 0.04, y + h * 0.74],
    ],
    '#fff3dc',
  );
  stroke(
    c,
    [
      [x + w * 0.05, y + h * 0.6],
      [x + w * 0.95, y + h * 0.6],
    ],
    '#5a78c8',
    7,
    false,
  );
  poly(
    c,
    [
      [x + w * 0.06, y + h * 0.33],
      [x + w * 0.94, y + h * 0.33],
      [x + w * 0.99, y + h * 0.45],
      [x + w * 0.01, y + h * 0.45],
    ],
    '#fffaf0',
  );
  // The pie, with its steam holes.
  oval(c, x + w * 0.5, y + h * 0.34, w * 0.15, h * 0.09, '#d9e0ec');
  oval(c, x + w * 0.5, y + h * 0.26, w * 0.12, h * 0.13, '#e9a857');
  for (const d of [-1, 0, 1])
    stroke(
      c,
      [
        [x + w * (0.5 + d * 0.05), y + h * 0.19],
        [x + w * (0.5 + d * 0.055), y + h * 0.26],
      ],
      '#a86a3a',
      5,
      false,
    );
  // Goblets.
  for (const [k, col] of [
    [0.18, GOLD],
    [0.76, '#d3dded'],
    [0.29, '#d3dded'],
  ] as const) {
    const gx = x + w * k;
    poly(
      c,
      [
        [gx - 17, y + h * 0.08],
        [gx + 17, y + h * 0.08],
        [gx + 9, y + h * 0.23],
        [gx - 9, y + h * 0.23],
      ],
      col,
    );
    stroke(
      c,
      [
        [gx, y + h * 0.24],
        [gx, y + h * 0.32],
      ],
      col,
      6,
    );
    oval(c, gx, y + h * 0.35, 16, 5, col);
  }
  for (const [dx, dy] of [
    [0, 0],
    [14, 1],
    [28, 0],
    [7, -11],
    [21, -11],
    [14, -21],
  ] as const)
    ball(c, x + w * 0.84 + dx, y + h * 0.32 + dy, 9, '#9a6fd0', LINE * 0.7);
}

export function barrel(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x + w * 0.16, y + h * 0.08);
  c.quadraticCurveTo(x - w * 0.02, y + h * 0.5, x + w * 0.16, y + h * 0.94);
  c.quadraticCurveTo(x + w * 0.5, y + h * 1.02, x + w * 0.84, y + h * 0.94);
  c.quadraticCurveTo(x + w * 1.02, y + h * 0.5, x + w * 0.84, y + h * 0.08);
  c.closePath();
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#d18b58');
  g.addColorStop(0.35, '#e2a068');
  g.addColorStop(1, '#8c5640');
  c.fillStyle = g;
  c.fill();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  for (const k of [0.32, 0.5, 0.68])
    stroke(
      c,
      [
        [x + w * k, y + h * 0.12],
        [x + w * (k + (k - 0.5) * 0.2), y + h * 0.5],
        [x + w * k, y + h * 0.95],
      ],
      'rgba(90,50,50,0.5)',
      3,
      false,
    );
  for (const k of [0.24, 0.74])
    stroke(
      c,
      [
        [x + w * 0.09, y + h * k],
        [x + w * 0.5, y + h * (k + 0.05)],
        [x + w * 0.91, y + h * k],
      ],
      '#8b93b4',
      9,
    );
  oval(c, x + w * 0.5, y + h * 0.1, w * 0.35, h * 0.075, '#f0bd86');
}

export function chandelier(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  for (const d of [-0.4, 0, 0.4])
    stroke(
      c,
      [
        [cx, y + 4],
        [cx + d * w, y + h * 0.66],
      ],
      '#6b5f8c',
      5,
    );
  oval(c, cx, y + h * 0.72, w * 0.46, h * 0.14, '#7d6fa0');
  oval(c, cx, y + h * 0.69, w * 0.36, h * 0.08, '#4a3f68');
  for (const d of [-0.42, -0.2, 0.02, 0.24, 0.43]) {
    const cy = y + h * (0.72 + 0.12 * Math.sqrt(Math.max(0, 1 - (d / 0.46) ** 2)));
    glow(c, cx + d * w, cy - 40, 24, '255,196,96', 0.75);
    box(c, cx + d * w - 7, cy - 24, 14, 26, 4, '#fff1d0', LINE * 0.8);
    oval(c, cx + d * w, cy - 33, 6, 11, '#ffd35a', LINE * 0.6);
  }
}

/** One length of the carpet, seen from above: crimson between two gold borders. */
export function carpet(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#cf6d80';
  c.fillRect(x, y, w, h);
  c.fillStyle = '#d97d8e';
  for (let i = 0; i < 10; i += 2) c.fillRect(x, y + (h * i) / 10, w, h / 10);
  for (const [k, t, col] of [
    [0, 0.035, '#5c2f4c'],
    [0.035, 0.07, '#f2c566'],
    [0.105, 0.02, '#8e3a58'],
    [0.965, 0.035, '#5c2f4c'],
    [0.895, 0.07, '#f2c566'],
    [0.875, 0.02, '#8e3a58'],
  ] as const) {
    c.fillStyle = col;
    c.fillRect(x + w * k, y, w * t, h);
  }
  c.fillStyle = 'rgba(255,206,150,0.5)';
  c.beginPath();
  c.moveTo(x + w / 2, y + h * 0.2);
  c.lineTo(x + w * 0.62, y + h * 0.5);
  c.lineTo(x + w / 2, y + h * 0.8);
  c.lineTo(x + w * 0.38, y + h * 0.5);
  c.fill();
}

/** Coloured light on the floor: the window's panes, soft at their edges. */
export function pool(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cols = ['255,150,190', '140,206,250', '255,214,120', '150,232,204', '190,170,250'];
  const r = seeded(9);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3; j++) {
      const [px, py] = [x + w * (0.16 + i * 0.17), y + h * (0.24 + j * 0.26)];
      c.fillStyle = `rgba(${cols[Math.floor(r() * 5)]},0.6)`;
      c.beginPath();
      c.moveTo(px, py - h * 0.15);
      c.lineTo(px + w * 0.085, py);
      c.lineTo(px, py + h * 0.15);
      c.lineTo(px - w * 0.085, py);
      c.fill();
    }
}

export function bunting(c: Ctx, x: number, y: number, w: number, h: number): void {
  const at = (t: number): readonly [number, number] => [
    x + w * t,
    y + 6 + h * 0.42 * 4 * t * (1 - t),
  ];
  for (let i = 0; i < 9; i++) {
    const [a, b] = [at((i + 0.1) / 9), at((i + 0.9) / 9)];
    poly(
      c,
      [a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h * 0.46]],
      ['#ff8fb4', '#7fc8f4', '#ffd06a', '#8fe0c0'][i % 4] ?? '#ff8fb4',
      LINE * 0.8,
    );
  }
  stroke(
    c,
    [...Array(13).keys()].map((i) => at(i / 12)),
    '#fff3dc',
    3,
  );
}
