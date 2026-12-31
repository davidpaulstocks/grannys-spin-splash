/** The pieces the Wild West's houses are built of, painted in code: planks, shingles, the boardwalk, awnings, posts, windows, signs. */

import { box, glow, INK, oval, paint, poly, rrPath, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

type Pt = readonly [number, number];

/** Fills a shape with boards of `col` running across, each a little its own shade, then its lit edge and Ink line. */
export function boarded(
  c: Ctx,
  pts: readonly Pt[],
  col: string,
  step: number,
  seed: number,
  upright = false,
): void {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const trace = (): void => {
    c.beginPath();
    pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.closePath();
  };
  const r = seeded(seed);
  c.save();
  trace();
  c.clip();
  const [from, to] = upright ? [x0, x1] : [y0, y1];
  for (let a = from; a < to; a += step) {
    const k = 0.93 + r() * 0.13;
    c.fillStyle = shade(col, k);
    if (upright) c.fillRect(a, y0, step + 1, y1 - y0);
    else c.fillRect(x0, a, x1 - x0, step + 1);
    c.fillStyle = 'rgba(255,248,225,0.22)';
    if (upright) c.fillRect(a + 1, y0, 2, y1 - y0);
    else c.fillRect(x0, a + 1, x1 - x0, 2);
    c.fillStyle = 'rgba(60,24,60,0.3)';
    if (upright) c.fillRect(a + step - 2, y0, 2, y1 - y0);
    else c.fillRect(x0, a + step - 2, x1 - x0, 2);
    // The butt of a board and its nail.
    const at = (upright ? y0 : x0) + r() * (upright ? y1 - y0 : x1 - x0);
    if (upright) c.fillRect(a, at, step, 2);
    else c.fillRect(at, a, 2, step);
  }
  const sun = c.createLinearGradient(x0, y0, x1, y1);
  sun.addColorStop(0, 'rgba(255,240,196,0.32)');
  sun.addColorStop(0.55, 'rgba(255,240,196,0)');
  sun.addColorStop(1, 'rgba(84,34,84,0.24)');
  c.fillStyle = sun;
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.restore();
  trace();
  c.lineWidth = 4;
  c.lineJoin = 'round';
  c.strokeStyle = INK;
  c.stroke();
}

/** A sash window with a lamp lit inside, drawn curtains and a sill. */
export function pane(c: Ctx, x: number, y: number, w: number, h: number, frame: string, curtain: string): void {
  box(c, x - 6, y - 6, w + 12, h + 12, 5, frame, 3);
  rrPath(c, x, y, w, h, 3);
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#ffdf8a');
  g.addColorStop(1, '#f2a24e');
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  for (const s of [0, 1]) {
    const ex = s ? x + w : x;
    const d = s ? -1 : 1;
    c.beginPath();
    c.moveTo(ex, y);
    c.lineTo(ex + d * w * 0.44, y);
    c.quadraticCurveTo(ex + d * w * 0.34, y + h * 0.55, ex + d * w * 0.1, y + h * 0.8);
    c.lineTo(ex, y + h * 0.8);
    c.closePath();
    paint(c, x, y, w, h, curtain, 2);
  }
  c.restore();
  c.fillStyle = frame;
  c.fillRect(x + w / 2 - 2.5, y, 5, h);
  c.fillRect(x, y + h * 0.5 - 2.5, w, 5);
  rrPath(c, x, y, w, h, 3);
  c.lineWidth = 2.6;
  c.strokeStyle = INK;
  c.stroke();
  box(c, x - 11, y + h + 4, w + 22, 9, 3, frame, 2.6);
}

/** The moulding along the top of a false front. */
export function cornice(c: Ctx, x: number, y: number, w: number, col: string): void {
  box(c, x, y, w, 15, 4, col, 3.2);
  for (let i = 0, n = Math.round(w / 26); i < n; i++)
    box(c, x + (i + 0.3) * (w / n), y + 14, (w / n) * 0.4, 12, 2, col, 2.2);
}

/** A round sign board with a gold star, note, coin or horseshoe on it: said without a word. */
export function sign(c: Ctx, x: number, y: number, w: number, h: number, what: 'note' | 'star' | 'coin' | 'bed' | 'shoe', col: string): void {
  box(c, x, y, w, h, 12, '#f7e3b2', 3.6);
  box(c, x + 8, y + 7, w - 16, h - 14, 8, col, 2.4);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = h * 0.3;
  const gold = '#ffd257';
  if (what === 'star') star(c, cx, cy, r * 1.15, gold);
  else if (what === 'coin')
    for (const d of [-1.7, 0, 1.7]) {
      oval(c, cx + d * r, cy, r * 0.8, r * 0.85, gold, 2.4);
      oval(c, cx + d * r, cy, r * 0.42, r * 0.46, '#eda63c', 0);
    }
  else if (what === 'bed') {
    stroke(c, [[cx - r * 2, cy - r * 0.8], [cx - r * 2, cy + r * 0.9]], gold, 6);
    stroke(c, [[cx + r * 2, cy], [cx + r * 2, cy + r * 0.9]], gold, 6);
    box(c, cx - r * 2, cy, r * 4, r * 0.5, 4, gold, 2.4);
    box(c, cx - r * 1.7, cy - r * 0.5, r * 1.1, r * 0.5, 5, '#f5f2e8', 2.4);
  } else if (what === 'shoe') {
    c.beginPath();
    c.arc(cx, cy - r * 0.1, r * 0.75, Math.PI * 0.8, Math.PI * 2.2);
    c.lineCap = 'round';
    c.lineWidth = 14;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 8.5;
    c.strokeStyle = gold;
    c.stroke();
  } else
    for (const d of [-1.9, 0, 1.9]) {
      const nx = cx + d * r;
      stroke(c, [[nx + r * 0.34, cy + r * 0.45], [nx + r * 0.34, cy - r * 0.85], [nx + r * 0.95, cy - r * 0.55]], gold, 5);
      oval(c, nx, cy + r * 0.5, r * 0.44, r * 0.34, gold, 2.4);
    }
  if (what === 'note' || what === 'star')
    for (const d of [-1, 1]) star(c, cx + d * w * 0.4, cy, h * 0.11, '#f7e3b2');
}

export function star(c: Ctx, cx: number, cy: number, r: number, col: string): void {
  const pts: Pt[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const k = i % 2 ? r * 0.48 : r;
    pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]);
  }
  poly(c, pts, col, Math.max(1.6, r * 0.13));
}

