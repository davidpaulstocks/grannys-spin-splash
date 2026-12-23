/**
 * Paints one water bomb into a canvas (once, when it is baked): a see-through glass body with a thick
 * darker edge, light gathered on the far side, a slow swirl inside, a crisp highlight, an Ink outline
 * like the painted launchers', and a tied knot. Drawn nose toward +x about (0, 0).
 */

import type { LookSpec, Palette } from './look.types';
import { css } from './palette';
import { paintGlassTint, paintInside, type Bulb } from './paintSkins';
import { RING, SHAPES, type ShapeDef } from './shapes.data';

export const LIGHT = { x: Math.SQRT1_2, y: -Math.SQRT1_2 } as const;
const LIGHT_ANGLE = -Math.PI / 4,
  GOLD = 0xffc93c;
/** How solid the glass is in its clear middle, half way out and at its thick edge: the world shows through the middle. */
const GLASS = { clear: 0.46, mid: 0.66, edge: 0.9 } as const;

export interface PaintOpts {
  /** r: body radius; outline: share of r; detail: 0 small to 2 big. */
  readonly r: number;
  readonly outline: number;
  readonly detail: number;
  /** A pale backing under the glass, 0 to 1: for the balloon held in the pouch, so the sling's bands do not show through it. */
  readonly backing?: number;
}

type Ctx = CanvasRenderingContext2D;

/** A shape's outline as a canvas path, `r` px to the radius. */
export function bodyPath(def: ShapeDef, r: number): Path2D {
  const p = new Path2D();
  p.moveTo(def.start[0] * r, def.start[1] * r);
  for (const c of def.curves)
    p.bezierCurveTo(c[0] * r, c[1] * r, c[2] * r, c[3] * r, c[4] * r, c[5] * r);
  p.closePath();
  return p;
}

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

/** The glass itself, inside the body's clip. */
function glass(ctx: Ctx, def: ShapeDef, look: LookSpec, o: PaintOpts): void {
  const P = look.palette;
  const r = o.r;
  const b: Bulb = {
    cx: def.bulb.cx * r,
    cy: def.bulb.cy * r,
    rx: def.bulb.rx * r,
    ry: def.bulb.ry * r,
    r,
    detail: o.detail,
  };
  // Clear in the middle, thick and dark at the edge: what makes it glass and not a flat disc.
  ctx.save();
  ctx.translate(b.cx + LIGHT.x * b.rx * 0.16, b.cy + LIGHT.y * b.ry * 0.16);
  ctx.scale(b.rx, b.ry);
  const g = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1.22);
  g.addColorStop(0, css(P.light, GLASS.clear));
  g.addColorStop(0.45, css(P.body, GLASS.mid));
  g.addColorStop(0.8, css(P.body, GLASS.edge));
  g.addColorStop(1, css(P.deep, 0.97));
  ctx.fillStyle = g;
  ctx.fillRect(-6, -6, 12, 12);
  ctx.restore();
  paintGlassTint(ctx, look, b);
  // The side away from the light is deeper.
  const far = ctx.createLinearGradient(
    b.cx,
    b.cy,
    b.cx - LIGHT.x * b.rx * 1.1,
    b.cy - LIGHT.y * b.ry * 1.1,
  );
  far.addColorStop(0, css(P.deep, 0));
  far.addColorStop(1, css(P.deep, 0.4));
  ctx.fillStyle = far;
  ctx.fillRect(-6 * r, -6 * r, 12 * r, 12 * r);
  // Light that has come through the water gathers just inside the far edge.
  blob(
    ctx,
    b.cx - LIGHT.x * b.rx * 0.46,
    b.cy - LIGHT.y * b.ry * 0.46,
    b.rx * 0.6,
    b.ry * 0.6,
    css(P.glint, 0.5),
    css(P.glint, 0),
  );
  swirl(ctx, b, P);
  paintInside(ctx, look, b);
  // A thin line of bounced light inside the far rim.
  ctx.beginPath();
  ctx.ellipse(b.cx, b.cy, b.rx * 0.86, b.ry * 0.86, 0, LIGHT_ANGLE + 2.5, LIGHT_ANGLE + 3.9);
  ctx.strokeStyle = css(P.glint, 0.46);
  ctx.lineWidth = r * 0.055;
  ctx.stroke();
  gloss(ctx, b, P);
}

