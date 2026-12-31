/** The Speedboat's own parts, painted at load onto the stage's sheet: her screen, dash and wheel, the seats, rails, flag, water skis and what lies on her deck. */

import { ball, box, glow, INK, oval, paint, poly, rrPath, stroke, type Ctx } from '../toyshop/toyDraw';

const PINK = '#ff5d92';
const CREAM = '#fff4e2';
const CHROME = '#c3ccda';
const WOOD = '#a85a34';

/** The raked windscreen: three panes in a chrome frame, the evening sky sliding down the glass. */
export function screen(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [t0, t1, b0, b1] = [x + w * 0.1, x + w * 0.9, x + 6, x + w - 6];
  const pane = (): void => {
    c.beginPath();
    c.moveTo(b0, y + h - 6);
    c.quadraticCurveTo(t0 - 10, y + h * 0.3, t0 + 14, y + 12);
    c.quadraticCurveTo(x + w / 2, y + 2, t1 - 14, y + 12);
    c.quadraticCurveTo(t1 + 10, y + h * 0.3, b1, y + h - 6);
    c.closePath();
  };
  pane();
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(196,236,255,0.6)');
  g.addColorStop(0.55, 'rgba(255,214,170,0.34)');
  g.addColorStop(1, 'rgba(120,196,220,0.5)');
  c.fillStyle = g;
  c.fill();
  c.save();
  pane();
  c.clip();
  c.fillStyle = 'rgba(255,255,255,0.4)';
  for (const [u, k] of [[0.14, 34], [0.24, 12], [0.63, 40], [0.74, 14]] as const) {
    c.beginPath();
    c.moveTo(x + w * u, y + h);
    c.lineTo(x + w * u + k, y + h);
    c.lineTo(x + w * u + k + 80, y);
    c.lineTo(x + w * u + 80, y);
    c.fill();
  }
  c.restore();
  for (const [wide, col] of [[17, INK], [10, CHROME], [3, '#ffffff']] as const) {
    c.lineWidth = wide;
    c.strokeStyle = col;
    c.lineJoin = 'round';
    pane();
    c.stroke();
    for (const u of [0.34, 0.66]) {
      c.beginPath();
      c.moveTo(x + w * u, y + h - 8);
      c.lineTo(x + w * (0.5 + (u - 0.5) * 0.8), y + 8);
      c.stroke();
    }
  }
}

/** The dash: a wooden panel in a white moulding, six dials with needles, a chart screen, switches, the radio. */
export function dash(c: Ctx, x: number, y: number, w: number, h: number): void {
  rrPath(c, x, y + h * 0.06, w, h * 0.94, 34);
  paint(c, x, y, w, h, CREAM, 5);
  box(c, x + 6, y + h * 0.74, w - 12, h * 0.13, 6, PINK, 0);
  box(c, x + w * 0.05, y + h * 0.18, w * 0.9, h * 0.52, 20, WOOD, 4);
  c.strokeStyle = 'rgba(255,214,160,0.3)';
  c.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(x + w * 0.08, y + h * (0.27 + i * 0.09));
    c.quadraticCurveTo(x + w * 0.5, y + h * (0.22 + i * 0.09 + 0.05 * (i % 2)), x + w * 0.92, y + h * (0.27 + i * 0.09));
    c.stroke();
  }
  const dial = (u: number, r: number, a: number, col: string): void => {
    const [cx, cy] = [x + w * u, y + h * 0.44];
    ball(c, cx, cy, r, CHROME, 4);
    c.fillStyle = '#23304e';
    c.beginPath();
    c.arc(cx, cy, r * 0.8, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#fff4d0';
    c.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const t = -2.4 + (i * 4.8) / 6;
      c.beginPath();
      c.moveTo(cx + Math.sin(t) * r * 0.56, cy - Math.cos(t) * r * 0.56);
      c.lineTo(cx + Math.sin(t) * r * 0.72, cy - Math.cos(t) * r * 0.72);
      c.stroke();
    }
    stroke(c, [[cx, cy], [cx + Math.sin(a) * r * 0.62, cy - Math.cos(a) * r * 0.62]], col, 5, false);
  };
  for (const [u, r, a] of [[0.12, 25, -0.6], [0.21, 25, 1.2], [0.6, 25, 0.4], [0.9, 25, 0.9]] as const) dial(u, r, a, '#ff8a5c');
  dial(0.71, 37, 1.7, '#ff4a5c');
  // The chart: a blue bay, a dotted course to the bridge.
  box(c, x + w * 0.3, y + h * 0.22, w * 0.2, h * 0.44, 10, '#2b3357', 4);
  box(c, x + w * 0.315, y + h * 0.27, w * 0.17, h * 0.34, 6, '#58d0d8', 0);
  poly(c, [[x + w * 0.315, y + h * 0.27], [x + w * 0.39, y + h * 0.27], [x + w * 0.35, y + h * 0.42], [x + w * 0.315, y + h * 0.46]], '#ffe09a', 0);
  c.fillStyle = '#ff4a5c';
  for (let i = 0; i < 5; i++) c.fillRect(x + w * (0.36 + i * 0.022), y + h * (0.56 - i * 0.045), 6, 6);
  for (let i = 0; i < 5; i++) ball(c, x + w * (0.53 + (i % 2) * 0.024), y + h * (0.28 + i * 0.075), 5, i % 2 ? '#ffd34a' : '#4fe08c', 2);
}

