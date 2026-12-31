/** What grows and lives on the reef, painted at load onto the stage's sheet: corals, kelp, sea grass, shells. */

import { INK, oval, paint, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

type Pt = readonly [number, number];

/** A branch that forks as it climbs. */
function branch(c: Ctx, x: number, y: number, a: number, l: number, w: number, n: number, out: [readonly Pt[], number][], r: () => number): void {
  const e: Pt = [x + Math.sin(a) * l, y - Math.cos(a) * l];
  const m: Pt = [(x + e[0]) / 2 + (r() - 0.5) * l * 0.16, (y + e[1]) / 2];
  out.push([[[x, y], m, e], w]);
  if (n <= 0) return;
  const k = n > 1 && r() < 0.4 ? 3 : 2;
  for (let i = 0; i < k; i++) branch(c, e[0], e[1], a * 0.7 + (i / (k - 1) - 0.5) * 1.15 + (r() - 0.5) * 0.2, l * (0.66 + r() * 0.16), w * 0.74, n - 1, out, r);
}

/** Pink stag coral: fat forking fingers with pale tips. */
export function coralBranch(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(7);
  const all: [readonly Pt[], number][] = [];
  for (const a of [-0.62, -0.12, 0.4, 0.82]) branch(c, x + w * (0.5 + a * 0.1), y + h * 0.98, a, h * 0.33, w * 0.105, 2, all, r);
  for (const [p, k] of all) stroke(c, p, INK, k + 7, false);
  for (const [p, k] of all) stroke(c, p, '#ff6fa6', k, false);
  for (const [p, k] of all) {
    stroke(c, p.map(([a, b]) => [a - k * 0.2, b - k * 0.1] as const), 'rgba(255,196,218,0.75)', k * 0.3, false);
    const e = p[p.length - 1] as Pt;
    if (k < w * 0.062) {
      c.fillStyle = '#ffe3ec';
      c.beginPath();
      c.arc(e[0], e[1], k * 0.5, 0, 7);
      c.fill();
    }
  }
}

/** A purple sea fan: a lace of ribs in a round leaf. */
export function coralFan(c: Ctx, x: number, y: number, w: number, h: number): void {
  const foot: Pt = [x + w * 0.5, y + h * 0.99];
  c.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = -1.36 + (i / 40) * 2.72;
    const l = h * (0.86 + 0.05 * Math.sin(i * 1.9) + 0.03 * Math.sin(i * 0.7)) * (1 - 0.2 * Math.abs(a / 1.4) ** 2);
    c.lineTo(foot[0] + Math.sin(a) * l * (w / h) * 0.52, foot[1] - Math.cos(a * 0.92) * l);
  }
  c.lineTo(foot[0], foot[1]);
  c.closePath();
  paint(c, x, y, w, h, '#a65ce0', 5);
  c.save();
  c.clip();
  for (let i = 0; i < 15; i++) {
    const a = -1.3 + (i / 14) * 2.6;
    stroke(c, [foot, [foot[0] + Math.sin(a * 0.7) * w * 0.26, foot[1] - h * 0.42], [foot[0] + Math.sin(a) * w * 0.6, foot[1] - Math.cos(a * 0.8) * h]], i % 2 ? '#d9a2ff' : '#7f3bbd', 4, false);
  }
  for (let k = 1; k < 7; k++) {
    c.strokeStyle = 'rgba(233,196,255,0.5)';
    c.lineWidth = 2.6;
    c.beginPath();
    c.ellipse(foot[0], foot[1], (w * 0.075) * k, h * 0.138 * k, 0, Math.PI, Math.PI * 2);
    c.stroke();
  }
  c.restore();
  stroke(c, [foot, [foot[0], foot[1] - h * 0.2]], '#7f3bbd', 11);
}

