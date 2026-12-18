/**
 * The first show's warm start (Breakthrough strategy A3): a new player's first coin must land in
 * under three seconds, so seat 1 is already spinning at a medium speed, with its colour open, on
 * the first frame, and stays so behind the first-launch PLAY gate until GO.
 */

import type { Spinner } from '../../entities/spinner/Spinner';
import { FIRST_SHOW_WARM_HOLD_MS, FIRST_SHOW_WARM_SPEED } from './showRules';

/** The speed seat `seat` (0 is the first) starts at: warm for the first seat of a first show, else still. */
export function warmSpeedFor(firstShow: boolean, seat: number): number {
  return firstShow && seat === 0 ? FIRST_SHOW_WARM_SPEED : 0;
}

/** What the warm-up needs of a colour layer. */
export interface WarmBloom {
  preOpen(spinner: Spinner): void;
}

/** Warms the first musician of a first show and opens its colour; a no-op in any other show. */
export function applyFirstShowWarmup(
  spinners: readonly Spinner[],
  firstShow: boolean,
  bloom: WarmBloom | null,
): void {
  spinners.forEach((spinner, seat) => {
    const speed = warmSpeedFor(firstShow, seat);
    if (speed <= 0) return;
    spinner.warmTo(speed, FIRST_SHOW_WARM_HOLD_MS);
    bloom?.preOpen(spinner);
  });
}
