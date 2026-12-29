/** What the full files ask while the pull feel applies: each answers "as before" (null or zero) when it does not. Set by `attachDepthFire`, so this file reaches nothing else (no import cycle). */

import { nearSnapExtra } from './pullFeelRules';
import { PULLFEEL } from './pullfeel.data';

/** On while depth firing is live in the scene and the switch is on; `nearY` follows whichever Garden is seen. */
export const feelState: { on: boolean; place: { span: { nearY: number } } | null } = {
  on: false,
  place: null,
};

/** The live numbers, or null. */
export function feel(): typeof PULLFEEL | null {
  return feelState.on ? PULLFEEL : null;
}

/** Extra snap for a creature at height `y`. */
export function snapExtraAt(y: number): number {
  return feelState.on && feelState.place ? nearSnapExtra(y, feelState.place.span.nearY) : 0;
}
