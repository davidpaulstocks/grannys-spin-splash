/** What a hit takes in a duel, and his shield's cracks (pure, unit-tested). Damage is in his own hit points. */

import { HIT, PLAIN, SHIELD_HITS } from './duel.data';
import type { ShieldState } from './duel.types';

/** A hair over the exact share, so three full windows always finish him. */
const HAIR = 1 + 1e-9;

/** A hit on him. */
export interface HitIn {
  readonly weak: boolean;
  /** A PERFECT pull (its bonus counts only while he is open). */
  readonly perfect?: boolean;
  /** A blast's own bite, in hit points, in place of a throw's. */
  readonly chunk?: number;
}

/** The most one open window takes from a boss of `maxHp`. */
export const windowCap = (maxHp: number): number => (maxHp / HIT.rounds) * HAIR;

/**
 * What a window opening on a boss of `hp` may take: what is left of the pair of hearts he is on, so plain
 * hits before it never leave a round over; a whole third when less than half the pair is left.
 */
export function windowRoom(hp: number, maxHp: number): number {
  const third = maxHp / HIT.rounds;
  const left = hp - third * (Math.ceil(hp / third - 1e-6) - 1);
  return left < third / 2 ? windowCap(maxHp) : Math.min(windowCap(maxHp), left * HAIR);
}

/** Whether `taken` in this window is all it may take. */
export const windowSpent = (taken: number, maxHp: number, room = maxHp / HIT.rounds): boolean =>
  taken >= room * (1 - 1e-6);

/** What a hit on him while he is shut is multiplied by: `ageMs` into the fight, `sinceMs` after the last such hit. */
export function plainScale(ageMs: number, sinceMs: number): number {
  const steady = Math.min(1, Math.max(0, sinceMs) / PLAIN.everyMs);
  return steady * (1 + Math.max(0, ageMs - PLAIN.startMs) / PLAIN.rampMs);
}

/** Whether he is on his last pair of hearts. */
export const lastPair = (hp: number, maxHp: number): boolean => hp <= windowCap(maxHp);

/**
 * What a hit takes: `taken` is what this window has had already of its `room` (an open hit never goes
 * over it); `plain` is the band's say on a hit while he is shut.
 */
export function duelDamage(
  hit: HitIn,
  open: boolean,
  taken: number,
  maxHp: number,
  room = windowCap(maxHp),
  plain = 1,
): number {
  const blow = (maxHp / HIT.rounds / HIT.hitsPerWindow) * HAIR;
  const base = hit.chunk ?? blow * (hit.weak ? 1 : HIT.body);
  if (!open) return base * HIT.shutShare * (hit.chunk === undefined ? plain : 1);
  const d = base * (hit.perfect && hit.chunk === undefined ? HIT.perfectPull : 1);
  const left = Math.max(0, room - taken);
  // A crumb is not left for a heavy blow of its own.
  return left - d < blow * HIT.crumb ? left : d;
}

/** A hit on the shield: one crack, two, then it breaks for the round. */
export function crackShield(s: ShieldState): { shield: ShieldState; change: 'crack' | 'broken' } {
  const cracks = s.cracks + 1;
  return cracks >= SHIELD_HITS
    ? { shield: { up: false, cracks }, change: 'broken' }
    : { shield: { up: true, cracks }, change: 'crack' };
}
