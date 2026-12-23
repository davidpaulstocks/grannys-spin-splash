/** The light on a painted water bomb: the shared light direction, a soft glow, the swirl inside and the highlight. */

import type { Bulb } from './paintSkins';
import type { Palette } from './look.types';
import { css } from './palette';

export const LIGHT = { x: Math.SQRT1_2, y: -Math.SQRT1_2 } as const;
export const LIGHT_ANGLE = -Math.PI / 4;

type Ctx = CanvasRenderingContext2D;

/** A soft round glow: `inner` at its middle fading to `outer` at its edge. */
export function blob(
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  inner: string,
  outer: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

/** The water turning inside: two tapered crescents of light and a few bubbles. */
export function swirl(ctx: Ctx, b: Bulb, P: Palette): void {
  const at = (u: number, v: number): [number, number] => [b.cx + u * b.rx, b.cy + v * b.ry];
  const crescent = (pts: readonly number[], alpha: number): void => {
    const [x0, y0] = at(pts[0] as number, pts[1] as number);
    const [ax, ay] = at(pts[2] as number, pts[3] as number);
    const [bx, by] = at(pts[4] as number, pts[5] as number);
    const [x1, y1] = at(pts[6] as number, pts[7] as number);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(ax, ay, x1, y1);
    ctx.quadraticCurveTo(bx, by, x0, y0);
    ctx.fillStyle = css(P.glint, alpha);
    ctx.fill();
  };
  crescent([-0.6, 0.36, 0.1, 0.92, 0.04, 0.62, 0.6, 0.3], 0.3);
  if (b.detail < 1) return;
  crescent([-0.5, -0.06, -0.06, 0.34, -0.1, 0.16, 0.42, -0.1], 0.2);
  for (const [u, v, s] of [
    [-0.4, 0.44, 0.07],
    [-0.12, 0.6, 0.045],
    [0.34, 0.52, 0.035],
  ] as const) {
    const [x, y] = at(u, v);
    ctx.beginPath();
    ctx.arc(x, y, b.r * s, 0, Math.PI * 2);
    ctx.fillStyle = css(P.glint, 0.22);
    ctx.fill();
    ctx.strokeStyle = css(P.glint, 0.7);
    ctx.lineWidth = b.r * 0.022;
    ctx.stroke();
  }
}

/** The highlight: a soft sheen toward the light, a crisp curved window on it, and a small dot beside. */
export function gloss(ctx: Ctx, b: Bulb, P: Palette): void {
  blob(
    ctx,
    b.cx + LIGHT.x * b.rx * 0.42,
    b.cy + LIGHT.y * b.ry * 0.42,
    b.rx * 0.56,
    b.ry * 0.56,
    css(P.glint, 0.44),
    css(P.glint, 0),
  );
  const thin = Math.min(b.rx, b.ry);
  ctx.beginPath();
  ctx.ellipse(b.cx, b.cy, b.rx * 0.68, b.ry * 0.68, 0, LIGHT_ANGLE - 0.7, LIGHT_ANGLE + 0.22);
  ctx.strokeStyle = css(P.glint, 0.95);
  ctx.lineWidth = Math.min(b.r * (b.detail < 1 ? 0.2 : 0.15), thin * 0.3);
  ctx.stroke();
  const a = LIGHT_ANGLE + 0.6;
  ctx.beginPath();
  ctx.arc(
    b.cx + Math.cos(a) * b.rx * 0.68,
    b.cy + Math.sin(a) * b.ry * 0.68,
    Math.min(b.r * 0.065, thin * 0.14),
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = css(P.glint, 0.92);
  ctx.fill();
}
