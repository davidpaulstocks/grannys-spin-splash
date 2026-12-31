/** The Castle's stonework, painted in code: walls of mauve blocks, the tall coloured windows, the banner and the torch, the gateway, the far wall and a column. */

import {
  INK,
  LINE,
  box,
  glow,
  oval,
  poly,
  rrPath,
  seeded,
  shade,
  stroke,
  type Ctx,
} from '../toyshop/toyDraw';

const STONE = '#a596b6';
const TRIM = '#d8cbdc';
/** The window's glass. */
const GLASS = ['#ff8fb4', '#7fc8f4', '#ffd06a', '#8fe0c0', '#b8a4f6'] as const;
const LEAD = '#4a3f68';

/** A wall of blocks in courses, each a little lighter or darker than the next; `seed` moves the joints. */
export function blocks(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  course = 44,
): void {
  const r = seeded(seed);
  c.fillStyle = '#7f7096';
  c.fillRect(x, y, w, h);
  const n = Math.round(h / course);
  const ch = h / n;
  for (let i = 0; i < n; i++) {
    let at = x - r() * 50 - (i % 2) * 30;
    while (at < x + w) {
      const bw = 58 + r() * 44;
      c.fillStyle = shade(STONE, 0.93 + r() * 0.17);
      rrPath(c, at + 1.6, y + i * ch + 1.6, bw - 3.2, ch - 3.2, 5);
      c.fill();
      c.fillStyle = 'rgba(255,240,255,0.2)';
      c.fillRect(at + 6, y + i * ch + 3, bw - 14, 3);
      if (r() > 0.8)
        stroke(
          c,
          [
            [at + bw * 0.4, y + i * ch + 8],
            [at + bw * 0.5, y + i * ch + ch * 0.4],
            [at + bw * 0.44, y + i * ch + ch * 0.64],
          ],
          'rgba(74,60,104,0.45)',
          2,
          false,
        );
      at += bw;
    }
  }
}

/** The plinth along a wall's foot, and the moulding along its head. */
export function skirting(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = 'rgba(52,40,84,0.24)';
  c.fillRect(x, y + h * 0.72, w, h * 0.28);
  for (const [at, t] of [
    [0, 13],
    [h - 34, 34],
    [h * 0.72, 9],
  ] as const) {
    c.fillStyle = shade(TRIM, at === 0 ? 0.86 : 0.94);
    c.fillRect(x, y + at, w, t);
    c.fillStyle = 'rgba(255,250,255,0.45)';
    c.fillRect(x, y + at + 2, w, 2.5);
    c.fillStyle = LEAD;
    c.fillRect(x, y + at + t, w, 3);
    if (at > 0) c.fillRect(x, y + at - 3, w, 3);
  }
}

/** Traces a pointed arch standing on `foot`. */
function pointed(c: Ctx, cx: number, foot: number, half: number, tall: number): void {
  const spring = foot - tall + half * 1.35;
  c.beginPath();
  c.moveTo(cx - half, foot);
  c.lineTo(cx - half, spring);
  c.quadraticCurveTo(cx - half, foot - tall + half * 0.36, cx, foot - tall);
  c.quadraticCurveTo(cx + half, foot - tall + half * 0.36, cx + half, spring);
  c.lineTo(cx + half, foot);
  c.closePath();
}

/** The dressed stone round an opening. */
export function frame(
  c: Ctx,
  cx: number,
  foot: number,
  half: number,
  tall: number,
  t: number,
): void {
  pointed(c, cx, foot + t * 0.4, half + t, tall + t * 1.2);
  c.fillStyle = TRIM;
  c.fill();
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
}

/** Coloured glass in lead, bright with the day behind it. */
export function glass(
  c: Ctx,
  cx: number,
  foot: number,
  half: number,
  tall: number,
  seed: number,
): void {
  const r = seeded(seed);
  c.save();
  pointed(c, cx, foot, half, tall);
  c.clip();
  c.fillStyle = '#fff6da';
  c.fillRect(cx - half, foot - tall, half * 2, tall);
  const step = half * 0.62;
  for (let row = 0; row * step < tall + step; row++)
    for (let col = -3; col <= 3; col++) {
      const [px, py] = [cx + (col + (row % 2) * 0.5) * step * 1.1, foot - row * step * 0.62];
      c.beginPath();
      c.moveTo(px, py - step * 0.62);
      c.lineTo(px + step * 0.55, py);
      c.lineTo(px, py + step * 0.62);
      c.lineTo(px - step * 0.55, py);
      c.closePath();
      c.fillStyle = GLASS[Math.floor(r() * GLASS.length)] ?? GLASS[0];
      c.globalAlpha = 0.9;
      c.fill();
      c.globalAlpha = 1;
      c.lineWidth = 3;
      c.strokeStyle = LEAD;
      c.stroke();
    }
  // The day comes through hottest at the top.
  const g = c.createLinearGradient(0, foot - tall, 0, foot);
  g.addColorStop(0, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.12)');
  g.addColorStop(1, 'rgba(120,150,230,0.12)');
  c.fillStyle = g;
  c.fillRect(cx - half, foot - tall, half * 2, tall);
  c.restore();
  c.lineWidth = 5;
  c.strokeStyle = LEAD;
  c.beginPath();
  c.moveTo(cx, foot);
  c.lineTo(cx, foot - tall * 0.72);
  c.stroke();
  pointed(c, cx, foot, half, tall);
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
}

