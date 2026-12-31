/** The Desert's painted things: the great stone head, pots, the camp, lanterns, a signpost, the sun, a camel (canvas, at load). */

import { ball, box, glow, INK, oval, paint, poly, shade, stroke, type Ctx } from '../toyshop/toyDraw';

type P = readonly [number, number];

/** The top of a giant stone king, asleep up to his chin in the sand: striped headcloth, a chipped nose, a smile. */
export function head(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const [stone, deep] = ['#e2a87c', '#c98668'];
  poly(c, [[x + 6, y + h * 0.98], [x + w * 0.1, y + h * 0.5], [x + w * 0.2, y + h * 0.18], [cx, y + h * 0.04], [x + w * 0.8, y + h * 0.18], [x + w * 0.9, y + h * 0.5], [x + w - 6, y + h * 0.98]], deep, 4);
  c.save();
  c.clip();
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 ? 'rgba(84,186,180,0.55)' : 'rgba(255,214,150,0.55)';
    c.fillRect(x, y + h * (0.06 + i * 0.105), w, h * 0.052);
  }
  c.fillStyle = 'rgba(110,50,96,0.28)';
  c.fillRect(cx + w * 0.3, y, w * 0.3, h);
  c.restore();
  c.beginPath();
  c.ellipse(cx, y + h * 0.58, w * 0.3, h * 0.37, 0, 0, Math.PI * 2);
  paint(c, x + w * 0.2, y + h * 0.2, w * 0.6, h * 0.76, stone, 4);
  box(c, cx - w * 0.3, y + h * 0.2, w * 0.6, h * 0.085, 6, '#ffc45c', 3.4);
  poly(c, [[cx - 9, y + h * 0.23], [cx, y + h * 0.05], [cx + 9, y + h * 0.23]], '#4cc0b6', 3);
  c.lineCap = 'round';
  for (const s of [-1, 1]) {
    // Shut eyes with long painted corners.
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.beginPath();
    c.arc(cx + s * w * 0.13, y + h * 0.45, w * 0.07, 0.25, Math.PI - 0.25);
    c.stroke();
    c.beginPath();
    c.moveTo(cx + s * w * 0.19, y + h * 0.48);
    c.lineTo(cx + s * w * 0.26, y + h * 0.5);
    c.stroke();
    c.strokeStyle = '#a4604e';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(cx + s * w * 0.06, y + h * 0.4);
    c.quadraticCurveTo(cx + s * w * 0.13, y + h * 0.345, cx + s * w * 0.22, y + h * 0.385);
    c.stroke();
  }
  poly(c, [[cx - 9, y + h * 0.48], [cx + 7, y + h * 0.48], [cx + 15, y + h * 0.63], [cx + 3, y + h * 0.66], [cx - 5, y + h * 0.63], [cx - 17, y + h * 0.65]], '#d6966e', 3);
  c.strokeStyle = INK;
  c.lineWidth = 4.4;
  c.beginPath();
  c.arc(cx, y + h * 0.69, w * 0.1, 0.35, Math.PI - 0.35);
  c.stroke();
  for (const pts of [[[0.24, 0.62], [0.17, 0.68], [0.2, 0.74]], [[-0.2, 0.3], [-0.14, 0.36], [-0.17, 0.4]]] as const) {
    c.strokeStyle = 'rgba(110,56,60,0.7)';
    c.lineWidth = 3;
    c.beginPath();
    for (const [px, py] of pts) c.lineTo(cx + px * w, y + py * h);
    c.stroke();
  }
  drift(c, x, y + h * 0.86, w, h * 0.14);
}

/** Sand drifted against a thing's foot. */
function drift(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x, y + h);
  c.quadraticCurveTo(x + w * 0.1, y + h * 0.2, x + w * 0.3, y + h * 0.35);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.7, x + w * 0.72, y + h * 0.3);
  c.quadraticCurveTo(x + w * 0.92, y, x + w, y + h);
  c.closePath();
  const g = c.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#ffd3a4');
  g.addColorStop(1, '#dc9c8a');
  c.fillStyle = g;
  c.fill();
}

