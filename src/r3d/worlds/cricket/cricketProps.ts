/** Paints the Cricket Pitch's things on the sheet, each into its box: the pavilion's faces, the scoreboard, the bunting and the comforts of the boundary. No words anywhere. */

import { ball, box, INK, oval, poly, rrPath, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

const PINK = '#f27ba6';
const BLUE = '#5b9fd8';
const GOLD = '#ffc93c';
const CREAM = '#fbf3e2';

/** The pavilion's long front: cream boards, a mint door with steps before it, two windows with the honours boards of the light inside. */
export function pavFront(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#f4e7cd';
  c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(120,80,60,0.22)';
  for (let i = 1; i < 8; i++) c.fillRect(x, y + (h * i) / 8, w, 2.4);
  const g = c.createLinearGradient(0, y, 0, y + h * 0.5);
  g.addColorStop(0, 'rgba(70,50,90,0.42)');
  g.addColorStop(1, 'rgba(70,50,90,0)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h * 0.5);
  box(c, x + w * 0.42, y + h * 0.26, w * 0.16, h * 0.76, 5, '#5fae9b');
  box(c, x + w * 0.445, y + h * 0.34, w * 0.11, h * 0.24, 4, '#ffe9a8', 2.6);
  c.fillStyle = GOLD;
  c.beginPath();
  c.arc(x + w * 0.555, y + h * 0.68, 4, 0, Math.PI * 2);
  c.fill();
  for (const t of [0.09, 0.68]) {
    box(c, x + w * t, y + h * 0.28, w * 0.23, h * 0.4, 5, '#fffaf0');
    box(c, x + w * (t + 0.02), y + h * 0.33, w * 0.19, h * 0.3, 3, '#a8d8ee', 2.6);
    poly(c, [[x + w * (t + 0.03), y + h * 0.6], [x + w * (t + 0.09), y + h * 0.35], [x + w * (t + 0.13), y + h * 0.35], [x + w * (t + 0.07), y + h * 0.6]], '#dcf2fb', 0);
    stroke(c, [[x + w * (t + 0.115), y + h * 0.33], [x + w * (t + 0.115), y + h * 0.63]], '#fffaf0', 5, false);
    box(c, x + w * (t - 0.01), y + h * 0.68, w * 0.25, h * 0.09, 4, '#a9704e', 2.6);
    for (let i = 0; i < 5; i++) ball(c, x + w * (t + 0.02 + i * 0.047), y + h * 0.67, 6.5, i % 2 ? PINK : GOLD, 2);
  }
}

export function pavSide(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#ead9bd';
  c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(110,70,70,0.24)';
  for (let i = 1; i < 8; i++) c.fillRect(x, y + (h * i) / 8, w, 2.4);
  box(c, x + w * 0.3, y + h * 0.26, w * 0.4, h * 0.42, 5, '#fffaf0');
  box(c, x + w * 0.35, y + h * 0.31, w * 0.3, h * 0.32, 3, '#8fc4de', 2.6);
}

/** Warm tiles in rows, with a lighter ridge. */
export function pavRoof(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = INK;
  c.fillRect(x, y, w, h);
  const r = seeded(8);
  const rows = 6;
  for (let j = 0; j < rows; j++) {
    const n = 15;
    for (let i = -1; i <= n; i++) {
      const tw = w / n;
      const tx = Math.max(x, x + (i + (j % 2) / 2) * tw);
      const right = Math.min(x + w, x + (i + 1 + (j % 2) / 2) * tw);
      if (right - tx < 2) continue;
      c.fillStyle = shade('#d97b5e', 0.86 + r() * 0.3 + (j === 0 ? 0.12 : 0));
      rrPath(c, tx + 1, y + (h * j) / rows + 1, right - tx - 2, h / rows - 2.5, 5);
      c.fill();
    }
  }
}

/** The porch's striped canopy with a scalloped hem. */
export function canopy(c: Ctx, x: number, y: number, w: number, h: number): void {
  const n = 12;
  const q = w / n;
  for (const pass of [0, 1])
    for (let i = 0; i < n; i++) {
      c.fillStyle = pass ? (i % 2 ? CREAM : PINK) : INK;
      const g = pass ? 0 : 3;
      c.fillRect(x + i * q - (pass ? 0 : 0), y, q + (pass ? 0.5 : 0), h - q * 0.5 + g);
      c.beginPath();
      c.arc(x + (i + 0.5) * q, y + h - q * 0.5 - 1, q * 0.5 + g * 0.6 - (pass ? 1.5 : 0), 0, Math.PI);
      c.fill();
    }
  c.fillStyle = 'rgba(80,40,90,0.16)';
  c.fillRect(x, y + h * 0.55, w, h * 0.1);
}

/** The scoreboard on its legs: rows of little pictures on hooks (a ball, a bat, a duck), never a word or a number, and a flag. */
export function scoreboard(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const t of [0.16, 0.84]) stroke(c, [[x + w * t, y + h * 0.5], [x + w * t, y + h - 6]], '#8a6048', 13);
  stroke(c, [[x + w * 0.5, y + h * 0.3], [x + w * 0.5, y + 6]], '#8a6048', 7);
  poly(c, [[x + w * 0.52, y + 6], [x + w * 0.8, y + h * 0.07], [x + w * 0.52, y + h * 0.14]], GOLD);
  poly(c, [[x, y + h * 0.27], [x + w * 0.5, y + h * 0.16], [x + w, y + h * 0.27]], '#d97b5e');
  box(c, x + w * 0.03, y + h * 0.26, w * 0.94, h * 0.5, 10, '#3e6b5e');
  for (const [j, col] of [PINK, GOLD, BLUE].entries()) {
    const ry = y + h * (0.35 + j * 0.15);
    ball(c, x + w * 0.16, ry, w * 0.055, col, 2.6);
    for (let i = 0; i < 4 - j; i++) box(c, x + w * (0.3 + i * 0.16), ry - h * 0.045, w * 0.12, h * 0.09, 4, CREAM, 2.6);
    for (let i = 0; i < 4 - j; i++) {
      const px = x + w * (0.36 + i * 0.16);
      if ((i + j) % 3 === 0) ball(c, px, ry, 8, '#c8354a', 2);
      else if ((i + j) % 3 === 1) stroke(c, [[px - 6, ry + 7], [px + 6, ry - 7]], '#e0a860', 6, false);
      else oval(c, px, ry + 2, 9, 6, GOLD, 2);
    }
  }
}

/** A string of small flags. */
export function bunting(c: Ctx, x: number, y: number, w: number, h: number): void {
  const dip = (t: number): number => y + h * (0.06 + 0.5 * (4 * t * (1 - t)));
  const n = 9;
  stroke(c, [...Array(19).keys()].map((i) => [x + (w * i) / 18, dip(i / 18)] as const), INK, 4, false);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const q = w * 0.043;
    const top = dip(t);
    poly(c, [[x + w * t - q, dip(t - 0.043)], [x + w * t + q, dip(t + 0.043)], [x + w * t, top + h * 0.42]], [PINK, GOLD, BLUE, '#8fd3a4', CREAM][i % 5] as string, 3);
  }
}

