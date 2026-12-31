/** Paints what is seen through the glass: the skyline and its hills, the road, what stands beside it, and the few things that hang inside the glass. */

import { INK, ball, box, glow, oval, poly, rrPath, seeded, stroke, type Ctx } from '../toyshop/toyDraw';

const CREAM = '#fbe9c8';
const CHROME = '#c9d3e4';

/** Shares of the skyline's picture: the sky, the far hills, the near hills. Each is a band that joins its own other end. */
export const BANDS = { sky: [0, 0.44], far: [0.46, 0.68], near: [0.7, 0.99] } as const;

/** A rolling edge that meets itself: whole waves across `w`. */
const roll = (x: number, w: number, waves: readonly (readonly [number, number, number])[]): number =>
  waves.reduce((s, [n, a, f]) => s + a * Math.sin((x / w) * n * Math.PI * 2 + f), 0);

function hill(c: Ctx, w: number, top: number, low: number, waves: readonly (readonly [number, number, number])[], up: string, down: string): void {
  c.beginPath();
  c.moveTo(0, low);
  for (let x = 0; x <= w; x += 8) c.lineTo(x, top + roll(x, w, waves));
  c.lineTo(w, low);
  c.closePath();
  const g = c.createLinearGradient(0, top - 20, 0, low);
  g.addColorStop(0, up);
  g.addColorStop(1, down);
  c.fillStyle = g;
  c.fill();
}

/** The skyline sheet. */
export function skyline(c: Ctx, w: number, h: number): void {
  const [s0, s1] = BANDS.sky;
  const g = c.createLinearGradient(0, s0 * h, 0, s1 * h);
  g.addColorStop(0, '#7fb6e6');
  g.addColorStop(0.55, '#f4c9cf');
  g.addColorStop(1, '#ffe7b0');
  c.fillStyle = g;
  c.fillRect(0, 0, w, (s1 + 0.02) * h);
  const r = seeded(7);
  for (let i = 0; i < 9; i++) {
    const cx = ((i + 0.3 + r() * 0.4) / 9) * w;
    const cy = h * (0.08 + r() * 0.2);
    const k = 14 + r() * 16;
    for (const d of [-w, 0, w])
      for (const [dx, dy, q] of [[-1.3, 0.3, 0.8], [0, 0, 1.15], [1.3, 0.35, 0.85], [2.3, 0.55, 0.5]] as const) {
        c.fillStyle = 'rgba(255,250,238,0.92)';
        c.beginPath();
        c.ellipse(cx + d + dx * k, cy + dy * k, k * q * 1.2, k * q * 0.72, 0, 0, Math.PI * 2);
        c.fill();
      }
  }
  const [f0, f1] = BANDS.far;
  hill(c, w, (f0 + 0.09) * h, f1 * h, [[3, 16, 0.4], [7, 8, 1.1], [13, 4, 2]], '#a9b4e4', '#c9c2dc');
  hill(c, w, (f0 + 0.145) * h, f1 * h, [[4, 12, 2.4], [9, 6, 0.2]], '#8fbf9a', '#cfe08e');
  const [n0, n1] = BANDS.near;
  hill(c, w, (n0 + 0.12) * h, n1 * h, [[3, 20, 1.2], [5, 12, 0.1], [11, 4, 0.7]], '#79b463', '#b9cf55');
  // Fields and round trees on the near hills.
  for (let i = 0; i < 22; i++) {
    const x = ((i + r() * 0.7) / 22) * w;
    const y = (n0 + 0.13) * h + roll(x, w, [[3, 20, 1.2], [5, 12, 0.1], [11, 4, 0.7]]) + 4;
    const k = 8 + r() * 9;
    for (const d of [-w, 0, w]) {
      c.fillStyle = '#4f8f5a';
      c.beginPath();
      c.arc(x + d, y - k * 0.5, k, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#7cc06a';
      c.beginPath();
      c.arc(x + d - k * 0.25, y - k * 0.75, k * 0.6, 0, Math.PI * 2);
      c.fill();
    }
  }
}

/** One stretch of the ground: striped fields, a kerb each side, the road and its dashes; it repeats along the way. */
export function groundTile(c: Ctx, w: number, h: number, share: number): void {
  for (let i = 0; i < 2; i++) {
    c.fillStyle = i ? '#a8c94f' : '#94bd4c';
    c.fillRect(0, (i * h) / 2, w, h / 2);
  }
  const road = share * w;
  const x0 = (w - road) / 2;
  c.fillStyle = '#f1d48a';
  c.fillRect(x0 - road * 0.16, 0, road * 1.32, h);
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i % 2 ? '#f8f1df' : '#e8674f';
    c.fillRect(x0 - road * 0.05, (i * h) / 4, road * 1.1, h / 4);
  }
  c.fillStyle = '#8d86a6';
  c.fillRect(x0, 0, road, h);
  c.fillStyle = 'rgba(255,255,255,0.09)';
  c.fillRect(x0, 0, road, h / 2);
  c.fillStyle = '#fff3d0';
  c.fillRect(w / 2 - road * 0.035, h * 0.1, road * 0.07, h * 0.5);
}

