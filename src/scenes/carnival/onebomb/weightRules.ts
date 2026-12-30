/** Pure rules of a throw's weight: its pace, the push of the camera, the landing's thump (unit-tested). */

import { PACE_CUT } from '../fastfirst/fastfirst.data';
import { directNow } from '../fastfirst/fastFirst';
import { PACE, PUSH, RELEASE, THUMP } from './onebomb.weight.data';

const unit = (v: number): number => Math.max(0, Math.min(1, v));

/** The pace's lean now: the weighty throw's, less the more direct the launcher in hand is. */
export const paceNow = (): number => PACE * (1 - PACE_CUT * directNow());

/** The pace at `p` of the way against the mean: fast off the pouch, slower as it goes away. The whole way takes the mean's time. */
export function paceAt(p: number, k: number = paceNow()): number {
  return Math.sqrt((1 + k) ** 2 - 4 * k * unit(p));
}

/** The share of the flight's time still to come at `p` of the way. */
export const timeLeft = (p: number, k: number = paceNow()): number =>
  1 - (1 + k - paceAt(p, k)) / (2 * k);

/** How far the push has gone `ms` after the release, 0 to 1 and back: in at once, out slowly. */
export function pushAt(ms: number): number {
  if (ms < 0 || ms >= PUSH.ms) return 0;
  const t = ms / PUSH.ms;
  return t < 0.3 ? t / 0.3 : 1 - ((t - 0.3) / 0.7) ** 0.8;
}

export const pushOf = (power: number | null): number =>
  power === null ? PUSH.tap : PUSH.tap + (1 - PUSH.tap) * unit(power);

/** The thump of a landing at depth `u`. */
export function thumpFor(u: number, hit: boolean): { pitch: number; gain: number } {
  const d = unit(u);
  return {
    pitch: THUMP.near + (THUMP.far - THUMP.near) * d,
    gain: (THUMP.nearGain + (THUMP.farGain - THUMP.nearGain) * d) * (hit ? 1 : THUMP.miss),
  };
}

/** The whoosh's pitch for a pull of `power` (a tap is a middling one). */
export const whooshPitch = (power: number | null): number =>
  RELEASE.whooshLo + (RELEASE.whooshHi - RELEASE.whooshLo) * unit(power ?? 0.5);
