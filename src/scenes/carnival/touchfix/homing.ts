/** How hard a chasing bomb follows its creature: a finger's is stronger (it cannot judge a mover's lead), a mouse's is as it was. */

import { TOUCHFIX } from './touchfix.data';
import { mouseHomeNow } from '../mousefix/homeNow';
import { fixing } from './touchfixRules';

const PLAIN = { turn: 1, stretch: 1 } as const;
const FINGER = { turn: TOUCHFIX.homingTurnMul, stretch: TOUCHFIX.homingStretchMul } as const;

/** The turn-rate and stretch multiples for a chase now. */
export const homing = (): { readonly turn: number; readonly stretch: number } =>
  fixing() ? FINGER : (mouseHomeNow.value ?? PLAIN);