/** The side of a house: pale boards, tinted by the geometry. */
export function planks(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(5);
  for (let i = 0; i < 8; i++) {
    const k = Math.round(214 + r() * 34);
    c.fillStyle = `rgb(${k},${k},${k})`;
    c.fillRect(x, y + (i * h) / 8, w, h / 8 + 1);
    c.fillStyle = 'rgba(60,24,60,0.34)';
    c.fillRect(x, y + ((i + 1) * h) / 8 - 2.5, w, 2.5);
    c.fillRect(x + r() * w, y + (i * h) / 8, 2, h / 8);
  }
}

export function roof(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#8a5a66';
  c.fillRect(x, y, w, h);
  const r = seeded(9);
  for (let row = 0; row < 6; row++)
    for (let i = -1; i < 7; i++) {
      const k = 0.86 + r() * 0.3;
      c.fillStyle = shade('#a56c6c', k);
      c.fillRect(x + (i + (row % 2) / 2) * (w / 6) + 1.5, y + (row * h) / 6 + 1.5, w / 6 - 3, h / 6 - 3);
    }
}

/** The boardwalk from above. */
export function deck(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(12);
  const n = 22;
  for (let i = 0; i < n; i++) {
    c.fillStyle = shade('#c98f66', 0.88 + r() * 0.3);
    c.fillRect(x + (i * w) / n, y, w / n + 1, h);
    c.fillStyle = 'rgba(60,24,50,0.5)';
    c.fillRect(x + ((i + 1) * w) / n - 2, y, 2, h);
  }
  c.fillStyle = 'rgba(255,240,205,0.35)';
  c.fillRect(x, y + h - 6, w, 6);
}

