/** What a hit takes in a duel, and his shield's cracks (pure, unit-tested). Damage is in his own hit points. */

import { HIT, SHIELD_HITS } from './duel.data';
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

/** Whether `taken` in this window is all it may take. */
export const windowSpent = (taken: number, maxHp: number): boolean =>
  taken >= (maxHp / HIT.rounds) * (1 - 1e-6);

/** Whether he is on his last pair of hearts. */
export const lastPair = (hp: number, maxHp: number): boolean => hp <= windowCap(maxHp);

/** What a hit takes: `taken` is what this window has had already (an open hit never goes over the cap). */
export function duelDamage(hit: HitIn, open: boolean, taken: number, maxHp: number): number {
  const blow = (maxHp / HIT.rounds / HIT.hitsPerWindow) * HAIR;
  const base = hit.chunk ?? blow * (hit.weak ? 1 : HIT.body);
  if (!open) return base * HIT.shutShare;
  const d = base * (hit.perfect && hit.chunk === undefined ? HIT.perfectPull : 1);
  return Math.max(0, Math.min(d, windowCap(maxHp) - taken));
}

/** A hit on the shield: one crack, two, then it breaks for the round. */
export function crackShield(s: ShieldState): { shield: ShieldState; change: 'crack' | 'broken' } {
  const cracks = s.cracks + 1;
  return cracks >= SHIELD_HITS
    ? { shield: { up: false, cracks }, change: 'broken' }
    : { shield: { up: true, cracks }, change: 'crack' };
}