/** The steering wheel, three spokes and a pink boss. */
export function wheel(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy, r] = [x + w / 2, y + h / 2, w / 2 - 12];
  for (const a of [0, 2.1, -2.1]) stroke(c, [[cx, cy], [cx + Math.sin(a + Math.PI) * r, cy - Math.cos(a + Math.PI) * r]], CHROME, 13);
  for (const [wide, col] of [[25, INK], [18, '#2b3357'], [5, '#6f7fb8']] as const) {
    c.lineWidth = wide;
    c.strokeStyle = col;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.stroke();
  }
  for (const a of [-0.5, 0.5]) {
    c.lineWidth = 18;
    c.strokeStyle = CREAM;
    c.beginPath();
    c.arc(cx, cy, r, a - 0.2 - Math.PI / 2, a + 0.2 - Math.PI / 2);
    c.stroke();
  }
  ball(c, cx, cy, r * 0.3, PINK, 4);
}

/** A bucket seat from behind: quilted cream leather, a pink wing each side, a pocket with a map in it. */
export function seat(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.38, y + h * 0.84, w * 0.24, h * 0.14, 4, CHROME, 4);
  c.beginPath();
  c.moveTo(x + w * 0.16, y + h * 0.9);
  c.quadraticCurveTo(x - w * 0.02, y + h * 0.5, x + w * 0.12, y + h * 0.16);
  c.quadraticCurveTo(x + w * 0.5, y - h * 0.12, x + w * 0.88, y + h * 0.16);
  c.quadraticCurveTo(x + w * 1.02, y + h * 0.5, x + w * 0.84, y + h * 0.9);
  c.closePath();
  paint(c, x, y, w, h * 0.9, PINK, 5);
  rrPath(c, x + w * 0.22, y + h * 0.14, w * 0.56, h * 0.7, 26);
  paint(c, x + w * 0.22, y + h * 0.14, w * 0.56, h * 0.7, CREAM, 4);
  c.strokeStyle = 'rgba(190,140,120,0.7)';
  c.lineWidth = 3;
  for (const u of [0.36, 0.5, 0.64]) {
    c.beginPath();
    c.moveTo(x + w * u, y + h * 0.18);
    c.lineTo(x + w * u, y + h * 0.5);
    c.stroke();
  }
  poly(c, [[x + w * 0.42, y + h * 0.5], [x + w * 0.62, y + h * 0.44], [x + w * 0.66, y + h * 0.6], [x + w * 0.44, y + h * 0.62]], '#9fdce6', 3);
  box(c, x + w * 0.29, y + h * 0.56, w * 0.42, h * 0.22, 10, '#f2dcc4', 4);
}

/** Her throttle: a chrome box, a red-knobbed lever thrown right forward. */
export function lever(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.14, y + h * 0.62, w * 0.72, h * 0.36, 10, CHROME, 4);
  stroke(c, [[x + w * 0.5, y + h * 0.74], [x + w * 0.62, y + h * 0.24]], '#eef3fa', 10);
  ball(c, x + w * 0.63, y + h * 0.16, 15, '#ff4a5c', 4);
}