/** A folding chair with a striped seat. */
export function deckchair(c: Ctx, x: number, y: number, w: number, h: number, a: string): void {
  const wood = '#c98d5c';
  stroke(c, [[x + w * 0.2, y + h * 0.95], [x + w * 0.84, y + h * 0.36]], wood, 9);
  poly(c, [[x + w * 0.1, y + h * 0.05], [x + w * 0.5, y + h * 0.02], [x + w * 0.62, y + h * 0.5], [x + w * 0.92, y + h * 0.62], [x + w * 0.6, y + h * 0.72], [x + w * 0.32, y + h * 0.62]], a);
  for (const t of [0.3, 0.68])
    poly(c, [[x + w * (0.1 + 0.4 * t), y + h * (0.05 - 0.03 * t)], [x + w * (0.1 + 0.4 * (t + 0.18)), y + h * (0.05 - 0.03 * t)], [x + w * (0.32 + 0.3 * (t + 0.18)), y + h * (0.62 - 0.12 * t)], [x + w * (0.32 + 0.3 * t), y + h * (0.62 - 0.12 * t)]], CREAM, 0);
  stroke(c, [[x + w * 0.1, y + h * 0.04], [x + w * 0.78, y + h * 0.95]], wood, 9);
  stroke(c, [[x + w * 0.5, y + h * 0.03], [x + w * 0.96, y + h * 0.88]], wood, 8);
  stroke(c, [[x + w * 0.08, y + h * 0.04], [x + w * 0.52, y + h * 0.02]], wood, 9);
}

