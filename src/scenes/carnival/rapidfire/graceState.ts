/** The time of each creature's last splash, for the grace on its hit circle (rapid fire). */

import { radiusFor } from './rapidRules';
import { fingerWiden } from '../touchfix/fingerWiden';

const lastHit = new Map<number, number>();
let clock = 0;

/** The scene's time, ms. */
export function setClock(now: number): void {
  clock = now;
}

/** Creature `id` took a splash at scene time `now`. */
export function markHit(id: number, now: number): void {
  clock = now;
  lastHit.set(id, now);
}

/** Ms since creature `id` was last splashed (Infinity: never). */
export function sinceHit(id: number, now: number = clock): number {
  const at = lastHit.get(id);
  return at === undefined ? Infinity : Math.max(0, now - at);
}

export function forgetHits(): void {
  lastHit.clear();
}

/** The hit circle `r` of creature `t` in rapid fire: wider for the set pieces' moves and just after a splash. */
export const rapidRadius = (
  t: { readonly id: number; readonly def: { readonly behaviour: string } },
  r: number,
): number => fingerWiden(radiusFor(t.def.behaviour, r, sinceHit(t.id)));
