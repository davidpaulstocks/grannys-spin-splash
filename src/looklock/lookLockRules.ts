/** The look lock's rules (pure, unit-tested). */

import type { Tier } from '../r3d/quality/quality.data';

/** Where a world's look stands: nothing asked for, waiting for the stage, locked to the stage, locked to the paintings. */
export type LookPhase = 'off' | 'pending' | 'stage' | 'painted';

/** What a phase becomes when `to` is settled: only a pending world is decided, and once. */
export function settled(phase: LookPhase, to: 'stage' | 'painted'): LookPhase {
  return phase === 'pending' ? to : phase;
}

/** Whether the stage may be shown at once (under the curtain, with no fade) rather than gated: the world is still being decided. */
export const revealAtOnce = (phase: LookPhase): boolean => phase === 'pending';

/** Whether a slow device may take the 3D away mid-world: never with the lock on; only a hopeless failure (an error, a lost context) does. */
export const slowMayLeave = (lock: boolean): boolean => !lock;

const ORDER: readonly Tier[] = ['flat', 'reduced', 'mid', 'full'];

/** The lower of two deferred tier steps (a session only steps down), `null` meaning none. */
export function lowestTier(a: Tier | null, b: Tier): Tier {
  if (!a) return b;
  return ORDER.indexOf(a) <= ORDER.indexOf(b) ? a : b;
}

/** A step that would show the flat painting is never deferred to: with the lock on the lowest the 3D goes is `reduced`. */
export const floorTier = (t: Tier, lock: boolean): Tier => (lock && t === 'flat' ? 'reduced' : t);
