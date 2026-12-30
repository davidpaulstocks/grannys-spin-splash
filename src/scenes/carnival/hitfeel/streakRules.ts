/** The rules of the chain at the hit (pure, unit-tested). */

import { featureOn } from '../../../systems/featureSwitch';
import type { JuiceLayer } from '../../../audio/hits/juiceSynth';
import { BROKEN, CHAINFEEL_ON, CHAINFEEL_PARAM, STAMP, STREAK_BUZZ } from './streakLook.data';

let on: boolean | null = null;
export const chainFeelOn = (): boolean => (on ??= featureOn(CHAINFEEL_PARAM, CHAINFEEL_ON));

interface Pt {
  readonly x: number;
  readonly y: number;
}

/** The count `ms` after its stamp: from the point struck to its place `to`; null once it is there. `scale` is against its size at rest. */
export function stampAt(
  ms: number,
  hit: Pt,
  to: Pt,
): { x: number; y: number; scale: number } | null {
  const S = STAMP;
  if (ms >= S.flyMs) return null;
  const from = { x: hit.x, y: hit.y - S.upPx };
  const land = Math.min(1, Math.max(0, ms) / S.standMs);
  const size = S.settled + (S.land - S.settled) * (1 - land) ** 2;
  if (ms <= S.standMs) return { ...from, scale: size };
  const t = (ms - S.standMs) / (S.flyMs - S.standMs);
  // Slow to leave, quick to arrive: it is thrown to the launcher.
  const k = t * t * (3 - 2 * t);
  return {
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k,
    scale: S.settled + (1 - S.settled) * k,
  };
}

/** How long a finger's screen buzzes at link `n`, ms (0: not at all). */
export function buzzFor(n: number): number {
  const B = STREAK_BUZZ;
  return n < B.from ? 0 : Math.min(B.maxMs, B.ms + B.perLink * (n - B.from));
}

/** The sound of a chain of `was` that has just dropped to `n`: two soft falling notes, or nothing. */
export function brokenLayers(was: number, n: number): JuiceLayer[] {
  const B = BROKEN;
  if (was < B.from || n >= was) return [];
  return [
    { voice: 'chime', rate: B.high, gain: B.gain, delayS: 0 },
    { voice: 'chime', rate: B.low, gain: B.gain * 0.8, delayS: B.gapS },
  ];
}
