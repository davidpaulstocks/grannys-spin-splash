/** What an instrument pays (pure, with no Phaser or scene import so the saves and the economy can read it). */

import { SpinnerState } from '../../entities/spinner/spinner.types';

/** How often every instrument pays. */
export const PAY_TICK_MS = 500;

/** Coins per pay tick for one instrument, by how fast it is spinning. */
export const PAY_BY_STATE: Readonly<Record<SpinnerState, number>> = {
  [SpinnerState.STOPPED]: 0,
  [SpinnerState.SLOW]: 1,
  [SpinnerState.MEDIUM]: 2,
  [SpinnerState.FULL]: 4,
};

/** Coins one instrument pays on a tick while in `state`. */
export function payFor(state: SpinnerState): number {
  return PAY_BY_STATE[state];
}