export function bayWindow(c: Ctx, x: number, y: number, w: number, h: number): void {
  blocks(c, x, y, w, h, 7);
  skirting(c, x, y, w, h);
  const foot = y + h * 0.68;
  frame(c, x + w / 2, foot, w * 0.23, h * 0.55, 17);
  glass(c, x + w / 2, foot, w * 0.23, h * 0.55, 12);
  box(c, x + w * 0.18, foot + 1, w * 0.64, 17, 4, TRIM);
}

/** A hanging in the castle's colours; `half` its half width. */
export function pennant(
  c: Ctx,
  cx: number,
  top: number,
  half: number,
  tall: number,
  col: string,
  trim: string,
): void {
  stroke(
    c,
    [
      [cx - half - 14, top],
      [cx + half + 14, top],
    ],
    '#c98a3e',
    9,
  );
  const pts = [
    [cx - half, top + 4],
    [cx + half, top + 4],
    [cx + half, top + tall * 0.8],
    [cx, top + tall],
    [cx - half, top + tall * 0.8],
  ] as const;
  poly(c, pts, col);
  c.save();
  c.beginPath();
  pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  c.closePath();
  c.clip();
  for (const k of [-0.55, 0.3]) {
    c.fillStyle = 'rgba(40,20,70,0.16)';
    c.fillRect(cx + half * k, top, half * 0.3, tall);
  }
  stroke(
    c,
    [
      [cx - half + 9, top + 6],
      [cx - half + 9, top + tall * 0.78],
      [cx, top + tall - 11],
      [cx + half - 9, top + tall * 0.78],
      [cx + half - 9, top + 6],
    ],
    trim,
    6,
    false,
  );
  c.restore();
  // The device: a lute under a crown.
  const m = top + tall * 0.42;
  oval(c, cx, m + half * 0.24, half * 0.36, half * 0.42, trim, LINE * 0.8);
  stroke(
    c,
    [
      [cx, m],
      [cx, m - half * 0.56],
    ],
    trim,
    7,
  );
  oval(c, cx, m + half * 0.2, half * 0.1, half * 0.1, col, LINE * 0.6);
  poly(
    c,
    [
      [cx - half * 0.42, m - half * 0.62],
      [cx - half * 0.48, m - half * 1.06],
      [cx - half * 0.2, m - half * 0.84],
      [cx, m - half * 1.16],
      [cx + half * 0.2, m - half * 0.84],
      [cx + half * 0.48, m - half * 1.06],
      [cx + half * 0.42, m - half * 0.62],
    ],
    trim,
    LINE * 0.8,
  );
}

export function bayBanner(c: Ctx, x: number, y: number, w: number, h: number): void {
  blocks(c, x, y, w, h, 19);
  glow(c, x + w * 0.5, y + h * 0.4, w * 0.62, '255,186,104', 0.42);
  skirting(c, x, y, w, h);
  pennant(c, x + w / 2, y + h * 0.1, w * 0.23, h * 0.58, '#4f6fc4', '#ffd27a');
}

/** The gateway: a dark passage with the night's stars at its end. The gate itself moves, so it is not painted here. */
export function bayGate(c: Ctx, x: number, y: number, w: number, h: number): void {
  blocks(c, x, y, w, h, 31);
  skirting(c, x, y, w, h);
  const foot = y + h - 2;
  const [half, tall] = [w * 0.33, h * 0.74];
  frame(c, x + w / 2, foot, half, tall, 22);
  c.save();
  pointed(c, x + w / 2, foot, half, tall);
  c.clip();
  const g = c.createLinearGradient(0, foot - tall, 0, foot);
  g.addColorStop(0, '#2a2148');
  g.addColorStop(0.7, '#4a3a6e');
  g.addColorStop(1, '#7a6590');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  // The passage beyond: its far arch, with green hills and a blue afternoon in it.
  pointed(c, x + w / 2, foot - 34, half * 0.52, tall * 0.6);
  c.fillStyle = '#9fdcf6';
  c.fill();
  c.clip();
  oval(c, x + w * 0.42, foot - 24, half * 0.5, 50, '#7cc77c', 0);
  oval(c, x + w * 0.62, foot - 24, half * 0.5, 40, '#5fae78', 0);
  c.restore();
  pointed(c, x + w / 2, foot, half, tall);
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
}
