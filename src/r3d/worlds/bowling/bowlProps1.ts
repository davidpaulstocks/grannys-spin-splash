/** The Bowling Alley's back wall, painted: the masking panels over the pits, a pit, the scoreboard, a post, the lane's boards and the neon. */

import { INK, box, oval, poly, rrPath, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

const CREAM = '#f7ecd6';
const PINK = '#ff7fae';
const MINT = '#8fe3c4';
const GOLD = '#ffcf4a';

const star = (c: Ctx, x: number, y: number, r: number, col: string, points = 8, inner = 0.3): void => {
  c.beginPath();
  for (let k = 0; k < points * 2; k++) {
    const a = (Math.PI * k) / points - Math.PI / 2;
    const q = k % 2 ? r * inner : r * (k % 4 ? 0.72 : 1);
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
  c.fillStyle = col;
  c.fill();
};

/** One pin's outline in a box `w` by `h` from (x, y). */
export function pinPath(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  const p = (dx: number, dy: number): [number, number] => [m + (dx * w) / 2, y + dy * h];
  c.beginPath();
  c.moveTo(...p(0, 0));
  c.bezierCurveTo(...p(0.5, 0), ...p(0.62, 0.1), ...p(0.5, 0.2));
  c.bezierCurveTo(...p(0.36, 0.3), ...p(0.4, 0.36), ...p(0.66, 0.5));
  c.bezierCurveTo(...p(1.02, 0.66), ...p(0.98, 0.84), ...p(0.56, 1));
  c.lineTo(...p(-0.56, 1));
  c.bezierCurveTo(...p(-0.98, 0.84), ...p(-1.02, 0.66), ...p(-0.66, 0.5));
  c.bezierCurveTo(...p(-0.4, 0.36), ...p(-0.36, 0.3), ...p(-0.5, 0.2));
  c.bezierCurveTo(...p(-0.62, 0.1), ...p(-0.5, 0), ...p(0, 0));
  c.closePath();
}

/** A standing pin: cream, two red bands round the neck, a lit left side. */
export function pin(c: Ctx, x: number, y: number, w: number, h: number, line = 4): void {
  pinPath(c, x, y, w, h);
  c.save();
  const g = c.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#fffdf4');
  g.addColorStop(0.5, CREAM);
  g.addColorStop(1, '#c9b6ae');
  c.fillStyle = g;
  c.fill();
  c.clip();
  c.fillStyle = '#e2475e';
  c.fillRect(x, y + h * 0.235, w, h * 0.042);
  c.fillRect(x, y + h * 0.31, w, h * 0.042);
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.beginPath();
  c.ellipse(x + w * 0.3, y + h * 0.66, w * 0.07, h * 0.12, 0.12, 0, 7);
  c.fill();
  c.restore();
  pinPath(c, x, y, w, h);
  c.lineWidth = line;
  c.strokeStyle = INK;
  c.lineJoin = 'round';
  c.stroke();
}

/** A masking panel: a painted board with an oval of its own colour, a pin or a ball and starbursts. */
export function mask(c: Ctx, x: number, y: number, w: number, h: number, look: 0 | 1 | 2): void {
  const base = ['#f3d9b1', '#ef9d8f', '#a8d8cf'][look] as string;
  const oval_ = ['#e8697f', '#fbe6bf', '#f7c95c'][look] as string;
  box(c, x, y, w, h, 6, base, 4);
  c.save();
  rrPath(c, x + 3, y + 3, w - 6, h - 6, 4);
  c.clip();
  // A slanted wedge of colour, as such boards were painted.
  c.fillStyle = 'rgba(255,255,255,0.28)';
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x + w * 0.34, y);
  c.lineTo(x + w * 0.52, y);
  c.lineTo(x + w * 0.16, y + h);
  c.fill();
  oval(c, x + w * 0.5, y + h * 0.52, w * 0.31, h * 0.33, oval_, 3.4);
  if (look === 1) {
    c.fillStyle = '#2d6f8e';
    c.beginPath();
    c.arc(x + w * 0.5, y + h * 0.52, h * 0.22, 0, 7);
    c.fill();
    c.fillStyle = '#173f56';
    for (const [a, b] of [[-0.06, -0.09], [0.05, -0.1], [0, 0]] as const) {
      c.beginPath();
      c.arc(x + w * 0.5 + a * h, y + h * 0.5 + b * h, h * 0.03, 0, 7);
      c.fill();
    }
  } else {
    for (const [dx, t] of [[-0.09, -0.22], [0.09, 0.22], [0, 0]] as const) {
      c.save();
      c.translate(x + w * (0.5 + dx), y + h * 0.52);
      c.rotate(t);
      pin(c, -h * 0.085, -h * 0.24, h * 0.17, h * 0.48, 2.4);
      c.restore();
    }
  }
  star(c, x + w * 0.1, y + h * 0.3, h * 0.16, '#fff7dc');
  star(c, x + w * 0.9, y + h * 0.68, h * 0.18, '#fff7dc');
  star(c, x + w * 0.87, y + h * 0.24, h * 0.09, oval_);
  // The lamp strip along its foot.
  c.fillStyle = '#fff3c4';
  c.fillRect(x, y + h - 14, w, 9);
  c.restore();
  c.fillStyle = INK;
  c.fillRect(x + 2, y + h - 17, w - 4, 3);
}

/** The dark of a pit, lit from the strip over it. */
export function pit(c: Ctx, x: number, y: number, w: number, h: number): void {
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#7a4f78');
  g.addColorStop(0.4, '#40305e');
  g.addColorStop(1, '#241f45');
  c.fillStyle = g;
  c.fillRect(x - 6, y - 6, w + 12, h + 12);
  c.strokeStyle = 'rgba(255,220,190,0.16)';
  c.lineWidth = 3;
  for (let i = 1; i < 9; i++) {
    c.beginPath();
    c.moveTo(x + (i * w) / 9, y);
    c.lineTo(x + (i * w) / 9, y + h);
    c.stroke();
  }
  // The shine of the pin deck on its floor.
  const f = c.createLinearGradient(0, y + h * 0.78, 0, y + h);
  f.addColorStop(0, 'rgba(255,196,120,0)');
  f.addColorStop(1, 'rgba(255,196,120,0.55)');
  c.fillStyle = f;
  c.fillRect(x - 6, y + h * 0.78, w + 12, h * 0.22 + 6);
}

/** The scoreboard: a dark screen with three frames of strikes and spares (marks, no words). */
export function monitor(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 14, '#e8697f', 4);
  box(c, x + 14, y + 14, w - 28, h - 34, 8, '#23314f', 3);
  const cw = (w - 44) / 4;
  for (let i = 0; i < 4; i++) {
    const cx = x + 22 + i * cw;
    c.strokeStyle = 'rgba(160,230,220,0.6)';
    c.lineWidth = 2;
    c.strokeRect(cx + 2, y + 24, cw - 5, h - 56);
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.strokeStyle = [PINK, GOLD, MINT, PINK][i] as string;
    c.beginPath();
    c.moveTo(cx + cw * 0.75, y + 36);
    c.lineTo(cx + cw * 0.25, y + h - 48);
    if (i !== 1) {
      c.moveTo(cx + cw * 0.25, y + 36);
      c.lineTo(cx + cw * 0.75, y + h - 48);
    }
    c.stroke();
  }
}

