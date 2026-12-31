/** The night in the Haunted House's great window, painted in code: the moon and its hill, the bars, a cloud, and the light it all throws on the floor. */

import { INK, glow, stroke, type Ctx } from '../toyshop/toyDraw';
import { arched } from './hauntedWalls';

const TAU = Math.PI * 2;

/** The night: a great soft moon in teal, stars, a crooked hill with a crooked tree. Painted inside the window's shape. */
export function night(c: Ctx, w: number, h: number): void {
  c.save();
  arched(c, w / 2, h - 1, w / 2 - 1, h - 2);
  c.clip();
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#24407c');
  g.addColorStop(0.55, '#3f8fae');
  g.addColorStop(1, '#8fdcd8');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (const [a, b, q] of [
    [0.2, 0.2, 3],
    [0.5, 0.09, 3.4],
    [0.76, 0.17, 2.6],
    [0.14, 0.44, 2.6],
    [0.87, 0.36, 3],
    [0.36, 0.27, 2],
    [0.62, 0.25, 2.2],
  ] as const) {
    c.fillStyle = '#fff8dc';
    c.beginPath();
    c.arc(w * a, h * b, q, 0, TAU);
    c.fill();
  }
  glow(c, w * 0.52, h * 0.5, w * 0.62, '226,255,240', 0.75);
  c.beginPath();
  c.arc(w * 0.52, h * 0.5, w * 0.29, 0, TAU);
  c.fillStyle = '#fff9dc';
  c.fill();
  c.fillStyle = 'rgba(190,214,190,0.55)';
  for (const [a, b, q] of [
    [0.44, 0.46, 9],
    [0.6, 0.53, 13],
    [0.5, 0.58, 6],
    [0.58, 0.43, 5],
  ] as const) {
    c.beginPath();
    c.arc(w * a, h * b, q, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#2f5a78';
  c.beginPath();
  c.moveTo(0, h);
  c.lineTo(0, h * 0.86);
  c.quadraticCurveTo(w * 0.34, h * 0.72, w * 0.6, h * 0.87);
  c.quadraticCurveTo(w * 0.8, h * 0.94, w, h * 0.84);
  c.lineTo(w, h);
  c.fill();
  for (const [pts, t] of [
    [
      [
        [0.26, 0.84],
        [0.24, 0.7],
        [0.32, 0.6],
        [0.26, 0.52],
      ],
      9,
    ],
    [
      [
        [0.25, 0.7],
        [0.12, 0.62],
        [0.13, 0.56],
      ],
      5,
    ],
    [
      [
        [0.3, 0.62],
        [0.42, 0.58],
        [0.44, 0.52],
      ],
      5,
    ],
  ] as const)
    stroke(
      c,
      pts.map(([a, b]) => [a * w, b * h] as const),
      '#2f5a78',
      t,
      false,
    );
  c.restore();
}

/** The window's lead and bars; the glass between is open. */
export function frame(c: Ctx, w: number, h: number): void {
  const bars = (t: number, col: string): void => {
    c.lineWidth = t;
    c.strokeStyle = col;
    c.beginPath();
    c.moveTo(w / 2, h);
    c.lineTo(w / 2, 4);
    for (const k of [0.34, 0.58, 0.8]) {
      c.moveTo(5, h * k);
      c.lineTo(w - 5, h * (k + 0.012));
    }
    c.stroke();
    arched(c, w / 2, h - 4, w / 2 - 5, h - 9);
    c.stroke();
  };
  bars(12, INK);
  bars(6, '#a996cc');
}

export function cloud(c: Ctx, w: number, h: number): void {
  c.fillStyle = 'rgba(150,176,214,0.94)';
  for (const [a, b, q] of [
    [0.2, 0.62, 0.26],
    [0.42, 0.42, 0.34],
    [0.66, 0.48, 0.3],
    [0.84, 0.66, 0.2],
  ] as const) {
    c.beginPath();
    c.arc(w * a, h * b, h * q * 0.98, 0, TAU);
    c.fill();
  }
  c.fillStyle = 'rgba(226,244,255,0.7)';
  for (const [a, b, q] of [
    [0.38, 0.32, 0.18],
    [0.62, 0.38, 0.15],
    [0.18, 0.54, 0.12],
  ] as const) {
    c.beginPath();
    c.arc(w * a, h * b, h * q, 0, TAU);
    c.fill();
  }
}

/** The window's light lying on the floor, its bars across it. */
export function pool(c: Ctx, w: number, h: number): void {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(120,200,220,0.75)');
  g.addColorStop(1, 'rgba(120,200,220,0)');
  c.fillStyle = g;
  for (const [a, b] of [
    [0.06, 0.47],
    [0.53, 0.94],
  ] as const)
    for (let i = 0; i < 4; i++)
      poly2(c, [
        [w * a, h * (0.02 + i * 0.245)],
        [w * b, h * (0.02 + i * 0.245)],
        [w * b, h * (0.225 + i * 0.245)],
        [w * a, h * (0.225 + i * 0.245)],
      ]);
}
function poly2(c: Ctx, pts: readonly (readonly [number, number])[]): void {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.fill();
}