/** The tea: a cloth to the ground, the steaming urn, two cups and a stand of cakes. */
export function tea(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.13, y + h * 0.17, w * 0.26, h * 0.4, 14, '#cfd6e6');
  oval(c, x + w * 0.26, y + h * 0.16, w * 0.13, h * 0.05, '#aeb8d0');
  ball(c, x + w * 0.26, y + h * 0.09, 8, '#6b4a3c', 2.6);
  stroke(c, [[x + w * 0.39, y + h * 0.45], [x + w * 0.46, y + h * 0.45], [x + w * 0.46, y + h * 0.5]], '#e8b84c', 7);
  for (const [t, q] of [[0.24, 0.1], [0.4, 0.15]] as const) oval(c, x + w * 0.76, y + h * t, w * q, h * 0.03, '#fffaf0', 2.8);
  stroke(c, [[x + w * 0.76, y + h * 0.1], [x + w * 0.76, y + h * 0.52]], '#e8b84c', 5);
  for (const [t, u, col] of [[0.2, 0.7, PINK], [0.2, 0.82, '#a9704e'], [0.35, 0.64, GOLD], [0.35, 0.76, CREAM], [0.35, 0.88, PINK]] as const) {
    ball(c, x + w * u, y + h * t, 11, col, 2.6);
    ball(c, x + w * u, y + h * (t - 0.055), 4, '#c8354a', 0);
  }
  box(c, x + 4, y + h * 0.52, w - 8, h * 0.13, 8, '#fffaf0');
  poly(c, [[x + 10, y + h * 0.63], [x + w - 10, y + h * 0.63], [x + w - 4, y + h - 4], [x + 4, y + h - 4]], '#fdf4e4');
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? 'rgba(242,123,166,0.75)' : 'rgba(91,159,216,0.7)';
    c.fillRect(x + w * (0.08 + i * 0.19), y + h * 0.65, w * 0.07, h * 0.31);
  }
  for (const t of [0.52, 0.6]) box(c, x + w * t, y + h * 0.44, w * 0.06, h * 0.08, 5, '#bfe3f2', 2.6);
}

/** The heavy roller by the boundary: a ribbed iron drum and its handle. */
export function roller(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w * 0.3, y + h * 0.62], [x + w * 0.56, y + h * 0.08]], '#7fb0c9', 9);
  stroke(c, [[x + w * 0.88, y + h * 0.62], [x + w * 0.7, y + h * 0.08]], '#7fb0c9', 9);
  stroke(c, [[x + w * 0.46, y + h * 0.07], [x + w * 0.82, y + h * 0.07]], '#a9704e', 12);
  box(c, x + 4, y + h * 0.44, w * 0.86, h * 0.52, 34, '#8990ab');
  c.fillStyle = 'rgba(255,255,255,0.32)';
  rrPath(c, x + w * 0.16, y + h * 0.5, w * 0.5, h * 0.07, 6);
  c.fill();
  oval(c, x + w * 0.8, y + h * 0.7, w * 0.15, h * 0.25, '#6f7694');
  ball(c, x + w * 0.8, y + h * 0.7, 11, '#a9b0c8', 2.6);
}

/** A picnic basket with a checked cloth. */
export function basket(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.ellipse(x + w / 2, y + h * 0.5, w * 0.3, h * 0.44, 0, Math.PI, 0);
  c.lineWidth = 15;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = 8;
  c.strokeStyle = '#c98d5c';
  c.stroke();
  poly(c, [[x + 6, y + h * 0.46], [x + w - 6, y + h * 0.46], [x + w * 0.9, y + h - 4], [x + w * 0.1, y + h - 4]], '#d9a566');
  c.strokeStyle = 'rgba(120,70,40,0.5)';
  c.lineWidth = 3;
  for (let i = 1; i < 9; i++) {
    c.beginPath();
    c.moveTo(x + w * (0.06 + i * 0.1), y + h * 0.5);
    c.lineTo(x + w * (0.12 + i * 0.085), y + h * 0.94);
    c.stroke();
  }
  poly(c, [[x + w * 0.02, y + h * 0.42], [x + w * 0.98, y + h * 0.42], [x + w * 0.82, y + h * 0.68], [x + w * 0.62, y + h * 0.54], [x + w * 0.42, y + h * 0.72], [x + w * 0.2, y + h * 0.56]], CREAM);
  for (let i = 0; i < 5; i++) box(c, x + w * (0.1 + i * 0.17), y + h * 0.45, w * 0.07, h * 0.08, 2, PINK, 0);
}

/** Three bats leaning together, a ball at their feet. */
export function bats(c: Ctx, x: number, y: number, w: number, h: number): void {
  const bat = (top: number, foot: number, grip: string): void => {
    const at = (t: number): readonly [number, number] => [x + w * (top + (foot - top) * t), y + h * (0.04 + 0.9 * t)];
    stroke(c, [at(0), at(0.34)], grip, 9);
    stroke(c, [at(0.4), at(0.94)], '#f0c886', 25);
    stroke(c, [at(0.44), at(0.7)], '#fbe3b4', 7, false);
  };
  bat(0.66, 0.16, BLUE);
  bat(0.32, 0.84, PINK);
  bat(0.5, 0.5, '#5fae9b');
  ball(c, x + w * 0.36, y + h * 0.92, 13, '#c8354a');
}