/** A timber post on its grey shoe, lit from the lane's side. */
export function post(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y - 6, w, h - 54, 0, '#b9835a', 4);
  const r = seeded(21);
  c.strokeStyle = 'rgba(90,48,30,0.35)';
  c.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const gx = x + 18 + r() * (w - 36);
    c.beginPath();
    c.moveTo(gx, y + 4);
    c.bezierCurveTo(gx + 6, y + h * 0.3, gx - 6, y + h * 0.6, gx, y + h - 64);
    c.stroke();
  }
  c.fillStyle = 'rgba(255,236,200,0.4)';
  c.fillRect(x + 12, y + 2, 8, h - 66);
  box(c, x, y + h - 70, w, 70, 6, '#5a6480', 4);
}

/** A lane's boards seen lying down: `x` runs from the pins (left) to the foul line, with the seven arrows and the dots, and the pins' shine at the far end. */
export function lane(c: Ctx, x: number, y: number, w: number, h: number): void {
  const n = 13;
  const r = seeded(33);
  c.save();
  c.beginPath();
  c.rect(x - 6, y - 6, w + 12, h + 12);
  c.clip();
  for (let i = 0; i < n; i++) {
    c.fillStyle = shade('#f2c684', 0.93 + r() * 0.16);
    c.fillRect(x - 6, y - 6 + (i * (h + 12)) / n, w + 12, (h + 12) / n + 1);
    c.fillStyle = 'rgba(120,66,30,0.4)';
    c.fillRect(x - 6, y - 6 + (i * (h + 12)) / n, w + 12, 1.3);
    c.fillStyle = 'rgba(110,60,30,0.45)';
    for (let k = 0; k < 3; k++) c.fillRect(x + r() * w, y - 6 + (i * (h + 12)) / n, 2, (h + 12) / n);
  }
  c.fillStyle = '#a5443f';
  for (let i = 0; i < 7; i++) {
    const cy = y + h * (0.14 + i * 0.12);
    const cx = x + w * (0.7 - (3 - Math.abs(3 - i)) * 0.028);
    c.beginPath();
    c.moveTo(cx - 22, cy);
    c.lineTo(cx + 8, cy - 5.5);
    c.lineTo(cx + 2, cy);
    c.lineTo(cx + 8, cy + 5.5);
    c.fill();
  }
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.arc(x + w * 0.87, y + h * (0.2 + i * 0.12), 3, 0, 7);
    c.fill();
  }
  // The oil's long shine down the middle, and the lit pins at the far end.
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0.2, 'rgba(255,255,255,0)');
  g.addColorStop(0.45, 'rgba(255,250,228,0.5)');
  g.addColorStop(0.7, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(x - 6, y, w + 12, h);
  const p = c.createLinearGradient(x, 0, x + w * 0.3, 0);
  p.addColorStop(0, 'rgba(255,214,206,0.85)');
  p.addColorStop(1, 'rgba(255,214,206,0)');
  c.fillStyle = p;
  c.fillRect(x - 6, y - 6, w * 0.3, h + 12);
  c.restore();
}

