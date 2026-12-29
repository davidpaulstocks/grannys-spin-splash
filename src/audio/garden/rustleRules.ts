/** What a rustle sounds like from where it is (pure, unit-tested). */

import { COVER_EAR, RUSTLE_SOUND } from './rustle.data';

export interface Rustle {
  readonly breaths: readonly (readonly [atS: number, level: number])[];
  readonly gain: number;
  readonly hz: number;
  readonly pan: number;
  readonly lenS: number;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** `force` about 1 (the tell is gentler); `pan` -1 to 1 overrides the cover's own. */
export function rustleFor(coverId: string, force: number, pan?: number): Rustle {
  const ear = (Object.hasOwn(COVER_EAR, coverId) ? COVER_EAR[coverId] : undefined) ?? {
    depth: 0.5,
    pan: 0,
  };
  const r = RUSTLE_SOUND;
  const tell = force <= r.tellForce;
  const breaths = tell ? r.tell : r.burst;
  const last = breaths[breaths.length - 1]?.[0] ?? 0;
  return {
    breaths,
    gain:
      (tell ? r.tellGain : r.burstGain * clamp(force, 0, 1.2)) * (1 - (1 - r.farGain) * ear.depth),
    hz: r.hz * Math.pow(r.farHz / r.hz, ear.depth),
    pan: clamp(pan ?? ear.pan, -1, 1),
    lenS: last + r.breathS,
  };
}

/** How long to wait so that the tell leads the face by its lead: none when the creature is already nearer than that. */
export const tellDelayMs = (peekInMs: number): number =>
  Math.max(0, peekInMs - RUSTLE_SOUND.leadMs);
