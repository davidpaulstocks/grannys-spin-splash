/** The Toy Shop's floor toys: a tower of letter blocks, a rocking horse, a teddy, presents, balloons, a ball, a top, a drum, a train, a brick, a track, a rug, a jack-in-the-box, a mobile, a soldier. */

import { INK, LINE, ball, box, oval, paint, poly, stroke, letter, type Ctx } from './toyDraw';

/** One letter block seen a little from above: a front, a top and a side. */
function cube(c: Ctx, x: number, y: number, s: number, col: string, ch: string, lc: string): void {
  const d = s * 0.2;
  poly(c, [[x, y], [x + d, y - d], [x + s + d, y - d], [x + s, y]], lighter(col));
  poly(c, [[x + s, y], [x + s + d, y - d], [x + s + d, y + s - d], [x + s, y + s]], darker(col));
  box(c, x, y, s, s, s * 0.06, col);
  letter(c, ch, x + s / 2, y + s / 2 + 2, s * 0.62, lc);
}
const lighter = (h: string): string => mix(h, 255, 0.3);
const darker = (h: string): string => mix(h, 0, 0.28);
function mix(hex: string, to: number, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number): number => Math.round(v + (to - v) * k);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export function blocks(c: Ctx, x: number, y: number, w: number, h: number): void {
  const s = w * 0.36;
  const base = y + h - 4;
  cube(c, x + w * 0.08, base - s, s, '#ff6ba8', 'A', '#fff6e0');
  cube(c, x + w * 0.08 + s + 14, base - s, s, '#4db3e5', 'B', '#fff6e0');
  cube(c, x + w * 0.3, base - s * 2 - 4, s, '#ffc93c', 'C', '#7a4a1e');
  cube(c, x + w * 0.34, base - s * 3 - 10, s * 0.82, '#7fd9a8', 'D', '#2f5b44');
}

export function horse(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const foot = y + h - 22;
  const WOOD = '#d99a62';
  // The rocker under it.
  c.beginPath();
  c.moveTo(x + 10, foot - 6);
  c.quadraticCurveTo(cx, foot + 30, x + w - 10, foot - 6);
  c.lineTo(x + w - 10, foot - 24);
  c.quadraticCurveTo(cx, foot + 6, x + 10, foot - 24);
  c.closePath();
  paint(c, x, foot - 24, w, 50, '#c98a4f');
  // Legs, the far pair first.
  stroke(c, [[cx - w * 0.16, foot - 18], [cx - w * 0.2, foot - 110]], '#c08a58', 15);
  stroke(c, [[cx + w * 0.2, foot - 18], [cx + w * 0.17, foot - 110]], '#c08a58', 15);
  stroke(c, [[cx + w * 0.02, foot - 18], [cx - w * 0.04, foot - 112]], WOOD, 17);
  stroke(c, [[cx - w * 0.3, foot - 18], [cx - w * 0.3, foot - 110]], WOOD, 17);
  // Tail and mane behind.
  stroke(c, [[cx - w * 0.34, foot - 138], [cx - w * 0.46, foot - 100], [cx - w * 0.44, foot - 60]], '#5a3d8a', 13);
  stroke(c, [[cx + w * 0.16, foot - 156], [cx + w * 0.24, foot - 206], [cx + w * 0.3, foot - 232]], '#5a3d8a', 14);
  // Body, neck, head.
  oval(c, cx - w * 0.02, foot - 130, w * 0.34, h * 0.13, WOOD);
  stroke(c, [[cx + w * 0.2, foot - 140], [cx + w * 0.3, foot - 200]], WOOD, 46);
  stroke(c, [[cx + w * 0.32, foot - 206], [cx + w * 0.46, foot - 190]], WOOD, 40);
  poly(c, [[cx + w * 0.26, foot - 226], [cx + w * 0.31, foot - 252], [cx + w * 0.37, foot - 224]], WOOD, LINE * 0.8);
  c.fillStyle = INK;
  c.beginPath();
  c.arc(cx + w * 0.35, foot - 204, 4.6, 0, Math.PI * 2);
  c.fill();
  oval(c, cx + w * 0.46, foot - 184, 6, 4, '#5a3d8a', LINE * 0.6);
  // Saddle and a reins ribbon.
  oval(c, cx - w * 0.04, foot - 150, w * 0.18, h * 0.05, '#ff6ba8');
  stroke(c, [[cx + w * 0.24, foot - 168], [cx + w * 0.16, foot - 150]], '#ffc93c', 5, false);
}