/** A lit tube along a path: a wide soft glow, the colour, and a white heart. */
function tube(c: Ctx, trace: () => void, col: string, wide: number): void {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const [w, a] of [[5.2, 0.12], [3.6, 0.18], [2.4, 0.3]] as const) {
    trace();
    c.globalAlpha = a;
    c.strokeStyle = col;
    c.lineWidth = wide * w;
    c.stroke();
  }
  c.globalAlpha = 1;
  trace();
  c.lineWidth = wide * 1.35;
  c.strokeStyle = col;
  c.stroke();
  trace();
  c.lineWidth = wide * 0.5;
  c.strokeStyle = '#fffbee';
  c.stroke();
  c.restore();
}

/** The big sign over the lanes: a pink pin struck by a mint ball, inside a gold atomic ring with rays. */
export function sign(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  const q = y + h / 2;
  oval(c, m, q, w * 0.36, h * 0.36, '#214a63', 4);
  tube(c, () => { c.beginPath(); c.arc(m, q, w * 0.36, 0, 7); }, GOLD, 6);
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    const r1 = w * (i % 2 ? 0.44 : 0.46);
    tube(c, () => {
      c.beginPath();
      c.moveTo(m + Math.cos(a) * w * 0.405, q + Math.sin(a) * w * 0.405);
      c.lineTo(m + Math.cos(a) * r1, q + Math.sin(a) * r1);
    }, i % 2 ? PINK : GOLD, 4);
  }
  c.save();
  c.translate(m - w * 0.07, q);
  c.rotate(-0.16);
  tube(c, () => pinPath(c, -w * 0.1, -h * 0.27, w * 0.2, h * 0.54), PINK, 6);
  tube(c, () => { c.beginPath(); c.moveTo(-w * 0.045, -h * 0.13); c.lineTo(w * 0.045, -h * 0.13); }, PINK, 4);
  c.restore();
  tube(c, () => { c.beginPath(); c.arc(m + w * 0.15, q + h * 0.12, w * 0.1, 0, 7); }, MINT, 6);
  for (const [a, b] of [[0.13, 0.08], [0.17, 0.075], [0.155, 0.115]] as const) {
    c.fillStyle = '#e9fff6';
    c.beginPath();
    c.arc(m + w * a, q + h * b, 4.4, 0, 7);
    c.fill();
  }
}

