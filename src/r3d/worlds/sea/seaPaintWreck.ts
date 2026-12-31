/** The wreck and what fell from her, and the reef's stone, painted at load onto the stage's sheet. */

import { ball, box, INK, oval, paint, poly, rrPath, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

/** Planks running along a sheet, their butts staggered, with a few weeds and barnacles. */
function planks(c: Ctx, x: number, y: number, w: number, h: number, col: string, rows: number, seed: number, moss: number): void {
  const r = seeded(seed);
  const ph = h / rows;
  for (let j = 0; j < rows; j++) {
    c.fillStyle = shade(col, 0.86 + r() * 0.3);
    c.fillRect(x, y + j * ph, w, ph + 1);
    c.fillStyle = 'rgba(255,240,206,0.28)';
    c.fillRect(x, y + j * ph + 2.4, w, 2.6);
    c.fillStyle = INK;
    c.globalAlpha = 0.78;
    c.fillRect(x, y + (j + 1) * ph - 2.4, w, 2.8);
    for (let k = 0; k < 4; k++) {
      const bx = x + ((k + (j % 2 ? 0.5 : 0.1) + r() * 0.2) / 4) * w;
      c.fillRect(bx, y + j * ph, 2.6, ph);
      c.beginPath();
      c.arc(bx - 6, y + (j + 0.5) * ph, 2, 0, 7);
      c.arc(bx + 9, y + (j + 0.5) * ph, 2, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  for (let i = 0; i < moss; i++) {
    const [mx, my, k] = [x + r() * w, y + h * (0.45 + r() * 0.5), 5 + r() * 9];
    c.fillStyle = i % 3 ? 'rgba(74,170,120,0.62)' : 'rgba(255,214,190,0.85)';
    c.beginPath();
    c.ellipse(mx, my, k * (i % 3 ? 1.5 : 0.5), k * 0.5, 0, 0, 7);
    c.fill();
  }
}
export const hull = (c: Ctx, x: number, y: number, w: number, h: number): void => {
  planks(c, x, y, w, h, '#b9743f', 6, 3, 40);
  // A painted band with ports under the rail, their lids gone.
  c.fillStyle = '#d9a441';
  c.fillRect(x, y + h * 0.17, w, h * 0.05);
  c.fillRect(x, y + h * 0.44, w, h * 0.04);
  for (let i = 0; i < 6; i++) box(c, x + w * (0.07 + i * 0.158), y + h * 0.25, w * 0.056, h * 0.16, 3, '#1c2444', 3);
};
export const hullIn = (c: Ctx, x: number, y: number, w: number, h: number): void => planks(c, x, y, w, h, '#7c4c30', 4, 5, 8);
export const deck = (c: Ctx, x: number, y: number, w: number, h: number): void => planks(c, x, y, w, h, '#cf9558', 6, 9, 18);
export function rail(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (let i = 0; i < 30; i++) if (i % 11 !== 6) box(c, x + (w * (i + 0.2)) / 30, y + h * 0.3, w * 0.014, h * 0.66, 2, '#e0ad63', 2);
  box(c, x - 6, y + 2, w + 12, h * 0.34, 3, '#c98544', 2.6);
}
export function mast(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#d99e5e');
  g.addColorStop(0.5, '#b9743f');
  g.addColorStop(1, '#7c4c30');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.fillStyle = INK;
  c.fillRect(x, y, 2.4, h);
  c.fillRect(x + w - 2.4, y, 2.4, h);
  for (let i = 0; i < 6; i++) box(c, x + 1, y + h * (0.08 + i * 0.16), w - 2, h * 0.022, 1, '#5b4a3a', 1.6);
}

/** What is left of the mainsail: patched, holed, its foot in rags. */
export function sail(c: Ctx, x: number, y: number, w: number, h: number): void {
  const foot = [0.72, 0.96, 0.66, 0.88, 0.6, 1, 0.74, 0.92, 0.58, 0.84, 0.7];
  c.beginPath();
  c.moveTo(x + w, y);
  c.lineTo(x, y);
  foot.forEach((k, i) => c.lineTo(x + (w * i) / (foot.length - 1), y + h * k));
  c.closePath();
  paint(c, x, y, w, h, '#f1e3c2', 4);
  c.save();
  c.clip();
  for (let i = 1; i < 6; i++) stroke(c, [[x + (w * i) / 6, y], [x + (w * i) / 6 + 6, y + h]], 'rgba(120,96,70,0.4)', 2.4, false);
  c.fillStyle = 'rgba(90,170,140,0.3)';
  c.fillRect(x, y + h * 0.55, w, h * 0.5);
  c.restore();
  // A great fish-skeleton badge, half gone.
  const [cx, cy] = [x + w * 0.5, y + h * 0.33];
  stroke(c, [[cx - w * 0.28, cy], [cx + w * 0.22, cy]], '#d3503f', 7, false);
  for (let i = 0; i < 4; i++) stroke(c, [[cx - w * (0.16 - i * 0.1), cy - h * 0.09], [cx - w * (0.12 - i * 0.1), cy + h * 0.09]], '#d3503f', 5, false);
  stroke(c, [[cx - w * 0.36, cy - h * 0.09], [cx - w * 0.26, cy], [cx - w * 0.36, cy + h * 0.09]], '#d3503f', 6, false);
  oval(c, cx + w * 0.29, cy, w * 0.085, h * 0.085, '#d3503f', 0);
  c.save();
  c.globalCompositeOperation = 'destination-out';
  for (const [u, v, r] of [[0.2, 0.52, 0.05], [0.77, 0.5, 0.07], [0.52, 0.6, 0.035]] as const) {
    c.beginPath();
    c.ellipse(x + w * u, y + h * v, w * r, h * r * 1.3, 0.3, 0, 7);
    c.fill();
  }
  c.restore();
}

/** The front of the after castle: a door ajar and two windows still lit. */
export function stern(c: Ctx, x: number, y: number, w: number, h: number): void {
  planks(c, x, y, w, h, '#a8653a', 7, 13, 6);
  c.fillStyle = '#d9a441';
  c.fillRect(x, y + h * 0.04, w, h * 0.08);
  for (const u of [0.18, 0.82]) {
    box(c, x + w * (u - 0.13), y + h * 0.28, w * 0.26, h * 0.32, 10, '#ffd75e', 5);
    stroke(c, [[x + w * u, y + h * 0.28], [x + w * u, y + h * 0.6]], INK, 4, false);
    stroke(c, [[x + w * (u - 0.13), y + h * 0.44], [x + w * (u + 0.13), y + h * 0.44]], INK, 4, false);
  }
  rrPath(c, x + w * 0.38, y + h * 0.32, w * 0.24, h * 0.66, 14);
  paint(c, x + w * 0.38, y + h * 0.32, w * 0.24, h * 0.66, '#3a2438', 5);
  c.strokeStyle = INK;
  c.lineWidth = 5;
  c.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

/** Where the rock went in: broken plank ends round a dark hold. */
export function hole(c: Ctx, x: number, y: number, w: number, h: number): void {
  const n = 18;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = i % 2 ? 0.34 : 0.48 - 0.05 * Math.sin(i * 2.3);
    c.lineTo(x + w * (0.5 + Math.cos(a) * r), y + h * (0.5 + Math.sin(a) * r));
  }
  c.closePath();
  c.fillStyle = '#14193a';
  c.fill();
  c.lineWidth = 6;
  c.lineJoin = 'round';
  c.strokeStyle = '#e0ad63';
  c.stroke();
  c.lineWidth = 2.6;
  c.strokeStyle = INK;
  c.stroke();
  for (const u of [0.34, 0.52, 0.68]) stroke(c, [[x + w * u, y + h * 0.24], [x + w * (u + 0.02), y + h * 0.76]], '#4a3040', 8, false);
}

export function chest(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x + w * 0.06, y + h * 0.5);
  c.quadraticCurveTo(x + w * 0.1, y + h * 0.02, x + w * 0.5, y + h * 0.02);
  c.quadraticCurveTo(x + w * 0.9, y + h * 0.02, x + w * 0.94, y + h * 0.5);
  c.closePath();
  paint(c, x, y, w, h * 0.5, '#8a4f2c', 4.6);
  c.beginPath();
  c.ellipse(x + w * 0.5, y + h * 0.46, w * 0.37, h * 0.3, 0, Math.PI, 0);
  c.fillStyle = '#3c2030';
  c.fill();
  const r = seeded(5);
  for (let i = 0; i < 46; i++) {
    const u = r() * 2 - 1;
    const v = r();
    ball(c, x + w * (0.5 + u * 0.38 * (1 - v * 0.5)), y + h * (0.56 - v * 0.26 * (1 - u * u * 0.6)), w * 0.042, i % 6 ? '#ffc93c' : ['#ff6b8f', '#6ce0d0', '#fff6e6'][i % 3] ?? '#ffc93c', 2.2);
  }
  box(c, x + w * 0.05, y + h * 0.54, w * 0.9, h * 0.43, 6, '#b06a38', 4.6);
  for (const u of [0.14, 0.78]) box(c, x + w * u, y + h * 0.54, w * 0.08, h * 0.43, 2, '#e8b04a', 3);
  box(c, x + w * 0.42, y + h * 0.5, w * 0.16, h * 0.24, 5, '#e8b04a', 3.6);
  oval(c, x + w * 0.5, y + h * 0.62, 5, 7, INK, 0);
}

export function coins(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [u, v] of [[0.12, 0.6], [0.3, 0.32], [0.44, 0.68], [0.62, 0.36], [0.8, 0.62], [0.92, 0.3]] as const) oval(c, x + w * u, y + h * v, w * 0.072, h * 0.15, '#ffc93c', 3);
}

export function amphora(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const s of [-1, 1]) stroke(c, [[x + w * (0.5 + s * 0.13), y + h * 0.1], [x + w * (0.5 + s * 0.4), y + h * 0.16], [x + w * (0.5 + s * 0.3), y + h * 0.42]], '#d9764a', 8);
  c.beginPath();
  c.moveTo(x + w * 0.36, y + h * 0.04);
  c.lineTo(x + w * 0.64, y + h * 0.04);
  c.lineTo(x + w * 0.6, y + h * 0.22);
  c.bezierCurveTo(x + w * 1.08, y + h * 0.36, x + w * 0.86, y + h * 0.84, x + w * 0.6, y + h * 0.98);
  c.lineTo(x + w * 0.4, y + h * 0.98);
  c.bezierCurveTo(x + w * 0.14, y + h * 0.84, x - w * 0.08, y + h * 0.36, x + w * 0.4, y + h * 0.22);
  c.closePath();
  paint(c, x, y, w, h, '#e88a56', 4.4);
  c.save();
  c.clip();
  c.fillStyle = '#7a3350';
  c.fillRect(x, y + h * 0.42, w, h * 0.05);
  c.fillRect(x, y + h * 0.66, w, h * 0.05);
  for (let i = 0; i < 8; i++) poly(c, [[x + (i * w) / 7, y + h * 0.64], [x + ((i + 0.5) * w) / 7, y + h * 0.5], [x + ((i + 1) * w) / 7, y + h * 0.64]], '#7a3350', 0);
  c.restore();
}

export function anchor(c: Ctx, x: number, y: number, w: number, h: number): void {
  const iron = '#7f8fae';
  c.save();
  c.translate(x + w * 0.5, y + h * 0.5);
  c.rotate(0.24);
  const at = (u: number, v: number): readonly [number, number] => [u * w, v * h];
  stroke(c, [at(0, -0.3), at(0, 0.38)], iron, 15);
  stroke(c, [at(-0.24, -0.2), at(0.24, -0.2)], '#b0703c', 13);
  stroke(c, [at(-0.36, 0.12), at(-0.26, 0.32), at(0, 0.4), at(0.26, 0.32), at(0.36, 0.12)], iron, 14);
  for (const s of [-1, 1]) poly(c, [at(s * 0.44, 0.16), at(s * 0.35, 0), at(s * 0.24, 0.17)], iron, 4);
  c.lineWidth = 17;
  c.strokeStyle = INK;
  c.beginPath();
  c.arc(0, -h * 0.37, w * 0.09, 0, 7);
  c.stroke();
  c.lineWidth = 10;
  c.strokeStyle = iron;
  c.stroke();
  c.restore();
  c.fillStyle = 'rgba(74,170,120,0.85)';
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.ellipse(x + w * (0.3 + (i % 5) * 0.1), y + h * (0.7 + 0.05 * Math.sin(i * 2)), 7, 4, i, 0, 7);
    c.fill();
  }
}