function tubes(c: Ctx, x: number, y: number, w: number, h: number, list: readonly (readonly [number, number, number])[], col: string, dark: string): void {
  for (const [u, top, k] of list) {
    const cx = x + w * u;
    const tw = w * k;
    const lean = (u - 0.5) * w * 0.16;
    c.beginPath();
    c.moveTo(cx - tw * 0.36 - lean, y + h);
    c.lineTo(cx - tw * 0.5, y + h * top);
    c.lineTo(cx + tw * 0.5, y + h * top);
    c.lineTo(cx + tw * 0.36 - lean, y + h);
    c.closePath();
    paint(c, cx - tw / 2, y + h * top, tw, h * (1 - top), col, 4);
    for (let i = 1; i < 5; i++) stroke(c, [[cx - tw * 0.36, y + h * (top + 0.03 + i * 0.13)], [cx + tw * 0.06, y + h * (top + 0.05 + i * 0.13)]], 'rgba(255,255,255,0.28)', 3, false);
    oval(c, cx, y + h * top, tw * 0.5, tw * 0.2, shade(col, 1.3), 4);
    c.fillStyle = dark;
    c.beginPath();
    c.ellipse(cx, y + h * top + 1, tw * 0.32, tw * 0.11, 0, 0, 7);
    c.fill();
  }
}
export const coralTube = (c: Ctx, x: number, y: number, w: number, h: number): void =>
  tubes(c, x, y, w, h, [[0.24, 0.3, 0.24], [0.74, 0.2, 0.26], [0.5, 0.1, 0.27], [0.14, 0.58, 0.2], [0.86, 0.52, 0.22], [0.4, 0.5, 0.24], [0.64, 0.6, 0.22]], '#ff9d2e', '#8a3d12');
export const coralBlue = (c: Ctx, x: number, y: number, w: number, h: number): void =>
  tubes(c, x, y, w, h, [[0.2, 0.36, 0.17], [0.4, 0.2, 0.18], [0.62, 0.12, 0.18], [0.82, 0.32, 0.17], [0.11, 0.62, 0.16], [0.3, 0.5, 0.17], [0.52, 0.42, 0.18], [0.73, 0.54, 0.17], [0.9, 0.66, 0.15], [0.43, 0.72, 0.16], [0.6, 0.74, 0.16]], '#38d3d0', '#0c5a74');

/** A dome of brain coral, all winding folds. */
export function coralBrain(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.ellipse(x + w / 2, y + h, w * 0.49, h * 0.97, 0, Math.PI, Math.PI * 2);
  c.closePath();
  paint(c, x, y, w, h, '#ffd24a', 4.5);
  c.save();
  c.clip();
  c.strokeStyle = '#d98a1f';
  c.lineWidth = 4;
  for (let k = 0; k < 8; k++) {
    c.beginPath();
    for (let i = 0; i <= 50; i++) {
      const a = Math.PI * (1 + i / 50);
      const l = (0.12 + k * 0.125) * (1 + 0.1 * Math.sin(i * 1.05 + k * 2));
      c.lineTo(x + w / 2 + Math.cos(a) * w * 0.49 * l, y + h + Math.sin(a) * h * l);
    }
    c.stroke();
  }
  c.restore();
}

/** An anemone: a red foot and a head of soft pink fingers. */
export function anemone(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  c.moveTo(x + w * 0.1, y + h);
  c.bezierCurveTo(x + w * 0.3, y + h * 0.94, x + w * 0.24, y + h * 0.7, x + w * 0.16, y + h * 0.56);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.44, x + w * 0.84, y + h * 0.56);
  c.bezierCurveTo(x + w * 0.76, y + h * 0.7, x + w * 0.7, y + h * 0.94, x + w * 0.9, y + h);
  c.closePath();
  paint(c, x + w * 0.1, y + h * 0.5, w * 0.8, h * 0.5, '#f0705c', 4);
  for (let i = 1; i < 6; i++) stroke(c, [[x + w * (0.2 + i * 0.1), y + h * 0.6], [x + w * (0.24 + i * 0.087), y + h * 0.95]], 'rgba(255,214,170,0.6)', 4, false);
  for (const [n, l, col] of [[13, 0.5, '#ff8fa8'], [11, 0.36, '#ffc4d2']] as const)
    for (let i = 0; i < n; i++) {
      const a = -1.45 + (i / (n - 1)) * 2.9;
      const [bx, by] = [x + w * (0.5 + 0.2 * Math.sin(a)), y + h * 0.56];
      const k = l * (0.86 + 0.14 * Math.sin(i * 2.7));
      const e: Pt = [bx + Math.sin(a) * w * k * 0.62, by - Math.cos(a * 0.8) * h * k];
      stroke(c, [[bx, by], [(bx + e[0]) / 2 + 4 * Math.sin(i * 3), (by + e[1]) / 2 - h * 0.05], e], col, w * 0.058);
      c.fillStyle = '#fff3c4';
      c.beginPath();
      c.arc(e[0], e[1], w * 0.02, 0, 7);
      c.fill();
    }
}

