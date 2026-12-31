/** What lies about Dinosaur Valley, painted in code: the nest of eggs, mossy rocks, old bones, and the small pictures of its life. */

import { INK, oval, poly, seeded, shade, stroke, type Ctx } from '../toyshop/toyDraw';

type Pt = readonly [number, number];
const TAU = Math.PI * 2;

/** An egg: fat at the foot, freckled, a soft shine. */
export function egg(c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string, spot: string, seed: number, lean = 0): void {
  c.save();
  c.translate(cx, cy);
  c.rotate(lean);
  const trace = (): void => {
    c.beginPath();
    c.moveTo(0, -ry);
    c.bezierCurveTo(rx * 0.75, -ry, rx, -ry * 0.05, rx, ry * 0.3);
    c.bezierCurveTo(rx, ry * 0.8, rx * 0.55, ry, 0, ry);
    c.bezierCurveTo(-rx * 0.55, ry, -rx, ry * 0.8, -rx, ry * 0.3);
    c.bezierCurveTo(-rx, -ry * 0.05, -rx * 0.75, -ry, 0, -ry);
    c.closePath();
  };
  const g = c.createRadialGradient(-rx * 0.4, -ry * 0.45, rx * 0.1, 0, 0, ry * 1.3);
  g.addColorStop(0, shade(col, 1.5));
  g.addColorStop(0.5, col);
  g.addColorStop(1, shade(col, 0.72));
  trace();
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  const r = seeded(seed);
  c.fillStyle = spot;
  for (let i = 0; i < 11; i++) {
    const s = rx * (0.09 + r() * 0.13);
    c.beginPath();
    c.ellipse((r() * 2 - 1) * rx * 0.9, (r() * 2 - 1) * ry * 0.9, s, s * 0.8, 0, 0, TAU);
    c.fill();
  }
  c.restore();
  trace();
  c.lineWidth = 4;
  c.strokeStyle = INK;
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.55)';
  c.beginPath();
  c.ellipse(-rx * 0.4, -ry * 0.4, rx * 0.14, ry * 0.2, 0.4, 0, TAU);
  c.fill();
  c.restore();
}

/** Straw laid every way in a band. */
function straw(c: Ctx, x: number, y: number, w: number, h: number, n: number, seed: number): void {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const t = r();
    const px = x + t * w;
    const arch = Math.sin(t * Math.PI);
    const py = y + r() * h * (0.35 + 0.65 * arch);
    const a = (t - 0.5) * 1.1 + (r() - 0.5) * 0.9;
    const l = w * (0.07 + r() * 0.08);
    stroke(c, [[px - Math.cos(a) * l, py - Math.sin(a) * l], [px + Math.cos(a) * l, py + Math.sin(a) * l]], ['#f0cf7e', '#dcae5e', '#c98f50', '#f7e09c'][Math.floor(r() * 4)] ?? '#dcae5e', 5);
  }
}

/** The nest: a ring of straw, two eggs in it, half a shell beside them. The one in the middle is not painted: it moves (`dinoLife.ts`). */
export function nest(c: Ctx, x: number, y: number, w: number, h: number): void {
  oval(c, x + w / 2, y + h * 0.7, w * 0.46, h * 0.24, '#9c6a48', 4);
  straw(c, x + w * 0.06, y + h * 0.5, w * 0.88, h * 0.14, 24, 5);
  egg(c, x + w * 0.27, y + h * 0.48, w * 0.12, h * 0.29, '#b7e3d2', '#5fae9c', 3, -0.2);
  egg(c, x + w * 0.76, y + h * 0.46, w * 0.12, h * 0.29, '#f6c1cf', '#d9708f', 9, 0.22);
  straw(c, x + w * 0.05, y + h * 0.68, w * 0.9, h * 0.26, 64, 17);
  leafy(c, x + w * 0.9, y + h * 0.86);
}

const leafy = (c: Ctx, x: number, y: number): void => {
  for (const a of [-2.6, -1.9, -1.2]) stroke(c, [[x, y], [x + Math.cos(a) * 34, y + Math.sin(a) * 34]], '#6fb56a', 7);
};

