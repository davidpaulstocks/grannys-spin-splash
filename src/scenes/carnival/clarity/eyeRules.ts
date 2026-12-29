/** Where the stage's eye goes for a throw and for a pull (pure, unit-tested): shares of its distance, always small, always eased, always home again. */

import { EYE_MOST, FOLLOW, PARALLAX } from './clarity.data';

export interface Lean {
  readonly x: number;
  readonly y: number;
  /** Above 0 the fence comes nearer. */
  readonly dolly: number;
}
export const HOME: Lean = { x: 0, y: 0, dolly: 0 };

const lim = (v: number, m: number): number => Math.max(-m, Math.min(m, v));

/** The lean after a bomb coming down at (`ax`, `ay`), -1 to 1 across and up the screen, thrown with `power`. */
export function followLean(ax: number, ay: number, power: number): Lean {
  if (power < FOLLOW.fromPower) return HOME;
  return {
    x: lim(ax, 1) * FOLLOW.slideX,
    y: lim(-ay, 1) * FOLLOW.slideY,
    dolly: FOLLOW.dolly * lim(power, 1),
  };
}

/** The lean of a pull `share` drawn (0 to 1), aimed `ax` across. */
export const pullLean = (ax: number, share: number): Lean => ({
  x: -lim(ax, 1) * PARALLAX.slideX * lim(share, 1),
  y: 0,
  dolly: PARALLAX.dolly * Math.max(0, lim(share, 1)),
});

/** `at` after `dtMs` of easing toward `to`. */
export function easeLean(at: Lean, to: Lean, dtMs: number, tauMs: number): Lean {
  const k = 1 - Math.exp(-Math.max(0, dtMs) / tauMs);
  const go = (a: number, b: number): number => a + (b - a) * k;
  return { x: go(at.x, to.x), y: go(at.y, to.y), dolly: go(at.dolly, to.dolly) };
}

/** Both together, held to what is comfortable. */
export const together = (a: Lean, b: Lean): Lean => ({
  x: lim(a.x + b.x, EYE_MOST.x),
  y: lim(a.y + b.y, EYE_MOST.y),
  dolly: lim(a.dolly + b.dolly, EYE_MOST.dolly),
});
