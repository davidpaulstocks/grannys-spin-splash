/**
 * The eight ways a boss's missile moves (pure, unit-tested). Two things make an archetype: the
 * shape of its line through the air (a gentle arc, a high lob, a wide boomerang curve) and a small
 * stray about that line (a weave, a hop, a corkscrew). The stray fades in after the throw and is
 * gone before the play line, so every missile crosses the line exactly where its warning says.
 */

import type { MotionId } from './ammo.types';

export interface MotionShape {
  /** How high the line's curve is pulled above the straight path, as a share of its drop. */
  readonly lift: number;
  /** How far the curve is pulled sideways, as a share of the stage's width. */
  readonly swing: number;
  /** The stray's reach at full strength, px. */
  readonly reach: number;
  /** Swings (or hops, or turns) on the way down. */
  readonly swings: number;
}

export const MOTION: Readonly<Record<MotionId, MotionShape>> = {
  straight: { lift: 0.1, swing: 0, reach: 0, swings: 0 },
  tumble: { lift: 0.14, swing: 0, reach: 0, swings: 0 },
  lob: { lift: 0.8, swing: 0, reach: 0, swings: 0 },
  zigzag: { lift: 0.1, swing: 0, reach: 40, swings: 2 },
  wobble: { lift: 0.16, swing: 0, reach: 32, swings: 1.5 },
  boomerang: { lift: 0.24, swing: 0.34, reach: 0, swings: 0 },
  bounce: { lift: 0.1, swing: 0, reach: 50, swings: 3 },
  corkscrew: { lift: 0.1, swing: 0, reach: 28, swings: 2.5 },
  flutter: { lift: 0.2, swing: 0, reach: 44, swings: 2 },
};

/** The stray is at full strength between these shares of the air leg, and nothing outside them. */
export const STRAY = { inBy: 0.14, outFrom: 0.68, goneBy: 0.94 } as const;

/** A stray shorter than this in seconds of warning is scaled down, so a fast missile weaves less. */
export const FULL_REACH_WARN_S = 1.2;

const smooth = (k: number): number => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};

/** 0 to 1: how much of the stray shows at air share `u`. */
export function strayEnvelope(u: number): number {
  return (
    smooth(u / STRAY.inBy) * (1 - smooth((u - STRAY.outFrom) / (STRAY.goneBy - STRAY.outFrom)))
  );
}

const TAU = Math.PI * 2;
/** A triangle wave of period 1 from -1 to 1, starting at 0 and rising. */
const tri = (p: number): number => {
  const f = (((p + 0.25) % 1) + 1) % 1;
  return f < 0.5 ? f * 4 - 1 : 3 - f * 4;
};

export interface Stray {
  /** Px across the line (positive is toward the missile's own side). */
  readonly side: number;
  /** Px above the line (positive is up). */
  readonly up: number;
  /** Extra tilt of the picture, rad. */
  readonly tilt: number;
}

/**
 * Where a missile of `motion` sits about its line at air share `u`: `reach` px is the furthest it
 * strays, `seed` shifts the phase so a volley does not move as one.
 */
export function strayAt(motion: MotionId, u: number, reach: number, seed: number): Stray {
  const shape = MOTION[motion];
  if (reach <= 0 || shape.reach <= 0) return { side: 0, up: 0, tilt: 0 };
  const e = strayEnvelope(u) * reach;
  const p = u * shape.swings + seed;
  switch (motion) {
    case 'zigzag':
      return { side: tri(p) * e, up: 0, tilt: tri(p + 0.25) * 0.2 * (e / reach) };
    case 'wobble':
      return {
        side: (0.62 * Math.sin(p * TAU) + 0.33 * Math.sin(p * TAU * 2.3 + 1.1)) * e,
        up: 0.28 * Math.sin(p * TAU * 1.7) * e,
        tilt: 0,
      };
    case 'bounce':
      return { side: 0, up: Math.abs(Math.sin(p * Math.PI)) * e, tilt: 0 };
    case 'corkscrew':
      return { side: Math.sin(p * TAU) * e, up: Math.cos(p * TAU) * e * 0.55, tilt: 0 };
    case 'flutter':
      return { side: Math.sin(p * TAU) * e, up: 0, tilt: Math.cos(p * TAU) * 0.45 * (e / reach) };
    default:
      return { side: 0, up: 0, tilt: 0 };
  }
}

/** The stray's reach in px for a flight with `warnS` of warning: the archetype's own, by the boss's `amp`, less for a fast one. */
export function reachFor(motion: MotionId, amp: number, warnS: number): number {
  return MOTION[motion].reach * amp * Math.min(1, warnS / FULL_REACH_WARN_S);
}

/** How squashed a bouncing missile is at air share `u` (0 none, positive flattened), for the picture. */
export function bounceSquash(motion: MotionId, u: number, seed: number): number {
  if (motion !== 'bounce') return 0;
  const hop = Math.abs(Math.sin((u * MOTION.bounce.swings + seed) * Math.PI));
  return Math.max(0, 0.22 - hop) * strayEnvelope(u);
}