export function teddy(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const f = y + h - 6;
  const fur = '#e3a05a';
  oval(c, cx - w * 0.3, f - h * 0.12, w * 0.16, h * 0.1, fur);
  oval(c, cx + w * 0.3, f - h * 0.12, w * 0.16, h * 0.1, fur);
  oval(c, cx, f - h * 0.34, w * 0.34, h * 0.28, fur);
  oval(c, cx - w * 0.34, f - h * 0.4, w * 0.12, h * 0.12, fur);
  oval(c, cx + w * 0.34, f - h * 0.4, w * 0.12, h * 0.12, fur);
  oval(c, cx, f - h * 0.28, w * 0.2, h * 0.16, '#f4d7a1', LINE * 0.7);
  ball(c, cx - w * 0.24, f - h * 0.85, w * 0.1, fur);
  ball(c, cx + w * 0.24, f - h * 0.85, w * 0.1, fur);
  ball(c, cx, f - h * 0.7, w * 0.27, fur);
  oval(c, cx, f - h * 0.62, w * 0.12, h * 0.08, '#f4d7a1', LINE * 0.7);
  c.fillStyle = INK;
  for (const d of [-0.1, 0.1]) {
    c.beginPath();
    c.arc(cx + w * d, f - h * 0.74, 5, 0, Math.PI * 2);
    c.fill();
  }
  c.beginPath();
  c.ellipse(cx, f - h * 0.64, 7, 5, 0, 0, Math.PI * 2);
  c.fill();
  // A bow tie.
  poly(c, [[cx, f - h * 0.46], [cx - w * 0.14, f - h * 0.52], [cx - w * 0.14, f - h * 0.4]], '#ff6ba8', LINE * 0.8);
  poly(c, [[cx, f - h * 0.46], [cx + w * 0.14, f - h * 0.52], [cx + w * 0.14, f - h * 0.4]], '#ff6ba8', LINE * 0.8);
}

function present(c: Ctx, x: number, y: number, w: number, h: number, col: string, rib: string): void {
  box(c, x, y, w, h, 6, col);
  box(c, x + w * 0.42, y, w * 0.16, h, 2, rib, LINE * 0.7);
  box(c, x, y + h * 0.4, w, h * 0.16, 2, rib, LINE * 0.7);
  oval(c, x + w * 0.4, y - 8, w * 0.14, 9, rib, LINE * 0.8);
  oval(c, x + w * 0.6, y - 8, w * 0.14, 9, rib, LINE * 0.8);
}

export function presents(c: Ctx, x: number, y: number, w: number, h: number): void {
  const b = y + h - 4;
  present(c, x + w * 0.04, b - h * 0.52, w * 0.54, h * 0.52, '#4db3e5', '#ffc93c');
  present(c, x + w * 0.52, b - h * 0.4, w * 0.44, h * 0.4, '#ff6ba8', '#fff6e0');
  present(c, x + w * 0.22, b - h * 0.84, w * 0.34, h * 0.3, '#7fd9a8', '#ff6ba8');
}

export function balloons(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cols = ['#ff6ba8', '#4db3e5', '#ffc93c', '#7fd9a8', '#ff8a3d'];
  const at: [number, number][] = [[0.3, 0.2], [0.68, 0.16], [0.5, 0.36], [0.24, 0.42], [0.76, 0.4]];
  const knot: [number, number] = [x + w * 0.5, y + h * 0.68];
  at.forEach(([u, v], i) => stroke(c, [[x + w * u, y + h * (v + 0.17)], knot, [knot[0] + (i - 2) * 2, y + h - 6]], '#f5f2e8', 2.2, false));
  at.forEach(([u, v], i) => {
    const rx = w * 0.2;
    const ry = h * 0.17;
    oval(c, x + w * u, y + h * v, rx, ry, cols[i % cols.length] ?? '#ff6ba8');
    c.fillStyle = 'rgba(255,255,255,0.6)';
    c.beginPath();
    c.ellipse(x + w * u - rx * 0.4, y + h * v - ry * 0.4, rx * 0.2, ry * 0.2, -0.6, 0, Math.PI * 2);
    c.fill();
  });
}