const trunk = (c: Ctx, x: number, y: number, w: number, h: number): void => box(c, x, y, w, h, 5, '#9a623a');

export function tree(c: Ctx, x: number, y: number, w: number, h: number): void {
  trunk(c, x + w * 0.42, y + h * 0.58, w * 0.16, h * 0.42);
  for (const [a, b, r] of [[0.28, 0.42, 0.26], [0.72, 0.42, 0.26], [0.5, 0.26, 0.3]] as const) ball(c, x + w * a, y + h * b, w * r, '#6fb457');
  for (const [a, b] of [[0.3, 0.4], [0.6, 0.2], [0.72, 0.46], [0.46, 0.46]] as const) ball(c, x + w * a, y + h * b, 7, '#ee5d5a', 2);
}
export function pine(c: Ctx, x: number, y: number, w: number, h: number): void {
  trunk(c, x + w * 0.42, y + h * 0.8, w * 0.16, h * 0.2);
  for (const [t, l, k] of [[0.44, 0.86, 0.5], [0.22, 0.6, 0.4], [0, 0.36, 0.28]] as const)
    poly(c, [[x + w * 0.5, y + h * t], [x + w * (0.5 + k), y + h * l], [x + w * (0.5 - k), y + h * l]], '#3f9068');
}

/** A road sign on its post: `mark` paints the picture on it. */
function sign(c: Ctx, x: number, y: number, w: number, h: number, col: string, mark: (cx: number, cy: number) => void): void {
  box(c, x + w * 0.45, y + h * 0.5, w * 0.1, h * 0.5, 3, CHROME);
  c.save();
  c.translate(x + w / 2, y + w * 0.5);
  c.rotate(Math.PI / 4);
  box(c, -w * 0.34, -w * 0.34, w * 0.68, w * 0.68, 12, col, 4);
  c.restore();
  mark(x + w / 2, y + w * 0.5);
}
/** A bend ahead. */
export const turnSign = (c: Ctx, x: number, y: number, w: number, h: number): void =>
  sign(c, x, y, w, h, '#ffcf45', (cx, cy) => {
    stroke(c, [[cx - 14, cy + 28], [cx - 14, cy - 2], [cx + 10, cy - 16]], INK, 11, false);
    poly(c, [[cx + 28, cy - 26], [cx + 12, cy - 34], [cx + 8, cy - 6]], INK, 0);
  });
/** An ice cream ahead, which matters more. */
export const coneSign = (c: Ctx, x: number, y: number, w: number, h: number): void =>
  sign(c, x, y, w, h, '#5aa7d6', (cx, cy) => {
    poly(c, [[cx - 17, cy], [cx + 17, cy], [cx, cy + 34]], '#f0b768', 3);
    ball(c, cx, cy - 10, 19, '#ffd3dd', 3);
    ball(c, cx + 2, cy - 31, 6, '#e2473c', 2.4);
  });