/** A neon boomerang. */
export function boomerang(c: Ctx, x: number, y: number, w: number, h: number, col: string, flip: boolean): void {
  const p = (u: number, v: number): [number, number] => [x + w * (flip ? 1 - u : u), y + h * v];
  tube(c, () => {
    c.beginPath();
    c.moveTo(...p(0.24, 0.16));
    c.quadraticCurveTo(...p(0.98, 0.36), ...p(0.62, 0.86));
    c.quadraticCurveTo(...p(0.46, 0.9), ...p(0.48, 0.74));
    c.quadraticCurveTo(...p(0.6, 0.44), ...p(0.22, 0.32));
    c.quadraticCurveTo(...p(0.12, 0.22), ...p(0.24, 0.16));
  }, col, 5);
}

/** A neon starburst with a ball at each long ray's tip. */
export function burst(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  const q = y + h / 2;
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * i) / 4;
    const r = w * (i % 2 ? 0.24 : 0.36);
    tube(c, () => { c.beginPath(); c.moveTo(m + Math.cos(a) * w * 0.07, q + Math.sin(a) * w * 0.07); c.lineTo(m + Math.cos(a) * r, q + Math.sin(a) * r); }, i % 2 ? GOLD : PINK, 4.4);
  }
}

/** A neon diamond in a diamond. */
export function diamond(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [k, col] of [[0.4, MINT], [0.2, GOLD]] as const)
    tube(c, () => {
      c.beginPath();
      c.moveTo(x + w / 2, y + h * (0.5 - k));
      c.lineTo(x + w * (0.5 + k * 0.8), y + h / 2);
      c.lineTo(x + w / 2, y + h * (0.5 + k));
      c.lineTo(x + w * (0.5 - k * 0.8), y + h / 2);
      c.closePath();
    }, col, 4.4);
}

/** A hanging lamp: cord, brass cap, a coral shade and its warm light. */
export function lamp(c: Ctx, x: number, y: number, w: number, h: number): void {
  const m = x + w / 2;
  stroke(c, [[m, y], [m, y + h * 0.5]], '#5a6480', 4);
  const g = c.createRadialGradient(m, y + h * 0.84, 4, m, y + h * 0.84, w * 0.5);
  g.addColorStop(0, 'rgba(255,232,168,0.95)');
  g.addColorStop(1, 'rgba(255,214,140,0)');
  c.fillStyle = g;
  c.fillRect(x, y + h * 0.5, w, h * 0.5);
  poly(c, [[m - w * 0.1, y + h * 0.48], [m + w * 0.1, y + h * 0.48], [m + w * 0.38, y + h * 0.76], [m - w * 0.38, y + h * 0.76]], '#ff8d6e', 4);
  oval(c, m, y + h * 0.77, w * 0.36, h * 0.045, '#fff3c4', 3);
}
