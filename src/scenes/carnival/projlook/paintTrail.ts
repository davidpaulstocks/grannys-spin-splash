/**
 * Paints what trails a bomb (once, when it is baked): the wake behind it (a tapering ribbon of water
 * with loose drops, a spear's spiral, or a ball's string of beads), one shed drop, and the soft
 * shadow it casts. A wake is drawn with its head at (0, 0) and its tail toward -x.
 */

import { WAKE } from './look.data';
import type { Palette, WakeId } from './look.types';
import { css } from './palette';

type Ctx = CanvasRenderingContext2D;

const TURN = Math.PI * 2;

/** A small glassy drop with a thin outline and a glint. */
export function paintDrop(ctx: Ctx, P: Palette, x: number, y: number, rad: number): void {
  const g = ctx.createRadialGradient(x - rad * 0.25, y - rad * 0.25, rad * 0.1, x, y, rad);
  g.addColorStop(0, css(P.light, 0.85));
  g.addColorStop(0.7, css(P.body, 0.88));
  g.addColorStop(1, css(P.deep, 0.95));
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, TURN);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = css(P.ink, 0.9);
  ctx.lineWidth = Math.max(1, rad * 0.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - rad * 0.3, y - rad * 0.32, rad * 0.26, 0, TURN);
  ctx.fillStyle = css(P.glint, 0.95);
  ctx.fill();
}

/** A ribbon of water narrowing to nothing behind the bomb, brighter down its middle, with three drops thrown off it. */
function ribbon(ctx: Ctx, P: Palette): void {
  const L = WAKE.lenPx;
  const h = WAKE.halfPx * 0.62;
  const body = ctx.createLinearGradient(0, 0, -L, 0);
  body.addColorStop(0, css(P.body, 0.62));
  body.addColorStop(0.45, css(P.light, 0.34));
  body.addColorStop(1, css(P.light, 0));
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.bezierCurveTo(-L * 0.3, -h * 0.9, -L * 0.6, -h * 0.34, -L, 0);
  ctx.bezierCurveTo(-L * 0.6, h * 0.34, -L * 0.3, h * 0.9, 0, h);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  const mid = ctx.createLinearGradient(0, 0, -L * 0.85, 0);
  mid.addColorStop(0, css(P.glint, 0.6));
  mid.addColorStop(1, css(P.glint, 0));
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.3);
  ctx.quadraticCurveTo(-L * 0.4, -h * 0.16, -L * 0.85, 0);
  ctx.quadraticCurveTo(-L * 0.4, h * 0.02, 0, h * 0.06);
  ctx.closePath();
  ctx.fillStyle = mid;
  ctx.fill();
  paintDrop(ctx, P, -L * 0.4, -h * 0.98, h * 0.22);
  paintDrop(ctx, P, -L * 0.6, h * 0.78, h * 0.17);
  paintDrop(ctx, P, -L * 0.83, -h * 0.34, h * 0.12);
}

/** Two strands wound round the line of flight, the near one bright, both thinning to the tail. */
function spiral(ctx: Ctx, P: Palette): void {
  const L = WAKE.lenPx;
  const amp = WAKE.halfPx * 0.66;
  const STEPS = 60;
  const strand = (phase: number, colour: number, alpha: number, width: number): void => {
    for (let i = 0; i < STEPS; i++) {
      const t0 = i / STEPS;
      const t1 = (i + 1) / STEPS;
      const y = (t: number): number =>
        Math.sin(t * TURN * 2.5 + phase) * amp * (1 - t) * Math.min(1, 0.35 + t * 2);
      ctx.beginPath();
      ctx.moveTo(-L * t0, y(t0));
      ctx.lineTo(-L * t1, y(t1));
      ctx.strokeStyle = css(colour, alpha * (1 - t0));
      ctx.lineWidth = width * (1 - t0 * 0.7);
      ctx.stroke();
    }
  };
  ctx.lineCap = 'round';
  strand(Math.PI, P.body, 0.5, WAKE.halfPx * 0.2);
  strand(0, P.ink, 0.35, WAKE.halfPx * 0.3);
  strand(0, P.light, 0.95, WAKE.halfPx * 0.2);
  strand(0, P.glint, 0.9, WAKE.halfPx * 0.07);
}

/** A string of shrinking bubbles: where the ball has just been. */
function beads(ctx: Ctx, P: Palette): void {
  const L = WAKE.lenPx;
  const h = WAKE.halfPx * 0.62;
  const row: readonly (readonly [number, number, number])[] = [
    [0.16, 0.6, 0.5],
    [0.4, 0.44, 0.38],
    [0.62, 0.3, 0.26],
    [0.82, 0.19, 0.16],
  ];
  for (const [at, size, alpha] of row) {
    ctx.beginPath();
    ctx.arc(-L * at, 0, h * size, 0, TURN);
    ctx.fillStyle = css(P.light, alpha * 0.7);
    ctx.fill();
    ctx.strokeStyle = css(P.glint, alpha + 0.2);
    ctx.lineWidth = h * 0.08;
    ctx.stroke();
  }
}

/** Paints wake `kind`, its head at (0, 0). */
export function paintWake(ctx: Ctx, kind: WakeId, P: Palette): void {
  if (kind === 'ribbon') ribbon(ctx, P);
  else if (kind === 'spiral') spiral(ctx, P);
  else if (kind === 'beads') beads(ctx, P);
}

/** A soft round shadow of radius `rad` about (0, 0): dark in the middle, gone at the edge. */
export function paintShadow(ctx: Ctx, ink: number, rad: number): void {
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
  g.addColorStop(0, css(ink, 1));
  g.addColorStop(0.55, css(ink, 0.8));
  g.addColorStop(1, css(ink, 0));
  ctx.fillStyle = g;
  ctx.fillRect(-rad, -rad, rad * 2, rad * 2);
}
