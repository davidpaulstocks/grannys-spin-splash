/** What people have put up in the Mountains, painted in code: a rail, a signpost, a trough, a wood pile, the cable car's pylon and cabin, bunting, and the small things that drift. */

import { box, INK, oval, poly, stroke, type Ctx } from '../toyshop/toyDraw';

const TAU = Math.PI * 2;

/** A length of rail fence, its posts leaning. */
export function rail(c: Ctx, x: number, y: number, w: number, h: number): void {
  const b = y + h - 2;
  for (const [k, lean] of [
    [0.36, 4],
    [0.7, -3],
  ] as const)
    box(c, x + 2, b - h * k + lean, w - 4, h * 0.13, 5, '#c98f5e', 3.4);
  for (const [k, lean] of [
    [0.1, -4],
    [0.5, 3],
    [0.88, 5],
  ] as const) {
    c.save();
    c.translate(x + w * k, b);
    c.rotate(lean * 0.012);
    box(c, -h * 0.085, -h * 0.94, h * 0.17, h * 0.94, 6, '#b5774c', 3.6);
    oval(c, 0, -h * 0.94, h * 0.1, h * 0.05, '#f7fbff', 2.4);
    c.restore();
  }
}

/** A signpost with two blank yellow arrows (nothing to read). */
export function sign(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w * 0.48;
  box(c, cx - w * 0.07, y + h * 0.04, w * 0.14, h * 0.94, 5, '#b5774c', 3.6);
  const arrow = (d: 1 | -1, cy: number, col: string): void => {
    const [a, e, k] = [cx - d * w * 0.3, cx + d * w * 0.26, h * 0.055];
    poly(
      c,
      [
        [a, cy - k],
        [e, cy - k],
        [e + d * w * 0.2, cy],
        [e, cy + k],
        [a, cy + k],
      ],
      col,
      3.6,
    );
    // A small white peak on each.
    poly(
      c,
      [
        [cx - w * 0.13, cy + k * 0.6],
        [cx, cy - k * 0.7],
        [cx + w * 0.13, cy + k * 0.6],
      ],
      '#ffffff',
      2,
    );
  };
  arrow(1, y + h * 0.17, '#ffcf4a');
  arrow(-1, y + h * 0.34, '#ff8f5a');
  oval(c, cx, y + h * 0.035, w * 0.1, h * 0.025, '#f7fbff', 2.4);
}

/** A hollowed log full of spring water, its spout running. */
export function trough(c: Ctx, x: number, y: number, w: number, h: number): void {
  const b = y + h - 2;
  box(c, x + w * 0.1, y + 3, w * 0.09, h - 6, 5, '#b5774c', 3.4);
  box(c, x + w * 0.1, y + h * 0.2, w * 0.27, h * 0.1, 4, '#c98f5e', 3);
  stroke(
    c,
    [
      [x + w * 0.35, y + h * 0.28],
      [x + w * 0.375, y + h * 0.44],
      [x + w * 0.38, y + h * 0.6],
    ],
    '#8fd8ff',
    8,
  );
  stroke(
    c,
    [
      [x + w * 0.345, y + h * 0.3],
      [x + w * 0.37, y + h * 0.58],
    ],
    '#ffffff',
    2.6,
    false,
  );
  box(c, x + 4, b - h * 0.42, w - 8, h * 0.42, 16, '#a8643e', 4);
  oval(c, x + w / 2, b - h * 0.42, w * 0.46, h * 0.11, '#5fb6ee', 3.6);
  oval(c, x + w * 0.4, b - h * 0.43, w * 0.1, h * 0.028, '#dff4ff', 0);
  for (const k of [0.2, 0.8]) box(c, x + w * k - 9, b - h * 0.14, 18, h * 0.14, 3, '#8a4f36', 3);
}

/** A stack of cut logs, their rings to the eye. */
export function logs(c: Ctx, x: number, y: number, w: number, h: number): void {
  const rad = w / 8.6;
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4 - j; i++) {
      const [cx, cy] = [
        x + w / 2 + (i - (3 - j) / 2) * rad * 2.05,
        y + h - rad - 2 - j * rad * 1.76,
      ];
      oval(c, cx, cy, rad, rad, '#a8643e', 3.4);
      oval(c, cx, cy, rad * 0.8, rad * 0.8, '#f2c98c', 2);
      c.strokeStyle = 'rgba(150,90,50,0.6)';
      c.lineWidth = 2;
      for (const k of [0.54, 0.28]) {
        c.beginPath();
        c.arc(cx + 1, cy, rad * k, 0, TAU);
        c.stroke();
      }
    }
  oval(c, x + w / 2, y + h - rad * 5.4 - 1, rad * 0.8, rad * 0.24, '#f7fbff', 2.4);
}

