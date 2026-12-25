/**
 * The pure rules of PICK (unit-tested in `tests/unit/pickRules.test.ts`): which two launchers are
 * offered, whether an offer may open now, and which one a press or the clock takes.
 *
 * The cards are the next two launchers above the best one owned (`shopNextLaunchers`). Taking the left
 * (lower) one leaves the right one as the next offer's left card, so "the one not taken is the left card
 * next time" holds; taking the right (higher) one passes the left by, because the shop never sells a
 * rung below the best one owned (`shopNext.ts`: it would be a downgrade in her hands). Either way the
 * price is the bar's, the lower one's: the player is never charged more for the better card.
 */

import { shopNextLaunchers } from '../shop/shopNext';
import { PICK } from './pick.data';

export type Side = 'left' | 'right';

/** The two launchers on offer, left then right, or null when fewer than two are left to sell. */
export function pickOffer(
  owned: readonly string[],
  ladder: readonly string[],
): readonly [string, string] | null {
  const two = shopNextLaunchers(owned, ladder, 2);
  return two.length === 2 ? [two[0], two[1]] : null;
}

/** What the scene shows right now that an offer must keep clear of. */
export interface PickContext {
  /** Hand-overs of this session before this one (0 for the first). */
  readonly handoversBefore: number;
  readonly boss: boolean;
  readonly bossUp: boolean;
  readonly cardUp: boolean;
  readonly coldOpen: boolean;
  readonly finale: boolean;
  readonly winMoment: boolean;
}

/** Whether the hand-over now may be a pick: never the first of a session, never over a boss, card, cold open, win or the finale. */
export function pickAllowed(c: PickContext): boolean {
  if (c.handoversBefore < PICK.freeHandovers) return false;
  return !(c.boss || c.bossUp || c.cardUp || c.coldOpen || c.finale || c.winMoment);
}

/** The half of the screen a press at logical `x` is in, given the middle `midX`. */
export function sideOf(x: number, midX: number): Side {
  return x < midX ? 'left' : 'right';
}

/**
 * What a press at `elapsedMs` on `side` decides, or the clock: the side taken and how ('tap' / 'auto'),
 * or null while the choice is still open (a press in the first `ignoreMs` is not a choice).
 */
export function pickResult(
  elapsedMs: number,
  press: Side | null,
): { side: Side; how: 'tap' | 'auto' } | null {
  if (press && elapsedMs >= PICK.ignoreMs) return { side: press, how: 'tap' };
  if (elapsedMs >= PICK.autoMs) return { side: 'left', how: 'auto' };
  return null;
}

/** The picture box of a card: the design size, never wider than 0.86 of its half of the screen. */
export function cardBox(portrait: boolean, halfWidth: number): number {
  return Math.min(portrait ? PICK.boxUpright : PICK.boxSideways, halfWidth * 0.86);
}