export function beachBall(c: Ctx, x: number, y: number, w: number): void {
  const r = w / 2 - 4;
  const cx = x + w / 2;
  const cy = y + w / 2;
  const cols = ['#ff6ba8', '#fff6e0', '#4db3e5', '#ffc93c'];
  cols.forEach((col, i) => {
    c.beginPath();
    c.moveTo(cx, cy);
    c.arc(cx, cy, r, (i * Math.PI) / 2 + 0.3, ((i + 1) * Math.PI) / 2 + 0.3);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  });
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.lineWidth = LINE;
  c.strokeStyle = INK;
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.55)';
  c.beginPath();
  c.ellipse(cx - r * 0.35, cy - r * 0.4, r * 0.2, r * 0.13, -0.6, 0, Math.PI * 2);
  c.fill();
}

export function top(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  box(c, cx - w * 0.07, y + 4, w * 0.14, h * 0.2, 4, '#ffc93c');
  poly(c, [[cx - w * 0.46, y + h * 0.34], [cx + w * 0.46, y + h * 0.34], [cx + w * 0.3, y + h * 0.66], [cx, y + h - 6], [cx - w * 0.3, y + h * 0.66]], '#4db3e5');
  poly(c, [[cx - w * 0.46, y + h * 0.34], [cx + w * 0.46, y + h * 0.34], [cx + w * 0.4, y + h * 0.5], [cx - w * 0.4, y + h * 0.5]], '#ff6ba8');
  poly(c, [[cx - w * 0.3, y + h * 0.66], [cx + w * 0.3, y + h * 0.66], [cx + w * 0.2, y + h * 0.78], [cx - w * 0.2, y + h * 0.78]], '#ffc93c');
}

export function drum(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  box(c, x + 8, y + h * 0.28, w - 16, h * 0.62, 6, '#ff6ba8');
  oval(c, cx, y + h * 0.28, (w - 16) / 2, h * 0.14, '#fff6e0');
  for (let i = 0; i < 4; i++) {
    const a = x + 8 + ((i + 0.5) / 4) * (w - 16);
    stroke(c, [[a, y + h * 0.3], [a + (w - 16) / 8, y + h * 0.86], [a + (w - 16) / 4, y + h * 0.3]], '#fff6e0', 3.5, false);
  }
  oval(c, cx, y + h * 0.9, (w - 16) / 2, h * 0.1, '#e84b8a', LINE * 0.8);
  stroke(c, [[cx - 10, y + 6], [cx + 6, y + h * 0.26]], '#d9a063', 7);
  stroke(c, [[cx + 22, y + 8], [cx + 8, y + h * 0.26]], '#d9a063', 7);
}

export function train(c: Ctx, x: number, y: number, w: number, h: number): void {
  const f = y + h - 14;
  const car = (cx: number, col: string): void => {
    box(c, cx, f - h * 0.38, w * 0.26, h * 0.32, 6, col);
    ball(c, cx + w * 0.06, f, h * 0.1, '#4a3b5e');
    ball(c, cx + w * 0.2, f, h * 0.1, '#4a3b5e');
  };
  car(x + 4, '#ffc93c');
  car(x + w * 0.3, '#7fd9a8');
  box(c, x + w * 0.6, f - h * 0.4, w * 0.34, h * 0.34, 8, '#ff6ba8');
  box(c, x + w * 0.76, f - h * 0.72, w * 0.18, h * 0.34, 6, '#e84b8a');
  box(c, x + w * 0.62, f - h * 0.64, w * 0.08, h * 0.26, 3, '#2f2342');
  oval(c, x + w * 0.66, f - h * 0.7, w * 0.04, h * 0.05, '#ffffff', LINE * 0.6);
  for (const dx of [0.66, 0.82]) ball(c, x + w * dx, f, h * 0.12, '#4a3b5e');
  stroke(c, [[x + w * 0.26, f - h * 0.18], [x + w * 0.3, f - h * 0.18]], INK, 4, false);
  stroke(c, [[x + w * 0.56, f - h * 0.18], [x + w * 0.6, f - h * 0.18]], INK, 4, false);
}

/** A big building brick with four studs. */
export function brick(c: Ctx, x: number, y: number, w: number, h: number): void {
  const stud = w * 0.12;
  for (let i = 0; i < 4; i++) box(c, x + w * (0.13 + i * 0.215), y + 4, w * 0.16, stud * 1.3, 6, '#e84b4b');
  box(c, x + 4, y + stud * 1.1, w - 8, h - stud * 1.1 - 4, 8, '#e84b4b');
  c.fillStyle = 'rgba(255,255,255,0.32)';
  c.fillRect(x + 14, y + stud * 1.1 + 10, w * 0.5, 8);
}