/** A hoarding with a sunny beach on it. */
export function board(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const k of [0.2, 0.74]) box(c, x + w * k, y + h * 0.5, 14, h * 0.5, 3, '#9a623a');
  box(c, x, y, w, h * 0.68, 10, CREAM, 4);
  c.save();
  rrPath(c, x + 10, y + 10, w - 20, h * 0.68 - 20, 6);
  c.clip();
  c.fillStyle = '#8fd6ee';
  c.fillRect(x, y, w, h);
  c.fillStyle = '#3f9fd0';
  c.fillRect(x, y + h * 0.36, w, h * 0.14);
  c.fillStyle = '#ffdf8f';
  c.fillRect(x, y + h * 0.48, w, h * 0.2);
  ball(c, x + w * 0.2, y + h * 0.2, 20, '#ffcf45', 0);
  stroke(c, [[x + w * 0.68, y + h * 0.58], [x + w * 0.72, y + h * 0.26]], '#9a623a', 8);
  for (const a of [-2.7, -2, -1.1, -0.3]) stroke(c, [[x + w * 0.72, y + h * 0.26], [x + w * 0.72 + Math.cos(a) * 36, y + h * 0.26 + Math.sin(a) * 20 + 6]], '#58a85a', 10);
  c.restore();
}
export function bale(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y + h * 0.1, w, h * 0.9, 34, '#e8b94e');
  for (const k of [0.3, 0.5, 0.7]) c.strokeRect(x + w * 0.3 - (w * k) / 4, y + h * 0.55 - (h * k) / 3, (w * k) / 2, (h * k) / 1.5);
}
/** A cow who has seen cars before. */
export function cow(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const k of [0.2, 0.32, 0.6, 0.72]) box(c, x + w * k, y + h * 0.66, 12, h * 0.34, 3, CREAM);
  oval(c, x + w * 0.46, y + h * 0.5, w * 0.34, h * 0.28, '#fff8ea');
  for (const [a, b, r] of [[0.34, 0.42, 15], [0.56, 0.56, 13]] as const) ball(c, x + w * a, y + h * b, r, '#7a4a3a', 0);
  ball(c, x + w * 0.82, y + h * 0.34, 22, '#fff8ea');
  oval(c, x + w * 0.87, y + h * 0.43, 15, 11, '#f5a9a4', 2.6);
  ball(c, x + w * 0.79, y + h * 0.3, 4, INK, 0);
  for (const d of [-1, 1]) stroke(c, [[x + w * 0.82 + d * 14, y + h * 0.2], [x + w * 0.82 + d * 18, y + h * 0.08]], '#e8d3a0', 6);
}

/** The steering wheel, from behind it. */
export function wheel(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = w / 2 - 16;
  const ring = (width: number, col: string): void => {
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.lineWidth = width;
    c.strokeStyle = col;
    c.stroke();
  };
  for (const a of [0.1, Math.PI - 0.1, Math.PI / 2]) stroke(c, [[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], '#6f82bd', 24);
  ring(31, INK);
  ring(23, '#ee7f57');
  c.setLineDash([26, 30]);
  ring(23, CREAM);
  c.setLineDash([]);
  oval(c, cx, cy, 40, 34, '#33426f');
  ball(c, cx, cy, 18, '#ffcf45');
}
/** The mirror, with a slice of sky and the back window in it. */
export function mirror(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.46, y, w * 0.08, h * 0.4, 4, CHROME);
  box(c, x, y + h * 0.18, w, h * 0.8, 30, '#33426f');
  rrPath(c, x + 12, y + h * 0.18 + 11, w - 24, h * 0.8 - 22, 20);
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#bfe4f4');
  g.addColorStop(0.6, '#ffe3bd');
  g.addColorStop(1, '#f4b8a6');
  c.fillStyle = g;
  c.fill();
  stroke(c, [[x + w * 0.2, y + h * 0.8], [x + w * 0.32, y + h * 0.38]], 'rgba(255,255,255,0.8)', 10, false);
}
/** The little cardboard pine on its string. Hangs by the top. */
export function freshener(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w / 2, y], [x + w / 2, y + h * 0.36]], CREAM, 4);
  for (const [t, l, k] of [[0.52, 0.86, 0.48], [0.4, 0.7, 0.4], [0.3, 0.52, 0.28]] as const)
    poly(c, [[x + w * 0.5, y + h * t], [x + w * (0.5 + k), y + h * l], [x + w * (0.5 - k), y + h * l]], '#ff8aa6', 3.6);
  box(c, x + w * 0.38, y + h * 0.84, w * 0.24, h * 0.14, 4, '#ff8aa6');
  ball(c, x + w * 0.5, y + h * 0.66, 12, '#ffcf45', 2.6);
}
export function visor(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 20, '#f3dcb4');
  box(c, x + w * 0.14, y + h * 0.34, w * 0.34, h * 0.42, 6, '#d8bd92', 2.6);
}
export function pillar(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = '#e9cfa6';
  c.fillRect(x, y, w, h);
  c.fillStyle = '#c9a77c';
  c.fillRect(x + w * 0.62, y, w * 0.38, h);
  c.fillStyle = INK;
  c.fillRect(x + w - 6, y, 6, h);
}
/** Two bars of light across the glass. */
export function glare(c: Ctx, x: number, y: number, w: number, h: number): void {
  glow(c, x + w * 0.5, y + h * 0.4, h * 0.5, '255,248,220', 0.25);
  c.fillStyle = 'rgba(255,255,255,0.2)';
  for (const [a, b] of [[0.34, 0.16], [0.58, 0.07]] as const) {
    c.beginPath();
    c.moveTo(x + w * (a + 0.18), y);
    c.lineTo(x + w * (a + b + 0.18), y);
    c.lineTo(x + w * (a + b - 0.18), y + h);
    c.lineTo(x + w * (a - 0.18), y + h);
    c.fill();
  }
}