const jar = (c: Ctx, cx: number, foot: number, w: number, h: number, col: string, band: string): void => {
  const path = (): void => {
    c.beginPath();
    c.moveTo(cx - w * 0.2, foot);
    c.bezierCurveTo(cx - w * 0.7, foot - h * 0.36, cx - w * 0.52, foot - h * 0.76, cx - w * 0.2, foot - h * 0.82);
    c.lineTo(cx - w * 0.26, foot - h * 0.98);
    c.lineTo(cx + w * 0.26, foot - h * 0.98);
    c.lineTo(cx + w * 0.2, foot - h * 0.82);
    c.bezierCurveTo(cx + w * 0.52, foot - h * 0.76, cx + w * 0.7, foot - h * 0.36, cx + w * 0.2, foot);
    c.closePath();
  };
  for (const s of [-1, 1]) {
    c.lineWidth = 11;
    c.strokeStyle = INK;
    c.beginPath();
    c.ellipse(cx + s * w * 0.34, foot - h * 0.78, w * 0.14, h * 0.13, 0, 0, Math.PI * 2);
    c.stroke();
    c.lineWidth = 5;
    c.strokeStyle = shade(col, 0.9);
    c.stroke();
  }
  path();
  paint(c, cx - w / 2, foot - h, w, h, col, 0);
  c.save();
  c.clip();
  c.fillStyle = band;
  c.fillRect(cx - w, foot - h * 0.62, w * 2, h * 0.09);
  c.fillRect(cx - w, foot - h * 0.36, w * 2, h * 0.05);
  c.strokeStyle = 'rgba(255,240,206,0.9)';
  c.lineWidth = 3.4;
  c.beginPath();
  for (let i = -8; i <= 8; i++) c.lineTo(cx + (i * w) / 14, foot - h * (i % 2 ? 0.43 : 0.5));
  c.stroke();
  c.fillStyle = 'rgba(255,248,220,0.5)';
  c.beginPath();
  c.ellipse(cx - w * 0.28, foot - h * 0.52, w * 0.06, h * 0.17, 0.2, 0, Math.PI * 2);
  c.fill();
  c.restore();
  path();
  c.lineWidth = 3.6;
  c.strokeStyle = INK;
  c.stroke();
  oval(c, cx, foot - h * 0.98, w * 0.29, h * 0.05, shade(col, 0.6), 3.2);
};

export function pots(c: Ctx, x: number, y: number, w: number, h: number): void {
  jar(c, x + w * 0.32, y + h * 0.94, w * 0.5, h * 0.92, '#e2794e', '#38b6ac');
  jar(c, x + w * 0.76, y + h * 0.97, w * 0.38, h * 0.62, '#f0b45c', '#d9535e');
  jar(c, x + w * 0.55, y + h, w * 0.26, h * 0.36, '#4cb8b0', '#ffd46a');
}

/** A little camp: a rolled rug, cushions, a brass teapot over nothing hotter than the sand. */
export function camp(c: Ctx, x: number, y: number, w: number, h: number): void {
  oval(c, x + w * 0.5, y + h * 0.84, w * 0.48, h * 0.14, '#d5505e', 3.4);
  oval(c, x + w * 0.5, y + h * 0.83, w * 0.4, h * 0.1, '#ffc766', 0);
  oval(c, x + w * 0.5, y + h * 0.83, w * 0.33, h * 0.075, '#2fa9a2', 0);
  for (const [k, col] of [[0.2, '#38b6ac'], [0.36, '#ff8ab0']] as const) {
    c.beginPath();
    c.ellipse(x + w * k, y + h * 0.6, w * 0.11, h * 0.19, k > 0.3 ? 0.3 : -0.25, 0, Math.PI * 2);
    paint(c, x + w * (k - 0.1), y + h * 0.4, w * 0.2, h * 0.4, col);
    ball(c, x + w * k, y + h * 0.6, 5, '#ffd46a', 2.4);
  }
  const [tx, ty] = [x + w * 0.7, y + h * 0.5];
  stroke(c, [[tx - w * 0.08, ty + 8], [tx - w * 0.16, ty - 2], [tx - w * 0.18, ty - 16]], '#f5b53e', 8);
  stroke(c, [[tx + w * 0.07, ty - 14], [tx + w * 0.15, ty - 10], [tx + w * 0.13, ty + 14], [tx + w * 0.07, ty + 16]], '#d9902c', 6);
  oval(c, tx, ty + 4, w * 0.1, h * 0.22, '#ffc93c');
  poly(c, [[tx - w * 0.06, ty - h * 0.14], [tx, ty - h * 0.36], [tx + w * 0.06, ty - h * 0.14]], '#ffc93c');
  ball(c, tx, ty - h * 0.38, 5, '#ff6b7c', 2.4);
  for (const k of [0.54, 0.88]) poly(c, [[x + w * k - 9, y + h * 0.68], [x + w * k + 9, y + h * 0.68], [x + w * k + 6, y + h * 0.82], [x + w * k - 6, y + h * 0.82]], '#8fdcd2', 2.6);
}