/** A loop of wooden track, lying flat. */
export function track(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  c.lineCap = 'round';
  for (const [grow, col, lw] of [[0, INK, 30], [0, '#d9a063', 24]] as const) {
    c.beginPath();
    c.ellipse(cx, cy, w * 0.46 - grow, h * 0.44 - grow, 0, 0, Math.PI * 2);
    c.lineWidth = lw;
    c.strokeStyle = col;
    c.stroke();
  }
  c.strokeStyle = '#7a5434';
  c.lineWidth = 3;
  for (const k of [0.4, 0.5]) {
    c.beginPath();
    c.ellipse(cx, cy, w * 0.46 - k * 8 + 4, h * 0.44 - k * 8 + 4, 0, 0, Math.PI * 2);
    c.stroke();
  }
}

/** A round rug of rings, lying flat. */
export function rug(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rings = ['#e84b8a', '#fff1d6', '#4db3e5', '#ffc93c', '#7fd9a8', '#fff1d6'];
  rings.forEach((col, i) => {
    c.beginPath();
    c.ellipse(cx, cy, w * 0.48 * (1 - i * 0.15), h * 0.48 * (1 - i * 0.15), 0, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
    c.lineWidth = 2.6;
    c.strokeStyle = INK;
    c.stroke();
  });
}

export function jack(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  box(c, x + 8, y + h * 0.5, w - 16, h * 0.46, 6, '#c53f6a');
  stroke(c, [[cx, y + h * 0.5], [cx + 4, y + h * 0.4], [cx - 4, y + h * 0.3], [cx, y + h * 0.22]], '#cfd2e0', 5);
  ball(c, cx, y + h * 0.16, w * 0.2, '#f9e4cc');
  poly(c, [[cx - w * 0.2, y + h * 0.12], [cx - w * 0.3, y - 2], [cx, y + 12]], '#7b3fa0', LINE * 0.8);
  poly(c, [[cx + w * 0.2, y + h * 0.12], [cx + w * 0.3, y - 2], [cx, y + 12]], '#ff6ba8', LINE * 0.8);
  c.fillStyle = INK;
  for (const d of [-0.07, 0.07]) {
    c.beginPath();
    c.arc(cx + w * d, y + h * 0.16, 4, 0, Math.PI * 2);
    c.fill();
  }
  box(c, x + 4, y + h * 0.48, w - 8, 12, 4, '#ffc93c', LINE * 0.8);
}

/** A hanging mobile of stars and moons on strings. */
export function mobile(c: Ctx, x: number, y: number, w: number): void {
  const cx = x + w / 2;
  stroke(c, [[cx, y], [cx, y + 22]], INK, 3, false);
  stroke(c, [[x + 8, y + 24], [x + w - 8, y + 24]], '#d9a063', 7);
  const star = (px: number, py: number, r: number, col: string): void => {
    const pts: [number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * i) / 5 - Math.PI / 2;
      pts.push([px + Math.cos(a) * (i % 2 ? r * 0.5 : r), py + Math.sin(a) * (i % 2 ? r * 0.5 : r)]);
    }
    poly(c, pts, col, LINE * 0.8);
  };
  [[0.12, 130, '#ffc93c', 22], [0.5, 190, '#4db3e5', 26], [0.88, 110, '#ff6ba8', 20]].forEach(([u, d, col, r]) => {
    stroke(c, [[x + w * (u as number), y + 26], [x + w * (u as number), y + (d as number) - (r as number)]], '#f5f2e8', 2.4, false);
    star(x + w * (u as number), y + (d as number), r as number, col as string);
  });
}

export function soldier(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  box(c, cx - w * 0.3, y + h * 0.36, w * 0.6, h * 0.46, 8, '#d93a4a');
  box(c, cx - w * 0.3, y + h * 0.52, w * 0.6, 8, 2, '#fff6e0', LINE * 0.7);
  box(c, cx - w * 0.28, y + h * 0.8, w * 0.22, h * 0.18, 4, '#2d3a8c');
  box(c, cx + w * 0.06, y + h * 0.8, w * 0.22, h * 0.18, 4, '#2d3a8c');
  ball(c, cx, y + h * 0.26, w * 0.24, '#f6cfae');
  box(c, cx - w * 0.26, y + 4, w * 0.52, h * 0.2, 6, '#2d3a8c');
  box(c, cx - w * 0.3, y + h * 0.18, w * 0.6, 8, 3, '#ffc93c', LINE * 0.7);
  c.fillStyle = INK;
  for (const d of [-0.09, 0.09]) {
    c.beginPath();
    c.arc(cx + w * d, y + h * 0.27, 3.6, 0, Math.PI * 2);
    c.fill();
  }
}