/** Her edge: a white moulding, a pink line, a dark rubber strake along its foot, a shine along its top. */
export function gunwale(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [k0, k1, col] of [[0, 0.1, INK], [0.1, 0.56, '#fff8ec'], [0.56, 0.72, PINK], [0.72, 0.8, '#fff8ec'], [0.8, 1, '#2b3357']] as const) {
    c.fillStyle = col;
    c.fillRect(x, y + h * k0, w, h * (k1 - k0) + 1);
  }
  c.fillStyle = '#ffd9a0';
  c.fillRect(x, y + h * 0.13, w, h * 0.09);
}

/** A chrome grab rail on four stanchions. */
export function rail(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const u of [0.015, 0.33, 0.66, 0.985]) stroke(c, [[x + w * u, y + 14], [x + w * u, y + h]], CHROME, 8);
  stroke(c, [[x - 8, y + 13], [x + w + 8, y + 13]], CHROME, 11);
  stroke(c, [[x - 8, y + 11], [x + w + 8, y + 11]], '#ffffff', 3, false);
}

/** The flag of the painted boat: pink with an orange band. It is hung in pieces, so it reaches its box's sides. */
export function flag(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + 2, y + 4, w - 6, h - 8, 4, '#ff6fa4', 4);
  c.fillStyle = '#ffa53c';
  c.fillRect(x + 4, y + h * 0.36, w - 10, h * 0.28);
}

export function pole(c: Ctx, x: number, y: number, w: number, h: number): void {
  stroke(c, [[x + w / 2, y + 8], [x + w / 2, y + h - 4]], CHROME, 6);
  ball(c, x + w / 2, y + 6, 6, '#ffc93c', 2);
}

/** A pair of water skis stood on end and strapped to the rail. */
export function skis(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [u, col, band] of [[0.28, '#ffc93c', PINK], [0.7, '#3fc0b4', CREAM]] as const) {
    const cx = x + w * u;
    c.beginPath();
    c.moveTo(cx - 21, y + h - 2);
    c.lineTo(cx - 23, y + 40);
    c.quadraticCurveTo(cx, y - 26, cx + 23, y + 40);
    c.lineTo(cx + 21, y + h - 2);
    c.closePath();
    paint(c, cx - 23, y, 46, h, col, 5);
    box(c, cx - 21, y + h * 0.2, 42, 16, 0, band, 0);
    box(c, cx - 21, y + h * 0.27, 42, 7, 0, band, 0);
    box(c, cx - 17, y + h * 0.56, 34, 36, 10, '#2b3357', 4);
  }
  box(c, x + 2, y + h * 0.44, w - 4, 14, 5, '#d8b477', 3.4);
}

/** A mooring rope laid down in a coil. */
export function rope(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy] = [x + w * 0.44, y + h * 0.5];
  stroke(c, [[cx + w * 0.3, cy + h * 0.2], [x + w * 0.88, y + h * 0.86], [x + w - 6, y + h * 0.7]], '#f0dcae', 8);
  for (const k of [1, 0.74, 0.48]) {
    c.beginPath();
    c.ellipse(cx, cy, w * 0.36 * k, h * 0.38 * k, 0, 0, Math.PI * 2);
    for (const [wide, col] of [[14, INK], [9, '#f0dcae']] as const) {
      c.lineWidth = wide;
      c.strokeStyle = col;
      c.stroke();
    }
    c.setLineDash([3, 8]);
    c.lineWidth = 7;
    c.strokeStyle = 'rgba(170,120,70,0.6)';
    c.stroke();
    c.setLineDash([]);
  }
}

/** The engine hatch, let into the deck: a white frame, louvres, a chrome ring to lift it by. */
export function hatch(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x, y, w, h, 16, '#fff4e2', 4);
  box(c, x + 12, y + 11, w - 24, h - 22, 9, '#e2a070', 3.4);
  for (let i = 0; i < 4; i++) box(c, x + 26, y + h * (0.2 + i * 0.13), w - 52, 7, 3, '#6e4640', 0);
  glow(c, x + w * 0.5, y + h * 0.82, 20, '255,255,255', 0.35);
  oval(c, x + w * 0.5, y + h * 0.82, 17, 8, CHROME, 3.4);
}

/** A chrome cleat, seen from above. */
export function cleat(c: Ctx, x: number, y: number, w: number, h: number): void {
  box(c, x + w * 0.28, y + h * 0.2, w * 0.44, h * 0.6, 7, '#8f9ab2', 3.4);
  stroke(c, [[x + 14, y + h * 0.5], [x + w - 14, y + h * 0.5]], CHROME, 13);
}
