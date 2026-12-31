/** What grows in the Jungle, each painted into its box on the sheet: the far woods, the great tree, a palm, the vines, the clumps at the edges. */

import { INK, oval, poly, seeded, stroke, type Ctx } from '../toyshop/toyDraw';
import { crown, flower, frond, leaf, split, top as treetop } from './jungleLeaves';

type Pt = readonly [number, number];
const DEEP = '#2f8a58';
const MID = '#46a95c';
const LIME = '#86cf56';

/** The farthest trees, soft in the mist: tall stems and round tops. Both ends meet the next strip. */
export function woodFar(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(31);
  c.fillStyle = '#8fc7a4';
  c.fillRect(x, y + h * 0.62, w, h * 0.38);
  for (let i = 0; i < 9; i++) {
    const cx = x + ((i + 0.5) * w) / 9;
    c.fillStyle = '#86b99c';
    c.fillRect(cx - 5, y + h * 0.3, 9, h * 0.6);
  }
  const n = 8;
  for (const [top, q, col, lit, dark] of [
    [0.32, 0.27, '#a5d9ae', '#d5f0bd', '#8fc9a5'],
    [0.66, 0.24, '#86c795', '#bfe6a4', '#74b78d'],
  ] as const)
    for (let i = 0; i <= n; i++) {
      const j = i % n;
      crown(c, treetop(x + (i * w) / n, y + h * (top + 0.1 * Math.sin(j * 2.3)), h * q * (1 + 0.18 * Math.cos(j * 1.9))), col, lit, dark, r);
    }
}

/** The nearer woods: palms and round trees shoulder to shoulder over a dark undergrowth. */
export function woodMid(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(8);
  const g = c.createLinearGradient(0, y + h * 0.5, 0, y + h);
  g.addColorStop(0, '#4fa06c');
  g.addColorStop(1, '#3f8d6a');
  c.fillStyle = g;
  c.fillRect(x, y + h * 0.56, w, h * 0.44);
  for (const [t, top] of [[0.2, 0.16], [0.62, 0.1], [0.84, 0.3]] as const) {
    const cx = x + t * w;
    stroke(c, [[cx + 8, y + h * 0.9], [cx, y + h * (top + 0.1)]], '#7b8f6a', 8, false);
    for (let i = 0; i < 7; i++) frond(c, cx, y + h * (top + 0.1), h * 0.3, Math.PI * (1.02 + i * 0.16), (i - 3) * 0.42, '#5fb567', 0);
  }
  const n = 9;
  for (const [top, q, col, lit, dark] of [
    [0.5, 0.16, '#5bb26c', '#a4dc79', '#439a6a'],
    [0.76, 0.15, '#439c62', '#86cc68', '#358363'],
  ] as const)
    for (let i = 0; i <= n; i++) {
      const j = i % n;
      crown(c, treetop(x + (i * w) / n, y + h * (top + 0.05 * Math.sin(j * 1.7)), h * q * (1.12 + 0.2 * Math.cos(j * 2.9))), col, lit, dark, r);
    }
}

