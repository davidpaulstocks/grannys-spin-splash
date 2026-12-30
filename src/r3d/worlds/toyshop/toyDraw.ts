/** The small kit the Toy Shop's props are painted with, on a canvas, at load (no picture is downloaded): a sticker-style Ink line, flat fills with a lit side, rounded boxes and balls. */

export type Ctx = CanvasRenderingContext2D;

/** The Ink line and its share of a prop's size. */
export const INK = '#2f2342';
export const LINE = 3.4;

/** A shade of a `#rrggbb` colour: `k` below 1 darkens, above 1 lightens. */
export function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number): number => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1))));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** A steady pseudo-random list for one prop (the same every run). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Traces a rounded box. */
export function rrPath(c: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const q = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}

/** Fills the current path in `col` with a lit top-left, then the Ink line. */
export function paint(c: Ctx, x: number, y: number, w: number, h: number, col: string, line = LINE): void {
  const g = c.createLinearGradient(x, y, x + w * 0.7, y + h);
  g.addColorStop(0, shade(col, 1.22));
  g.addColorStop(0.55, col);
  g.addColorStop(1, shade(col, 0.8));
  c.fillStyle = g;
  c.fill();
  if (line > 0) {
    c.lineWidth = line;
    c.strokeStyle = INK;
    c.lineJoin = 'round';
    c.stroke();
  }
}

/** A rounded box, painted. */
export function box(c: Ctx, x: number, y: number, w: number, h: number, r: number, col: string, line = LINE): void {
  rrPath(c, x, y, w, h, r);
  paint(c, x, y, w, h, col, line);
}

/** A ball, painted, with a small shine. */
export function ball(c: Ctx, cx: number, cy: number, r: number, col: string, line = LINE): void {
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  paint(c, cx - r, cy - r, r * 2, r * 2, col, line);
  c.fillStyle = 'rgba(255,255,255,0.55)';
  c.beginPath();
  c.ellipse(cx - r * 0.35, cy - r * 0.4, r * 0.22, r * 0.14, -0.6, 0, Math.PI * 2);
  c.fill();
}

/** An ellipse, painted. */
export function oval(c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string, line = LINE): void {
  c.beginPath();
  c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  paint(c, cx - rx, cy - ry, rx * 2, ry * 2, col, line);
}

/** A polygon, painted. */
export function poly(c: Ctx, pts: readonly (readonly [number, number])[], col: string, line = LINE): void {
  c.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? c.moveTo(px, py) : c.lineTo(px, py)));
  c.closePath();
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  paint(c, x, y, Math.max(...xs) - x, Math.max(...ys) - y, col, line);
}

/** A thick Ink-edged line (a string, a leg). */
export function stroke(c: Ctx, pts: readonly (readonly [number, number])[], col: string, width: number, line = true): void {
  const trace = (): void => {
    c.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? c.moveTo(px, py) : c.lineTo(px, py)));
  };
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (line) {
    trace();
    c.lineWidth = width + LINE * 1.6;
    c.strokeStyle = INK;
    c.stroke();
  }
  trace();
  c.lineWidth = width;
  c.strokeStyle = col;
  c.stroke();
}

/** A soft glow (a lit bulb, a window). */
export function glow(c: Ctx, cx: number, cy: number, r: number, rgb: string, a: number): void {
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(cx - r, cy - r, r * 2, r * 2);
}

/** A letter on a block. */
export function letter(c: Ctx, ch: string, x: number, y: number, size: number, col: string): void {
  c.font = `800 ${size}px Fredoka, 'Arial Rounded MT Bold', Arial, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = size * 0.1;
  c.strokeStyle = INK;
  c.strokeText(ch, x, y);
  c.fillStyle = col;
  c.fillText(ch, x, y);
}
