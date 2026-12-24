/**
 * The pinball (phase 3) as pure rules: it flies straight at its own speed and bounces off the field's
 * sides and top (its angle mirrored), passing through what it meets; after its last bounce it ends at the
 * next wall. The preview shows its first two legs. Unit-tested in `tests/unit/payPhase3.test.ts`.
 */

import type { Pt } from '../launcherRules';
import { PINBALL } from './payload4.data';

/** The field a pinball bounces in: its sides, its top, and its bottom (it never bounces there). */
export interface PinBox {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** The wall a pinball meets next along `angle` from (x, y), and how far: a side or the top (less the pad), or the bottom. */
export function nextWall(
  x: number,
  y: number,
  angle: number,
  box: PinBox,
): { readonly d: number; readonly kind: 'side' | 'top' | 'bottom' } {
  const pad = PINBALL.padPx;
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const tx =
    ux > 1e-6 ? (box.right - pad - x) / ux : ux < -1e-6 ? (box.left + pad - x) / ux : Infinity;
  const ty = uy > 1e-6 ? (box.bottom - y) / uy : uy < -1e-6 ? (box.top + pad - y) / uy : Infinity;
  if (tx <= ty) return { d: Math.max(0, tx), kind: 'side' };
  return { d: Math.max(0, ty), kind: uy > 0 ? 'bottom' : 'top' };
}

/** The px along `angle` from (x, y) to the next wall (sides and top less the pad, or the bottom). */
export function toWall(x: number, y: number, angle: number, box: PinBox): number {
  return nextWall(x, y, angle, box).d;
}

/**
 * A pinball's way after this frame's turn: while it has bounces and is not heading for the bottom it
 * keeps its long way (it turns at the walls); with none left, or draining, it ends at the next wall. It
 * never grows (a growing way would read as a fresh lob to its picture).
 */
export function pinballWay(
  left: number,
  bouncesLeft: number,
  wall: { d: number; kind: string },
): number {
  if (bouncesLeft > 0 && wall.kind !== 'bottom') return left;
  return Math.min(left, Math.max(0.5, wall.d));
}

/** The angle after a bounce at a side (`side`) or the top: mirrored across the wall. */
export function bounced(angle: number, side: boolean): number {
  return side ? Math.PI - angle : -angle;
}

/** Which wall (if any) a step of `step` px along `angle` from (x, y) would cross: a side, the top, or none. */
export function wallAhead(
  x: number,
  y: number,
  angle: number,
  step: number,
  box: PinBox,
): 'side' | 'top' | null {
  const pad = PINBALL.padPx;
  const nx = x + Math.cos(angle) * step;
  const ny = y + Math.sin(angle) * step;
  if (nx < box.left + pad || nx > box.right - pad) return 'side';
  if (ny < box.top + pad) return 'top';
  return null;
}

/** The first `legs` legs from `origin` along `angle`: the points where it meets a wall (the preview). */
export function pinballLegs(origin: Pt, angle: number, box: PinBox, legs = 2): Pt[] {
  const out: Pt[] = [origin];
  let p = origin;
  let a = angle;
  for (let i = 0; i < legs; i++) {
    const d = toWall(p.x, p.y, a, box);
    const q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d };
    out.push(q);
    if (q.y >= box.bottom - 1e-6) break;
    const side = q.x <= box.left + PINBALL.padPx + 1e-6 || q.x >= box.right - PINBALL.padPx - 1e-6;
    a = bounced(a, side);
    p = q;
  }
  return out;
}
