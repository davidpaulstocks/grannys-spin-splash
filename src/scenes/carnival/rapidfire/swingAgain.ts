/** A swinger hurt but not finished gets one more go of swings before it is hauled up (rapid fire), keeping its splashes. */

import { RAPID_SWING } from './rapidfire.data';
import { swingAgain } from './rapidRules';

const used = new WeakSet<object>();

/** Call each frame for a live piece: when it is about to be hauled up hurt, its clock goes back whole swings so it swings on. */
export function swingKeep(t: {
  readonly def: { readonly behaviour: string };
  readonly hits: number;
  readonly m: { age: number };
}): void {
  if (t.def.behaviour !== 'swing' || !swingAgain(t.m.age, t.hits > 0, used.has(t))) return;
  used.add(t);
  t.m.age -= RAPID_SWING.period * RAPID_SWING.againSwings;
}