/** The great tree at the clearing's edge: a trunk on spreading roots, moss, a vine round it, a crown at the top. */
export function tree(c: Ctx, x: number, y: number, w: number, h: number): void {
  const px = (t: number): number => x + t * w;
  const py = (t: number): number => y + t * h;
  const r = seeded(5);
  c.beginPath();
  c.moveTo(px(0.36), py(0.1));
  c.bezierCurveTo(px(0.4), py(0.5), px(0.34), py(0.8), px(0.02), py(0.995));
  c.quadraticCurveTo(px(0.22), py(0.97), px(0.34), py(0.955));
  c.quadraticCurveTo(px(0.38), py(0.985), px(0.36), py(0.998));
  c.quadraticCurveTo(px(0.5), py(0.99), px(0.56), py(0.95));
  c.quadraticCurveTo(px(0.72), py(0.975), px(0.98), py(0.995));
  c.bezierCurveTo(px(0.7), py(0.82), px(0.66), py(0.5), px(0.72), py(0.1));
  c.closePath();
  const g = c.createLinearGradient(px(0.3), 0, px(0.75), 0);
  g.addColorStop(0, '#c4906a');
  g.addColorStop(0.45, '#9a6b53');
  g.addColorStop(1, '#6a4a50');
  c.lineWidth = 7;
  c.strokeStyle = INK;
  c.lineJoin = 'round';
  c.stroke();
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < 16; i++) {
    const t = 0.36 + r() * 0.34;
    c.strokeStyle = r() < 0.5 ? 'rgba(58,32,50,0.35)' : 'rgba(255,214,160,0.35)';
    c.lineWidth = 3 + r() * 3;
    c.beginPath();
    c.moveTo(px(t), py(0.1 + r() * 0.5));
    c.quadraticCurveTo(px(t + 0.02), py(0.6), px(t + (t - 0.52) * 0.9), py(0.72 + r() * 0.26));
    c.stroke();
  }
  // Moss on the lit side and on the roots.
  for (let i = 0; i < 30; i++) {
    c.fillStyle = ['#8fcf5a', '#6dba58', '#4f9f58'][i % 3] as string;
    c.beginPath();
    c.ellipse(px(0.3 + r() * 0.13 - (i > 18 ? 0.12 : 0)), py(i > 18 ? 0.9 + r() * 0.1 : 0.2 + r() * 0.7), 10 + r() * 12, 7 + r() * 8, 0, 0, 7);
    c.fill();
  }
  c.restore();
  // A vine winds up it.
  for (const [a, b] of [[0.84, 0.7], [0.62, 0.47], [0.4, 0.26]] as const) {
    c.beginPath();
    c.moveTo(px(0.34), py(a));
    c.quadraticCurveTo(px(0.56), py(a - 0.02), px(0.7), py(b));
    c.lineWidth = 11;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 6;
    c.strokeStyle = LIME;
    c.stroke();
    leaf(c, px(0.5), py(a - 0.045), 34, 17, 0.9, MID);
    leaf(c, px(0.6), py((a + b) / 2 - 0.02), 30, 15, -1.2, LIME);
  }
  flower(c, px(0.42), py(0.8), 17, '#ff6fae');
  flower(c, px(0.6), py(0.58), 15, '#ffb03c', '#fff3c4');
  // The crown: great leaves hanging from the top.
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    leaf(c, px(0.12 + t * 0.76), py(0.05 + 0.03 * Math.sin(i * 2)), h * (0.13 + 0.05 * r()), w * 0.17, Math.PI * (0.86 - t * 0.72), i % 3 ? MID : DEEP);
  }
  for (let i = 0; i < 8; i++) leaf(c, px(0.16 + i * 0.1), py(0.012), h * 0.11, w * 0.16, Math.PI * (0.74 - i * 0.07), i % 2 ? LIME : '#5fbb5a');
}

/** A palm that leans, with three coconuts. */
export function palm(c: Ctx, x: number, y: number, w: number, h: number): void {
  const at = (t: number): Pt => [x + w * (0.66 - 0.2 * t + 0.04 * Math.sin(t * 3)), y + h * (0.99 - 0.69 * t)];
  const pts = [...Array(13).keys()].map((i) => at(i / 12));
  stroke(c, pts, '#b98a62', w * 0.075);
  pts.forEach(([a, b], i) => {
    if (i % 1 === 0) stroke(c, [[a - w * 0.036, b], [a + w * 0.036, b - 3]], '#8f6450', 3, false);
  });
  const [tx, ty] = at(1);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.94 + i * 0.135);
    frond(c, tx, ty, w * (0.4 + 0.05 * Math.sin(i * 2)), a, Math.cos(a) < 0 ? -1.15 : 1.15, i % 2 ? '#4fb05c' : '#6cc35a', 1.8);
  }
  for (const [dx, dy] of [[-9, 6], [9, 7], [0, 15]] as const) oval(c, tx + dx, ty + dy, 10, 10, '#a06a48', 2.6);
}

/** A cluster of great leaves hanging from the top of the picture. */
export function fronds(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (let i = 0; i < 7; i++) frond(c, x + w * (0.1 + i * 0.13), y - 4, h * (0.72 + 0.14 * Math.sin(i * 1.9)), Math.PI * (0.8 - i * 0.1), i < 3 ? -0.5 : 0.5, i % 2 ? '#3b965a' : '#2f7f58');
  for (let i = 0; i < 6; i++) split(c, x + w * (0.14 + i * 0.145), y - 6, h * (0.42 + 0.1 * Math.cos(i * 2.4)), Math.PI * (0.72 - i * 0.09), i % 2 ? '#58b45a' : '#439d5a', 3);
}

