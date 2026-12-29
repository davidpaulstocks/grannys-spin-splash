/** The small brush of the baked sheet: leaves, blades, outlines, soft spots. Everything draws on a 2D canvas at load. */

export type Ctx = CanvasRenderingContext2D;
export type Dice = () => number;
export type Col = readonly [number, number, number];

export const css = (c: Col, a = 1, k = 1): string =>
  `rgba(${Math.round(Math.min(255, c[0] * k * 255))},${Math.round(Math.min(255, c[1] * k * 255))},${Math.round(Math.min(255, c[2] * k * 255))},${a})`;

export const INK: Col = [0.12, 0.17, 0.16];
export const GREENS: readonly Col[] = [
  [0.34, 0.55, 0.28],
  [0.41, 0.63, 0.3],
  [0.26, 0.45, 0.26],
  [0.5, 0.69, 0.33],
  [0.22, 0.38, 0.24],
];

export const pick = <T>(r: Dice, list: readonly T[]): T => list[Math.floor(r() * list.length)] as T;
export const between = (r: Dice, a: number, b: number): number => a + (b - a) * r();

/** Runs `draw` with the origin at (x, y) turned by `ang`. */
export function at(ctx: Ctx, x: number, y: number, ang: number, draw: () => void): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  draw();
  ctx.restore();
}

/** A pointed leaf from the origin along +x. */
export function leafPath(ctx: Ctx, len: number, wid: number): void {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.closePath();
}

/** One leaf, lit on its upper side, with a dark edge. */
export function leaf(
  ctx: Ctx,
  x: number,
  y: number,
  ang: number,
  len: number,
  wid: number,
  fill: Col,
  lit = 1,
): void {
  at(ctx, x, y, ang, () => {
    leafPath(ctx, len, wid);
    ctx.fillStyle = css(fill, 1, 0.82 * lit);
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = css(INK, 0.55);
    ctx.stroke();
    // The sun side: a lighter wedge along the upper half.
    ctx.beginPath();
    ctx.moveTo(len * 0.08, -wid * 0.1);
    ctx.quadraticCurveTo(len * 0.45, -wid * 0.92, len * 0.92, -wid * 0.05);
    ctx.quadraticCurveTo(len * 0.5, -wid * 0.25, len * 0.08, -wid * 0.1);
    ctx.fillStyle = css(fill, 0.8, 1.22 * lit);
    ctx.fill();
  });
}

/** A tapering, curved blade from (x, y) up. `bend` leans the tip sideways. */
export function blade(
  ctx: Ctx,
  x: number,
  y: number,
  h: number,
  w: number,
  bend: number,
  low: Col,
  high: Col,
): void {
  const g = ctx.createLinearGradient(0, y, 0, y - h);
  g.addColorStop(0, css(low));
  g.addColorStop(1, css(high));
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w * 0.3 + bend * 0.3, y - h * 0.55, x + bend, y - h);
  ctx.quadraticCurveTo(x + w * 0.4 + bend * 0.5, y - h * 0.5, x + w / 2, y);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = css(INK, 0.5);
  ctx.stroke();
}

/** A soft round spot of colour fading to nothing. */
export function soft(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  c: Col,
  a: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, css(c, a));
  g.addColorStop(0.6, css(c, a * 0.55));
  g.addColorStop(1, css(c, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A lumpy outline round `n` points: a stone, a pebble, a cap. */
export function lump(
  ctx: Ctx,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  r: Dice,
  n = 9,
  wob = 0.14,
): void {
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (r() - 0.5) * wob * 2;
    const px = cx + Math.cos(a) * rx * k;
    const py = cy + Math.sin(a) * ry * k;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}