function leaves(c: Ctx, x: number, y: number, w: number, h: number, col: string, lit: string, n: number, broad: number): void {
  const mid = (k: number): number => x + w * (0.5 + 0.05 * Math.sin(k * 9));
  for (let i = 0; i < n; i++) {
    const k = i / n;
    const s = i % 2 ? 1 : -1;
    const by = y + h * (1 - k * 0.94);
    const l = w * 0.48 * (1 - 0.45 * k * k);
    const [bx, ty] = [mid(1 - k), by - h * 0.14];
    c.beginPath();
    c.moveTo(bx, by);
    c.quadraticCurveTo(bx + s * l * 0.9, by - h * 0.01 * broad, bx + s * l, ty);
    c.quadraticCurveTo(bx + s * l * 0.25, ty + h * 0.05, bx, by - h * 0.035 * broad);
    c.closePath();
    paint(c, bx - l, ty, l * 2, h * 0.14, i % 3 ? col : lit, 3.4);
    stroke(c, [[bx, by - 4], [bx + s * l * 0.72, by - h * 0.06]], 'rgba(255,255,220,0.3)', 2.4, false);
  }
  stroke(c, [...Array(20).keys()].map((i): Pt => [mid(1 - i / 19), y + h * (1 - (i / 19) * 0.95)]), shade(col, 0.8), w * 0.07);
}
/** One stalk of kelp, foot to tip. */
export const kelp = (c: Ctx, x: number, y: number, w: number, h: number): void => leaves(c, x, y, w, h, '#45b86a', '#8ad64f', 15, 1.5);
export const weed = (c: Ctx, x: number, y: number, w: number, h: number): void => leaves(c, x, y, w, h, '#c47a2c', '#e6a53e', 11, 2.2);

export function grass(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (let i = 0; i < 17; i++) {
    const u = (i + 0.5) / 17;
    const a = (u - 0.5) * 1.1;
    const l = h * (0.62 + 0.34 * Math.abs(Math.sin(i * 2.1)));
    const bx = x + w * (0.22 + u * 0.56);
    const e: Pt = [bx + Math.sin(a) * l * 0.9, y + h - Math.cos(a) * l];
    stroke(c, [[bx, y + h], [bx + Math.sin(a) * l * 0.3, y + h - l * 0.55], e], i % 3 ? '#2fae86' : '#74dba0', w * 0.036);
  }
}

export function shells(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [u, v, r, col] of [[0.24, 0.6, 0.2, '#ffd9c2'], [0.62, 0.42, 0.17, '#ffb0c4'], [0.84, 0.72, 0.13, '#fff0d8']] as const) {
    const [cx, cy, k] = [x + w * u, y + h * v, w * r];
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * (0.9 + (i / 24) * 1.2);
      c.lineTo(cx + Math.cos(a) * k * (1 + 0.05 * (i % 4 < 2 ? 1 : -1)), cy + Math.sin(a) * k * 0.7);
    }
    c.lineTo(cx, cy + k * 0.42);
    c.closePath();
    paint(c, cx - k, cy - k, k * 2, k * 1.4, col, 3);
    for (let i = 1; i < 6; i++) {
      const a = Math.PI * (0.95 + (i / 6) * 1.1);
      stroke(c, [[cx, cy + k * 0.36], [cx + Math.cos(a) * k * 0.86, cy + Math.sin(a) * k * 0.58]], 'rgba(170,80,70,0.5)', 2, false);
    }
  }
}

export function starfish(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - 0.3;
    const r = i % 2 ? 0.22 : 0.48;
    c.lineTo(x + w * (0.5 + Math.sin(a) * r), y + h * (0.52 - Math.cos(a) * r));
  }
  c.closePath();
  c.lineJoin = 'round';
  paint(c, x, y, w, h, '#ff6a4d', 6);
  c.fillStyle = 'rgba(255,226,190,0.9)';
  for (let i = 0; i < 5; i++)
    for (const r of [0.14, 0.27]) {
      const a = (i / 5) * Math.PI * 2 - 0.3;
      c.beginPath();
      c.arc(x + w * (0.5 + Math.sin(a) * r), y + h * (0.52 - Math.cos(a) * r), 2.8, 0, 7);
      c.fill();
    }
}