/** The water turning inside: two tapered crescents of light and a few bubbles. */
function swirl(ctx: Ctx, b: Bulb, P: Palette): void {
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
function gloss(ctx: Ctx, b: Bulb, P: Palette): void {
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

/** The tied end: a gathered neck with a band round it and a flared, frilled lip. */
function knot(
  ctx: Ctx,
  k: { readonly x: number; readonly size: number },
  look: LookSpec,
  o: PaintOpts,
  w: number,
): void {
  const P = look.palette;
  const s = k.size * o.r;
  const x = k.x * o.r;
  const lip = new Path2D();
  lip.moveTo(x + 0.16 * s, -0.3 * s);
  lip.quadraticCurveTo(x - 0.34 * s, -0.3 * s, x - 0.84 * s, -0.74 * s);
  lip.quadraticCurveTo(x - 1.02 * s, -0.34 * s, x - 0.72 * s, 0);
  lip.quadraticCurveTo(x - 1.02 * s, 0.34 * s, x - 0.84 * s, 0.74 * s);
  lip.quadraticCurveTo(x - 0.34 * s, 0.3 * s, x + 0.16 * s, 0.3 * s);
  lip.closePath();
  const g = ctx.createLinearGradient(x, -0.7 * s, x, 0.7 * s);
  g.addColorStop(0, css(P.body, 0.98));
  g.addColorStop(1, css(P.deep, 0.98));
  ctx.fillStyle = g;
  ctx.fill(lip);
  ctx.strokeStyle = css(P.ink);
  ctx.lineWidth = w;
  ctx.stroke(lip);
  // The band the neck is tied with: the rubber's own colour, or a gold ribbon on a gilt skin.
  ctx.beginPath();
  ctx.ellipse(x - 0.14 * s, 0, 0.15 * s, 0.4 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = css(look.skin.gilt ? GOLD : P.deep);
  ctx.fill();
  ctx.lineWidth = w * 0.85;
  ctx.stroke();
  if (o.detail < 1) return;
  ctx.beginPath();
  ctx.ellipse(x - 0.17 * s, -0.14 * s, 0.045 * s, 0.13 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = css(P.glint, 0.75);
  ctx.fill();
}

/** The wide bomb's ring of water: the half behind the body, or the half in front of it. */
function ring(ctx: Ctx, P: Palette, o: PaintOpts, w: number, front: boolean): void {
  const r = o.r;
  const band = RING.band * r;
  const from = front ? -Math.PI / 2 : Math.PI / 2;
  const arc = (): void => {
    ctx.beginPath();
    ctx.ellipse(RING.cx * r, 0, RING.along * r, RING.across * r, RING.tilt, from, from + Math.PI);
  };
  arc();
  ctx.strokeStyle = css(P.ink);
  ctx.lineWidth = band + w * 1.6;
  ctx.stroke();
  arc();
  ctx.strokeStyle = css(front ? P.light : P.body, front ? 0.96 : 0.9);
  ctx.lineWidth = band;
  ctx.stroke();
  if (!front) return;
  arc();
  ctx.strokeStyle = css(P.glint, 0.85);
  ctx.lineWidth = band * 0.26;
  ctx.setLineDash([band * 1.6, band * 2.4]);
  ctx.stroke();
  ctx.setLineDash([]);
}

/** A small loose drop: the sack sheds two. */
function drop(ctx: Ctx, P: Palette, x: number, y: number, rad: number, w: number): void {
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.fillStyle = css(P.body, 0.9);
  ctx.fill();
  ctx.strokeStyle = css(P.ink);
  ctx.lineWidth = w * 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + rad * 0.25, y - rad * 0.3, rad * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = css(P.glint, 0.9);
  ctx.fill();
}

/** Paints `look`'s bomb about (0, 0). */
export function paintBomb(ctx: Ctx, look: LookSpec, o: PaintOpts): void {
  const def = SHAPES[look.shape];
  const P = look.palette;
  const path = bodyPath(def, o.r);
  const w = o.outline * o.r;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (look.shape === 'ringed') ring(ctx, P, o, w, false);
  if (def.knot) knot(ctx, def.knot, look, o, w);
  ctx.save();
  ctx.clip(path);
  if (o.backing) {
    ctx.fillStyle = css(P.light, o.backing);
    ctx.fill(path);
  }
  glass(ctx, def, look, o);
  ctx.strokeStyle = css(P.glint, 0.3);
  ctx.lineWidth = w + o.r * 0.09;
  ctx.stroke(path);
  ctx.restore();
  ctx.strokeStyle = css(P.ink);
  ctx.lineWidth = w;
  ctx.stroke(path);
  if (look.shape === 'ringed') ring(ctx, P, o, w, true);
  if (look.shape === 'sack') {
    drop(ctx, P, -1.66 * o.r, 1.06 * o.r, 0.12 * o.r, w);
    drop(ctx, P, -1.56 * o.r, -0.34 * o.r, 0.08 * o.r, w);
  }
  if (look.shape === 'dart' && look.skin.gilt) {
    for (const [c, k] of [
      [P.ink, 2.6],
      [GOLD, 1.3],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(-o.r, -0.2 * o.r);
      ctx.lineTo(-o.r, 0.2 * o.r);
      ctx.strokeStyle = css(c);
      ctx.lineWidth = w * k;
      ctx.stroke();
    }
  }
}