/** A hanging vine with leaves, and a flower on one of them. */
export function vine(c: Ctx, x: number, y: number, w: number, h: number, bloom: boolean): void {
  const at = (t: number): Pt => [x + w * (0.5 + 0.16 * Math.sin(t * 5 + (bloom ? 1 : 0))), y + t * h * 0.93];
  stroke(c, [...Array(19).keys()].map((i) => at(i / 18)), '#5da54f', 6);
  for (let i = 1; i < 10; i++) {
    const [a, b] = at(i / 9.6);
    const s = i % 2 ? 1 : -1;
    leaf(c, a, b, w * 0.46, w * 0.27, Math.PI / 2 - s * 0.95, i % 3 ? LIME : MID, 2.4);
  }
  const [ex, ey] = at(1);
  if (bloom) flower(c, ex, ey, 15, '#ff6fae');
  else leaf(c, ex, ey, 20, 14, Math.PI / 2, LIME, 2.4);
}

/** A vine slung between two trees, leaves and flowers along it. */
export function garland(c: Ctx, x: number, y: number, w: number, h: number): void {
  const at = (t: number): Pt => [x + t * w, y + h * (0.04 + 2.2 * t * (1 - t))];
  stroke(c, [...Array(21).keys()].map((i) => at(i / 20)), '#5da54f', 6);
  for (let i = 1; i < 16; i++) {
    const [a, b] = at(i / 16);
    leaf(c, a, b, 26, 14, Math.PI / 2 + (i % 2 ? 0.6 : -0.6), i % 3 ? LIME : MID, 2.2);
  }
  for (const [t, col] of [[0.28, '#ff6fae'], [0.52, '#ffb03c'], [0.76, '#5fb8f2']] as const) {
    const [a, b] = at(t);
    flower(c, a, b + 6, 15, col);
  }
}

/** A clump of split leaves: the great ones up behind, the small ones out in front, pointed blades over their stalks. */
export function leaves(c: Ctx, x: number, y: number, w: number, h: number): void {
  const [cx, foot] = [x + w * 0.5, y + h * 0.97];
  for (const [dx, up, len, a, col] of [
    [-0.06, 0.2, 0.6, -2.35, '#2f8a58'], [0.06, 0.2, 0.6, -0.79, '#2f8a58'], [0, 0.16, 0.74, -1.57, '#3a985a'],
    [-0.1, 0.14, 0.62, -1.98, '#46a75a'], [0.1, 0.14, 0.62, -1.16, '#52b05a'], [-0.14, 0.22, 0.5, -2.7, '#5fba5a'], [0.14, 0.22, 0.5, -0.44, '#6cc35a'],
  ] as const)
    split(c, cx + dx * w, foot - up * h, h * len, a, col);
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    leaf(c, cx + (t - 0.5) * w * 0.4, foot, h * (0.3 + 0.1 * Math.sin(t * Math.PI)), h * 0.13, Math.PI * (1.12 + t * 0.76), i % 2 ? LIME : MID, 2.8);
  }
}

/** A banana plant: long upright paddles and a bunch of bananas. */
export function banana(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w * 0.5;
  const foot = y + h * 0.98;
  for (const [len, a, col] of [
    [0.82, -2.26, '#3f9d58'], [0.82, -0.88, '#3f9d58'], [0.95, -1.8, '#56b35a'], [0.93, -1.32, '#6cc35a'], [0.58, -2.66, '#7fcd56'], [0.58, -0.48, '#6cc35a'],
  ] as const)
    leaf(c, cx, foot, h * len, h * 0.24, a, col, 3.4);
  poly(c, [[cx - 12, foot], [cx - 7, foot - h * 0.4], [cx + 7, foot - h * 0.4], [cx + 12, foot]], '#9acb62', 3);
  for (let i = 0; i < 5; i++) leaf(c, cx - 22 + i * 11, foot - h * 0.42, 36, 15, 1.05 + i * 0.26, '#ffd34a', 2.6);
}