/** A steel lattice pylon with its wheels at the top. */
export function pylon(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const at = (k: number, d: number): [number, number] => [
    cx + d * w * (0.12 + 0.3 * k),
    y + h * (0.1 + 0.9 * k),
  ];
  const bars = (col: string, thick: number): void => {
    for (let i = 0; i < 6; i++) {
      const [k, q] = [i / 6, (i + 1) / 6];
      stroke(c, [at(k, -1), at(q, 1)], col, thick * 0.6, false);
      stroke(c, [at(k, 1), at(q, -1)], col, thick * 0.6, false);
      stroke(c, [at(q, -1), at(q, 1)], col, thick * 0.6, false);
    }
    for (const d of [-1, 1]) stroke(c, [at(0, d), at(1, d)], col, thick, false);
  };
  bars(INK, 13);
  bars('#d2605a', 6.5);
  box(c, x + 4, y + h * 0.055, w - 8, h * 0.05, 6, '#f2c04a', 3.6);
  for (const d of [-0.36, 0.36])
    oval(c, cx + d * w, y + h * 0.045, w * 0.09, w * 0.09, '#8f9ab8', 3.2);
}

/** A round red cabin on its hanger. Drawn to its box's sides at the top, where the rope runs. */
export function gondola(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  stroke(
    c,
    [
      [cx, y + 2],
      [cx, y + h * 0.32],
    ],
    INK,
    12,
    false,
  );
  stroke(
    c,
    [
      [cx, y + 4],
      [cx, y + h * 0.32],
    ],
    '#aab4cc',
    5.5,
    false,
  );
  oval(c, cx, y + h * 0.05, w * 0.12, h * 0.045, '#8f9ab8', 3);
  box(c, x + w * 0.06, y + h * 0.28, w * 0.88, h * 0.68, 22, '#e8534f', 4.4);
  box(c, x + w * 0.13, y + h * 0.4, w * 0.34, h * 0.26, 8, '#bfe8ff', 3.4);
  box(c, x + w * 0.53, y + h * 0.4, w * 0.34, h * 0.26, 8, '#bfe8ff', 3.4);
  poly(
    c,
    [
      [x + w * 0.17, y + h * 0.6],
      [x + w * 0.3, y + h * 0.43],
      [x + w * 0.36, y + h * 0.43],
      [x + w * 0.23, y + h * 0.6],
    ],
    '#ffffff',
    0,
  );
  box(c, x + w * 0.09, y + h * 0.74, w * 0.82, h * 0.08, 4, '#fff3da', 2.6);
  oval(c, cx, y + h * 0.29, w * 0.36, h * 0.035, '#f9fcff', 3);
}

/** One flag of the bunting: a pennant. */
export function flag(c: Ctx, x: number, y: number, w: number, h: number, col: string): void {
  poly(
    c,
    [
      [x + 1, y + 1],
      [x + w - 1, y + 1],
      [x + w / 2, y + h - 2],
    ],
    col,
    4,
  );
  oval(c, x + w / 2, y + h * 0.32, w * 0.13, w * 0.13, '#fff6e0', 0);
}

/** A cream cloud with a cool underside; no line, it is far off. */
export function cloud(c: Ctx, x: number, y: number, w: number, h: number): void {
  const parts = [
    [0.18, 0.7, 0.15, 0.24],
    [0.36, 0.5, 0.18, 0.4],
    [0.58, 0.42, 0.2, 0.4],
    [0.78, 0.62, 0.16, 0.3],
    [0.5, 0.74, 0.42, 0.22],
  ] as const;
  for (const [dy, k, col] of [
    [6, 1, '#b9cdf0'],
    [0, 0.96, '#ffffff'],
  ] as const)
    for (const [px, py, rx, ry] of parts) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x + w * px, y + h * py + dy, w * rx * k, h * ry * k, 0, 0, TAU);
      c.fill();
    }
  c.fillStyle = 'rgba(255,240,206,0.8)';
  c.beginPath();
  c.ellipse(x + w * 0.5, y + h * 0.26, w * 0.13, h * 0.12, -0.2, 0, TAU);
  c.fill();
}

/** A soft round of dark or white, fading out to its box's sides. */
export function soft(c: Ctx, x: number, y: number, w: number, h: number, rgb: string): void {
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.scale(w / 2, h / 2);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, `rgba(${rgb},1)`);
  g.addColorStop(0.55, `rgba(${rgb},0.8)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

/** A four-pointed spark of light. */
export function glint(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy] = [x + w / 2, y + h / 2];
  c.fillStyle = '#ffffff';
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 0.14 : 0.5;
    const a = (i * TAU) / 8;
    c.lineTo(cx + Math.cos(a) * w * r, cy + Math.sin(a) * h * r);
  }
  c.closePath();
  c.fill();
}

/** A small orange butterfly, wings open. */
export function butterfly(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const d of [-1, 1]) {
    oval(c, x + w / 2 + d * w * 0.24, y + h * 0.36, w * 0.2, h * 0.28, '#ffb03c', 2.2);
    oval(c, x + w / 2 + d * w * 0.18, y + h * 0.7, w * 0.14, h * 0.2, '#ff8a4c', 2);
  }
  stroke(
    c,
    [
      [x + w / 2, y + h * 0.14],
      [x + w / 2, y + h * 0.86],
    ],
    INK,
    3.4,
    false,
  );
}
