/**
 * The mega (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.5) as pure rules: while the huge
 * balloon hangs in the air a marker on the ground tightens to its splash and a shadow grows under it;
 * where it lands, from stage 2, an aftershock ring wider still follows. Unit-tested in
 * `tests/unit/payMega.test.ts`.
 */

import type { Pt } from '../launcherRules';
import { MEGA } from './payload.data';

/** Where a straight shot from (x, y) along `angle` with `left` px to go comes down. */
export function landingOf(x: number, y: number, angle: number, left: number): Pt {
  return { x: x + Math.cos(angle) * left, y: y + Math.sin(angle) * left };
}

/** The marker and shadow at `progress` (0 just thrown, 1 landed) of a mega whose splash is `splash` px. */
export interface MegaMarker {
  /** The marker ring's radius, px: wide at first, tightening to the splash. */
  readonly ring: number;
  readonly ringAlpha: number;
  /** The shadow's radius, px, and its darkness: small and faint at first, growing as it falls. */
  readonly shadow: number;
  readonly shadowAlpha: number;
  /** The target on the spot: this many times its own size, closing in to 1 as it falls. */
  readonly centre: number;
}

/** The marker of a mega at `progress` of its flight. */
export function megaMarker(progress: number, splash: number): MegaMarker {
  const p = Math.max(0, Math.min(1, progress));
  // It closes in faster as the balloon comes down.
  const close = p * p;
  return {
    ring: splash * (MEGA.markerStartMul + (1 - MEGA.markerStartMul) * close),
    ringAlpha: MEGA.markerAlpha * Math.min(1, 0.35 + p),
    shadow: splash * (MEGA.shadowStart + (MEGA.shadowEnd - MEGA.shadowStart) * p),
    shadowAlpha: MEGA.shadowAlpha * (0.3 + 0.7 * p),
    centre: MEGA.centreStartMul + (1 - MEGA.centreStartMul) * close,
  };
}

/** The aftershock a landing leaves: when it comes, ms after, and how wide, px (null before its stage). */
export function aftershockOf(
  aftershock: number,
): { readonly ms: number; readonly r: number } | null {
  return aftershock > 0 ? { ms: MEGA.aftershockMs, r: aftershock } : null;
}