/** A fern: arching fronds from one foot. */
export function fern(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.06 + i * 0.11);
    frond(c, x + w / 2, y + h * 0.97, h * (0.78 + 0.1 * Math.sin(i * 2)), a, Math.cos(a) * 0.9, i % 2 ? '#7fcb58' : '#5cb65c', 2);
  }
}

/** A bush of hibiscus. */
export function blooms(c: Ctx, x: number, y: number, w: number, h: number): void {
  const r = seeded(12);
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    leaf(c, x + w * (0.5 + (t - 0.5) * 0.44), y + h * 0.95, h * (0.44 + 0.38 * Math.sin(t * Math.PI) + 0.08 * r()), h * 0.25, Math.PI * (1.07 + t * 0.86), [DEEP, MID, '#5fbb5a'][i % 3] as string, 2.6);
  }
  for (const [a, b, col, q] of [
    [0.2, 0.56, '#ff6fae', 24], [0.42, 0.34, '#ffb03c', 25], [0.62, 0.6, '#5fb8f2', 24], [0.78, 0.36, '#ff7a5c', 23], [0.4, 0.76, '#ff6fae', 19], [0.86, 0.72, '#ffb03c', 18],
  ] as const)
    flower(c, x + a * w, y + b * h, q, col, '#fff0a8');
}

/** Bird-of-paradise flowers over broad leaves. */
export function paradise(c: Ctx, x: number, y: number, w: number, h: number): void {
  const cx = x + w / 2;
  const foot = y + h * 0.98;
  for (const [len, a, col] of [[0.56, -2.15, DEEP], [0.56, -0.99, MID], [0.74, -1.57, '#56b35a'], [0.34, -2.6, LIME], [0.34, -0.54, '#6cc35a']] as const)
    leaf(c, cx, foot, h * len, h * 0.17, a, col, 3);
  for (const [dx, up, s] of [[-0.2, 0.8, -1], [0.22, 0.66, 1]] as const) {
    const [hx, hy] = [cx + dx * w, foot - up * h];
    stroke(c, [[cx, foot], [cx + dx * w * 0.7, foot - up * h * 0.6], [hx, hy]], '#6cb452', 6);
    leaf(c, hx, hy, w * 0.3, 16, s > 0 ? 0.15 : Math.PI - 0.15, '#e2516e', 2.6);
    for (const a of [-0.5, -0.95, -1.4]) leaf(c, hx, hy, w * 0.27, 14, s > 0 ? a : Math.PI - a, '#ff9c33', 2.6);
    leaf(c, hx, hy, w * 0.22, 9, s > 0 ? -0.72 : Math.PI + 0.72, '#4f86f0', 2.2);
  }
}

/** Three red mushrooms by a root. */
export function shroom(c: Ctx, x: number, y: number, w: number, h: number): void {
  for (const [t, q, up] of [[0.72, 0.2, 0.44], [0.24, 0.17, 0.36], [0.47, 0.26, 0.66]] as const) {
    const cx = x + t * w;
    const foot = y + h * 0.95;
    const top = foot - up * h;
    poly(c, [[cx - q * w * 0.3, top], [cx + q * w * 0.3, top], [cx + q * w * 0.38, foot], [cx - q * w * 0.38, foot]], '#fbeed2', 2.8);
    c.beginPath();
    c.ellipse(cx, top + 3, q * w, q * w * 0.86, 0, Math.PI, Math.PI * 2);
    c.closePath();
    c.fillStyle = '#ee5a4f';
    c.fill();
    c.lineWidth = 3.2;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = '#fff6e2';
    for (const [dx, dy, d] of [[-0.45, -0.32, 0.14], [0.1, -0.56, 0.18], [0.52, -0.24, 0.12]] as const) {
      c.beginPath();
      c.arc(cx + dx * q * w, top + dy * q * w, d * q * w, 0, 7);
      c.fill();
    }
  }
  leaf(c, x + w * 0.5, y + h * 0.97, w * 0.3, 14, -0.35, LIME, 2.4);
  leaf(c, x + w * 0.46, y + h * 0.97, w * 0.3, 14, Math.PI + 0.35, MID, 2.4);
}
