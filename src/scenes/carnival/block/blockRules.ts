/** The blocked throw's motion (pure, unit-tested). */

import { BLOCK } from './block.data';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** A picture that swells and fades: its scale and alpha `ms` in, or null once it is over. */
export function swell(
  ms: number,
  p: { readonly ms: number; readonly from: number; readonly to: number },
): { scale: number; alpha: number } | null {
  if (ms >= p.ms) return null;
  const k = clamp01(ms / p.ms);
  const out = 1 - Math.pow(1 - k, 3);
  return { scale: p.from + (p.to - p.from) * out, alpha: k < 0.35 ? 1 : 1 - (k - 0.35) / 0.65 };
}

/** The velocity of streak `i` of `n`, thrown in a fan about the way (dx, dy) the bounce goes. */
export function streakVelocity(
  i: number,
  n: number,
  dx: number,
  dy: number,
): { vx: number; vy: number } {
  const mid = Math.atan2(dy, dx);
  const a = mid + (n > 1 ? (i / (n - 1)) * 2 - 1 : 0) * BLOCK.water.fanRad;
  const [slow, fast] = BLOCK.water.speed;
  // The middle ones go furthest and neighbours differ, so it reads as a splash and not a wheel.
  const v = slow + (fast - slow) * (((i * 5) % 9) / 8);
  return { vx: Math.cos(a) * v, vy: Math.sin(a) * v };
}

/** The shield's sideways shiver `ms` after a block, px (0 once it is still). */
export function shiverAt(ms: number): number {
  const s = BLOCK.shiver;
  if (ms < 0 || ms >= s.ms) return 0;
  return Math.sin((ms / 1000) * s.hz * Math.PI * 2) * s.px * (1 - ms / s.ms);
}

/** The way water goes off a flat thing met while going (dx, dy): straight back, keeping some of its drift. */
export function bounceBack(dx: number, dy: number): { dx: number; dy: number } {
  const back = { dx: dx * 0.5, dy: -dy };
  const len = Math.hypot(back.dx, back.dy);
  return len < 0.01 ? { dx: 0, dy: 1 } : { dx: back.dx / len, dy: back.dy / len };
}