/** A striped canvas awning, seen from above: its wall edge at the top. */
export function awning(c: Ctx, x: number, y: number, w: number, h: number, col: string): void {
  const n = 9;
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? '#f9ecd0' : col;
    c.fillRect(x + (i * w) / n, y, w / n + 1, h);
  }
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(70,24,70,0.4)');
  g.addColorStop(0.35, 'rgba(70,24,70,0)');
  g.addColorStop(1, 'rgba(255,244,214,0.3)');
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.fillStyle = INK;
  for (const ey of [y, y + h - 4]) c.fillRect(x, ey, w, 4);
  for (const ex of [x, x + w - 3]) c.fillRect(ex, y, 3, h);
}

/** The scalloped edge that hangs from an awning. */
export function skirt(c: Ctx, x: number, y: number, w: number, h: number, col: string): void {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const ww = w / n;
    c.beginPath();
    c.moveTo(x + i * ww, y - 3);
    c.lineTo(x + i * ww, y + h * 0.4);
    c.quadraticCurveTo(x + (i + 0.5) * ww, y + h * 1.4, x + (i + 1) * ww, y + h * 0.4);
    c.lineTo(x + (i + 1) * ww, y - 3);
    c.closePath();
    paint(c, x, y, w, h, i % 2 ? '#f9ecd0' : col, 2);
  }
}

/** A porch post: turned at the foot, a bracket at the head. */
export function post(c: Ctx, x: number, y: number, w: number, h: number): void {
  poly(c, [[x, y], [x + w, y], [x + w * 0.7, y + h * 0.13], [x + w * 0.3, y + h * 0.13]], '#f7e3b2', 2.4);
  box(c, x + w * 0.27, y + h * 0.08, w * 0.46, h * 0.9, 2, '#f2d7a0', 2.6);
  box(c, x + w * 0.1, y + h * 0.86, w * 0.8, h * 0.13, 2, '#e0b87c', 2.6);
  box(c, x + w * 0.1, y + h * 0.5, w * 0.8, h * 0.04, 2, '#e0b87c', 2.2);
}

/** A string of red, cream and teal flags. */
export function bunting(c: Ctx, x: number, y: number, w: number, h: number): void {
  const at = (t: number): Pt => [x + t * w, y + 6 + Math.sin(Math.PI * t) * h * 0.36];
  const line: Pt[] = [];
  for (let i = 0; i <= 20; i++) line.push(at(i / 20));
  for (let i = 0; i < 9; i++) {
    const a = at((i + 0.08) / 9);
    const b = at((i + 0.92) / 9);
    const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h * 0.5];
    poly(c, [a, b, m], ['#d9564e', '#f7e3b2', '#4fa8a4'][i % 3] as string, 2.4);
  }
  stroke(c, line, '#8a5a66', 2.4, false);
}

/** A hanging oil lamp. */
export function lantern(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  stroke(c, [[cx, y + 2], [cx, y + h * 0.22]], '#6b6f8c', 4);
  poly(c, [[cx - w * 0.36, y + h * 0.38], [cx + w * 0.36, y + h * 0.38], [cx + w * 0.16, y + h * 0.2], [cx - w * 0.16, y + h * 0.2]], '#c25a4e', 2.6);
  box(c, cx - w * 0.27, y + h * 0.38, w * 0.54, h * 0.42, 7, '#ffdc7a', 2.6);
  glow(c, cx, y + h * 0.6, w * 0.5, '255,246,200', 0.9);
  box(c, cx - w * 0.34, y + h * 0.78, w * 0.68, h * 0.13, 4, '#c25a4e', 2.6);
}

/** One leaf of the saloon's swing doors: louvres in a red frame, scooped at the top. Hinge on its left. */
export function leaf(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x, y + h * 0.02);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.04, x + w, y + h * 0.2);
  c.lineTo(x + w, y + h);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.88, x, y + h * 0.96);
  c.closePath();
  paint(c, x, y, w, h, '#c8493f', 3.4);
  for (let i = 0; i < 6; i++) box(c, x + w * 0.17, y + h * (0.24 + i * 0.1), w * 0.66, h * 0.075, 3, '#e8705c', 1.8);
}
