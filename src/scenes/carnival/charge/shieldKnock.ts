/** A full blast knocks the boss's shield aside for a moment: while it is aside his guard counts as open (no bounce, weak point bare). */

import { BLAST } from './charge.data';

let until = -Infinity;

const clock = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Knocks the shield aside for `ms` (default `BLAST.shieldKnockMs`). */
export function knockShield(ms: number = BLAST.shieldKnockMs): void {
  until = clock() + ms;
}

/** True while the shield is knocked aside. */
export function shieldKnocked(): boolean {
  return clock() < until;
}

/** Forgets any knock (a new world). */
export function resetShieldKnock(): void {
  until = -Infinity;
}
