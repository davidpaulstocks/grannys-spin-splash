/**
 * The pure rules of PICK (unit-tested in `tests/unit/pickRules.test.ts`): which two launchers are
 * offered, whether an offer may open now, which press is a choice, and the world's speed as it ends.
 *
 * The cards are the next two launchers above the best one owned (`shopNextLaunchers`). Taking the left
 * (lower) one leaves the right one as the next offer's left card, so "the one not taken is the left card
 * next time" holds; taking the right (higher) one passes the left by, because the shop never sells a
 * rung below the best one owned (`shopNext.ts`: it would be a downgrade in her hands). Either way the
 * price is the bar's, the lower one's: the player is never charged more for the better card.
 *
 * A choice is a deliberate tap (`PickPresses`): a press that BEGINS after the grace, inside a card, and
 * lets go inside the same card. A press begun earlier (a player tapping at creatures as the cards rose),
 * a press outside the cards, and a press dragged off a card choose nothing and never hurry the clock.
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

/**
 * What decides the pick at `elapsedMs`: a card chosen by a deliberate tap, else the clock (the left card
 * at `autoMs`), else null while the choice is open.
 */
export function pickResult(
  elapsedMs: number,
  chosen: Side | null,
): { side: Side; how: 'tap' | 'auto' } | null {
  if (chosen) return { side: chosen, how: 'tap' };
  if (elapsedMs >= PICK.autoMs) return { side: 'left', how: 'auto' };
  return null;
}

/** Which card a press is on: 0 left, 1 right, null neither. */
export type CardHit = 0 | 1 | null;

/** Tracks presses on the cards and says when one is a choice (see the file's note). */
export class PickPresses {
  /** Pointer id to the card its press began on, for presses that may still choose. */
  private readonly _down = new Map<number, 0 | 1>();

  /** A press began at `elapsedMs` (since the cards rose) on `hit`. Returns the card pressed, to show it sink. */
  down(id: number, elapsedMs: number, hit: CardHit): CardHit {
    this._down.delete(id);
    if (elapsedMs < PICK.graceMs || hit === null) return null;
    this._down.set(id, hit);
    return hit;
  }

  /** A press let go on `hit`: the side chosen, or null. */
  up(id: number, hit: CardHit): Side | null {
    const began = this._down.get(id);
    this._down.delete(id);
    if (began === undefined || began !== hit) return null;
    return began === 0 ? 'left' : 'right';
  }

  /** The card a live press is holding down (the first one), or null. */
  held(): CardHit {
    for (const c of this._down.values()) return c;
    return null;
  }
}

/** The world's speed `msSinceFlight` after the chosen card began its flight: eased from slow back to full. */
export function easeOutScale(msSinceFlight: number): number {
  const k = Math.min(1, Math.max(0, msSinceFlight / PICK.easeOutMs));
  const e = k * k * (3 - 2 * k);
  return PICK.slowScale + (1 - PICK.slowScale) * e;
}

/** The share of the wait left at `elapsedMs` (1 at the rise, 0 at the automatic pick). */
export function timeLeftShare(elapsedMs: number): number {
  return Math.max(0, Math.min(1, 1 - elapsedMs / PICK.autoMs));
}