/** A string of brass and glass lanterns. */
export function lanterns(c: Ctx, x: number, y: number, w: number, h: number): void {
  const at = (t: number): P => [x + w * t, y + 5 + Math.sin(t * Math.PI) * h * 0.3];
  c.strokeStyle = INK;
  c.lineWidth = 4;
  c.beginPath();
  for (let i = 0; i <= 24; i++) c.lineTo(...at(i / 24));
  c.stroke();
  const cols = ['#ff6f8a', '#ffc648', '#3fc1b6', '#ff8d4a', '#b07cf0'];
  for (let i = 0; i < 5; i++) {
    const [px, py] = at((i + 0.5) / 5);
    const col = cols[i] ?? '#ffc648';
    glow(c, px, py + 34, 40, '255,220,140', 0.7);
    poly(c, [[px - 7, py + 12], [px, py], [px + 7, py + 12]], '#e09a34', 2.4);
    poly(c, [[px - 15, py + 14], [px + 15, py + 14], [px + 18, py + 36], [px, py + 58], [px - 18, py + 36]], col, 3);
    c.fillStyle = 'rgba(255,250,220,0.8)';
    c.beginPath();
    c.ellipse(px - 3, py + 30, 6, 11, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/** A crooked signpost: one arm shows a palm and one a sun (nobody needs to read). */
export function sign(c: Ctx, x: number, y: number, w: number, h: number): void {
  poly(c, [[x + w * 0.42, y + h], [x + w * 0.56, y + h], [x + w * 0.52, y + 4], [x + w * 0.42, y + 4]], '#b0734a');
  poly(c, [[x + 6, y + h * 0.12], [x + w * 0.76, y + h * 0.1], [x + w - 4, y + h * 0.23], [x + w * 0.76, y + h * 0.36], [x + 8, y + h * 0.34]], '#ffd08a');
  poly(c, [[x + w - 8, y + h * 0.42], [x + w * 0.26, y + h * 0.43], [x + 4, y + h * 0.54], [x + w * 0.26, y + h * 0.65], [x + w - 6, y + h * 0.63]], '#5cc4ba');
  ball(c, x + w * 0.42, y + h * 0.23, h * 0.07, '#ff8a4c', 2.6);
  stroke(c, [[x + w * 0.56, y + h * 0.61], [x + w * 0.6, y + h * 0.5]], '#b0734a', 4);
  for (const [dx, dy] of [[-17, 4], [-11, -8], [11, -8], [17, 4]] as const) stroke(c, [[x + w * 0.6, y + h * 0.5], [x + w * 0.6 + dx, y + h * 0.5 + dy]], '#2f8f58', 4);
  drift(c, x + w * 0.1, y + h * 0.9, w * 0.8, h * 0.1);
}

/** The sun, near enough to the dunes to touch: a soft halo and a disc that ripples at its foot. */
export function sun(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, cy] = [x + w / 2, y + h / 2];
  glow(c, cx, cy, w / 2, '255,196,120', 0.95);
  const g = c.createLinearGradient(0, cy - w * 0.3, 0, cy + w * 0.3);
  g.addColorStop(0, '#fff3b8');
  g.addColorStop(0.55, '#ffc65c');
  g.addColorStop(1, '#ff7e62');
  c.fillStyle = g;
  c.beginPath();
  c.arc(cx, cy, w * 0.29, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255,180,140,0.85)';
  for (const [k, t] of [[0.1, 4], [0.155, 6], [0.21, 8]] as const) c.fillRect(cx - w * 0.3, cy + h * k, w * 0.6, t);
}

/** One camel of the caravan, seen far off against the light, `step` 0 or 1 of its walk. */
export function camel(c: Ctx, x: number, y: number, w: number, h: number, step: number, cloth: string): void {
  const col = '#a45a62';
  const leg = (at: number, swing: number): void => stroke(c, [[x + w * at, y + h * 0.56], [x + w * (at + swing * 0.5), y + h * 0.78], [x + w * (at + swing), y + h * 0.98]], col, 9, false);
  const k = step ? 1 : -1;
  for (const [at, s] of [[0.26, 0.07], [0.34, -0.06], [0.62, 0.06], [0.7, -0.07]] as const) leg(at, s * k);
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x + w * 0.48, y + h * 0.5, w * 0.27, h * 0.14, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(x + w * 0.46, y + h * 0.38, w * 0.13, h * 0.16, 0, 0, Math.PI * 2);
  c.fill();
  stroke(c, [[x + w * 0.7, y + h * 0.48], [x + w * 0.82, y + h * 0.46], [x + w * 0.85, y + h * 0.24]], col, 14, false);
  stroke(c, [[x + w * 0.85, y + h * 0.2], [x + w * 0.95, y + h * 0.23]], col, 13, false);
  stroke(c, [[x + w * 0.21, y + h * 0.46], [x + w * 0.15, y + h * 0.62]], col, 4, false);
  poly(c, [[x + w * 0.32, y + h * 0.36], [x + w * 0.6, y + h * 0.36], [x + w * 0.63, y + h * 0.58], [x + w * 0.3, y + h * 0.58]], cloth, 0);
  // The rider, wrapped up against the sand.
  poly(c, [[x + w * 0.37, y + h * 0.36], [x + w * 0.46, y + h * 0.08], [x + w * 0.56, y + h * 0.36]], '#ffe9c8', 0);
  ball(c, x + w * 0.465, y + h * 0.1, w * 0.045, '#ffe9c8', 0);
}