/** An old diver's helmet, brass, half sunk. */
export function helmet(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.08, y + h * 0.76, w * 0.84, h * 0.22, 10, '#c98a34', 4.4);
  ball(c, x + w * 0.5, y + h * 0.44, w * 0.41, '#e8ab46', 4.6);
  for (const [u, v, r] of [[0.5, 0.46, 0.21], [0.87, 0.42, 0.09], [0.13, 0.42, 0.09]] as const) {
    ball(c, x + w * u, y + h * v, w * (r + 0.04), '#c98a34', 4);
    ball(c, x + w * u, y + h * v, w * r, '#2c5a86', 3);
  }
  stroke(c, [[x + w * 0.5, y + h * 0.26], [x + w * 0.5, y + h * 0.66]], '#c98a34', 5, false);
  stroke(c, [[x + w * 0.3, y + h * 0.46], [x + w * 0.7, y + h * 0.46]], '#c98a34', 5, false);
}

/** Bare reef stone, cut in slabs. */
export function rock(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(17);
  c.fillStyle = '#8e7fb4';
  c.fillRect(x, y, w, h);
  for (let i = 0; i < 70; i++) {
    c.fillStyle = ['rgba(180,164,214,0.6)', 'rgba(104,90,146,0.5)', 'rgba(128,170,196,0.4)'][i % 3] ?? '';
    c.beginPath();
    c.ellipse(x + r() * w, y + r() * h, 6 + r() * 20, 3 + r() * 9, r() * 3, 0, 7);
    c.fill();
  }
  for (let i = 0; i < 9; i++) {
    const [px, py] = [x + r() * w, y + r() * h];
    stroke(c, [[px, py], [px + 14 + r() * 16, py + 10 * (r() - 0.4)], [px + 22 + r() * 22, py + 24 * r()]], 'rgba(56,44,96,0.55)', 3, false);
  }
}
/** The pink crust that grows on every ledge. */
export function crust(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(19);
  c.fillStyle = '#e58fb4';
  c.fillRect(x, y, w, h);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = ['#f7b9ce', '#cf6f9d', '#ffd9a8', '#8fd6b4'][i % 4] ?? '';
    c.globalAlpha = 0.6;
    c.beginPath();
    c.arc(x + r() * w, y + r() * h, 3 + r() * 8, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}

/** A drift of sand against something, soft at its ends. */
export function dune(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#fbe3b0');
  g.addColorStop(0.5, 'rgba(238,204,146,0.96)');
  g.addColorStop(1, 'rgba(226,196,150,0)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x, y + h);
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    c.lineTo(x + w * u, y + h * (1 - Math.sin(u * Math.PI) ** 0.7 * (0.62 + 0.24 * Math.sin(u * 9 + 1) + 0.08 * Math.sin(u * 23))));
  }
  c.lineTo(x + w, y + h);
  c.fill();
}
