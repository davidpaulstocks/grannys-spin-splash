/**
 * The wind-up, as the player sees it (pure): while a boss readies an attack it holds up what it is
 * about to throw, and each boss handles its missile its own way (raises it, twirls it, juggles it,
 * revs it up). `w` is how far through the tell it is (0 to 1), `ms` a running clock.
 */

import type { TellId } from './ammo.types';

export interface HeldPose {
  /** Px from the boss's shoulder. */
  readonly dx: number;
  readonly dy: number;
  readonly rot: number;
  /** Share of the missile's own size. */
  readonly scale: number;
  readonly alpha: number;
}

const TAU = Math.PI * 2;
const clamp01 = (k: number): number => Math.min(1, Math.max(0, k));
const easeOut = (k: number): number => 1 - (1 - clamp01(k)) * (1 - clamp01(k));
/** Overshoots a little past 1 and settles: a thing popped into a hand. */
const popIn = (k: number): number => {
  const c = clamp01(k) - 1;
  return 1 + 2.2 * c * c * c + 1.2 * c * c;
};

/** The held missile is this many times its flying size at the end of the tell. */
export const HELD_SCALE = 1.45;

/** Where and how the held missile is shown. */
export function heldPose(tell: TellId, w: number, ms: number): HeldPose {
  const s = ms / 1000;
  const grow = popIn(w * 2.5) * HELD_SCALE;
  switch (tell) {
    case 'raise':
      return {
        dx: Math.sin(ms / 22) * 3 * w,
        dy: -46 * easeOut(w),
        rot: Math.sin(ms / 60) * 0.08 * w,
        scale: grow,
        alpha: 1,
      };
    case 'twirl':
      return { dx: 0, dy: -10 * w, rot: s * 14, scale: grow, alpha: 1 };
    case 'pump':
      return {
        dx: 0,
        dy: 0,
        rot: 0,
        scale: grow * (1 + 0.16 * Math.sin(s * TAU * 4) * w),
        alpha: 1,
      };
    case 'juggle':
      return {
        dx: Math.sin(w * TAU * 2) * 16,
        dy: -Math.abs(Math.sin(w * Math.PI * 2)) * 74,
        rot: w * TAU * 2,
        scale: grow,
        alpha: 1,
      };
    case 'rev':
      return {
        dx: Math.sin(ms / 14) * 5 * w,
        dy: Math.cos(ms / 17) * 3 * w,
        rot: Math.sin(ms / 19) * 0.06 * w,
        scale: grow,
        alpha: 1,
      };
    case 'aim':
      return {
        dx: 0,
        dy: 6 * Math.sin(s * TAU * 1.5),
        rot: 0,
        scale: grow * (1 + 0.06 * Math.sin(ms / 60)),
        alpha: 1,
      };
    case 'conjure':
      return {
        dx: Math.cos(ms / 150) * 18,
        dy: Math.sin(ms / 150) * 18 - 14 * w,
        rot: 0,
        scale: HELD_SCALE * (0.55 + 0.45 * easeOut(w)),
        alpha: clamp01(w * 1.6),
      };
    case 'wind':
      return {
        dx: 0,
        dy: 0,
        rot: Math.sin(s * TAU * 6) * 0.34 * w,
        scale: grow,
        alpha: 1,
      };
  }
}