/** A weathered boulder with flat faces, moss on its head and a fern in its foot; `seed` turns it into another. */
export function rock(c: Ctx, x: number, y: number, w: number, h: number, seed: number): void {
  const r = seeded(seed);
  const n = 9;
  const pts: Pt[] = [...Array(n).keys()].map((i) => {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    const k = 0.82 + r() * 0.18;
    return [x + w / 2 + Math.cos(a) * w * 0.48 * k, y + h * 0.86 + Math.sin(a) * h * 0.84 * k];
  });
  // Its foot sinks into the earth in a soft bow, not a ruled line.
  pts.push([x + w * 0.82, y + h * 0.95], [x + w * 0.5, y + h * 0.99], [x + w * 0.2, y + h * 0.95]);
  poly(c, pts, '#c79a94', 4.5);
  c.save();
  c.beginPath();
  pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  c.closePath();
  c.clip();
  const mid: Pt = [x + w * (0.46 + r() * 0.12), y + h * 0.42];
  for (let i = 0; i + 1 < n; i++) {
    const [a, b] = [pts[i] ?? mid, pts[i + 1] ?? mid];
    const k = i / (n - 2);
    c.fillStyle = k < 0.4 ? `rgba(255,226,196,${0.5 - k * 0.7})` : `rgba(88,48,100,${(k - 0.35) * 0.62})`;
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.lineTo(mid[0], mid[1]);
    c.fill();
  }
  c.lineWidth = 3;
  c.strokeStyle = 'rgba(62,32,60,0.45)';
  c.beginPath();
  c.moveTo(mid[0], mid[1]);
  c.lineTo(mid[0] + w * 0.08, y + h * 0.72);
  c.lineTo(mid[0] - w * 0.02, y + h);
  c.stroke();
  // Moss, hanging from the top.
  c.fillStyle = '#86bb63';
  c.beginPath();
  c.moveTo(x, y);
  for (let i = 0; i <= 10; i++) c.quadraticCurveTo(x + ((i - 0.5) / 10) * w, y + h * (0.24 + (i % 2) * 0.12), x + (i / 10) * w, y + h * 0.17);
  c.lineTo(x + w, y);
  c.fill();
  c.restore();
}

/** Two old bones, dropped where they were gnawed. */
export function bones(c: Ctx, x: number, y: number, w: number, h: number): void {
  const one = (a: Pt, b: Pt): void => {
    stroke(c, [a, b], '#f3e6c6', h * 0.16);
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const [p, s] of [[a, -1], [b, 1]] as const)
      for (const d of [-1, 1])
        oval(c, p[0] + Math.cos(t) * s * 5 - Math.sin(t) * d * h * 0.1, p[1] + Math.sin(t) * s * 5 + Math.cos(t) * d * h * 0.1, h * 0.12, h * 0.12, '#f8eed4', 3);
  };
  one([x + w * 0.14, y + h * 0.42], [x + w * 0.62, y + h * 0.2]);
  one([x + w * 0.3, y + h * 0.8], [x + w * 0.88, y + h * 0.62]);
}

/** A soft ball of smoke, warm underneath where the mountain lights it. */
export function puff(c: Ctx, w: number, h: number): void {
  for (const [px, py, r, col] of [
    [0.5, 0.56, 0.4, '240,150,128'], [0.34, 0.5, 0.26, '214,176,190'], [0.64, 0.46, 0.3, '196,158,182'], [0.48, 0.36, 0.28, '248,222,214'],
  ] as const) {
    const g = c.createRadialGradient(px * w, py * h, 0, px * w, py * h, r * w);
    g.addColorStop(0, `rgba(${col},0.95)`);
    g.addColorStop(0.62, `rgba(${col},0.72)`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
}

/** A plate of cooled crust sailing on the lava. */
export function crust(c: Ctx, w: number, h: number): void {
  const pts: Pt[] = [...Array(8).keys()].map((i) => {
    const a = (i / 8) * TAU;
    const k = 0.4 + 0.06 * Math.sin(i * 2.6);
    return [w / 2 + Math.cos(a) * w * k, h / 2 + Math.sin(a) * h * k];
  });
  poly(c, pts, '#7a4a56', 0);
  c.strokeStyle = 'rgba(255,196,110,0.8)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(w * 0.3, h * 0.4);
  c.lineTo(w * 0.52, h * 0.55);
  c.lineTo(w * 0.7, h * 0.42);
  c.stroke();
}

/** The straw before the egg that moves. */
export const tuft = (c: Ctx, w: number, h: number): void => straw(c, w * 0.14, h * 0.3, w * 0.72, h * 0.42, 26, 41);

/** A dragonfly as long as an arm. */
export function fly(c: Ctx, w: number, h: number): void {
  c.globalAlpha = 0.85;
  for (const d of [-1, 1])
    for (const [a, l] of [[0.28, 0.44], [-0.3, 0.4]] as const) {
      c.save();
      c.translate(w * 0.5, h * 0.42);
      c.scale(d, 1);
      c.rotate(-a);
      c.beginPath();
      c.ellipse(w * l * 0.55, 0, w * l * 0.52, h * 0.09, 0, 0, TAU);
      c.fillStyle = '#d8f3f4';
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      c.restore();
    }
  c.globalAlpha = 1;
  stroke(c, [[w * 0.5, h * 0.4], [w * 0.5, h * 0.92]], '#35b3b0', w * 0.05);
  oval(c, w * 0.5, h * 0.4, w * 0.055, h * 0.13, '#2e9aa6', 3);
  for (const d of [-1, 1]) oval(c, w * (0.5 + d * 0.045), h * 0.25, w * 0.045, h * 0.06, '#ff8a5c', 3);
}
