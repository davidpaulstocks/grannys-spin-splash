/** How the ship rolls and what swings with it: pure sums, unit-tested (`worldShip.test.ts`). The deck stays where the aim is; the sea, the horizon and everything that hangs move against it. */

import { DECK_ROLL_PERIOD_MS } from '../../../entities/world/deckRoll';

/** One roll, seconds: the old Pirate Ship's own (`entities/world/deckRoll.ts`). */
export const ROLL_S = DECK_ROLL_PERIOD_MS / 1000;
export const ROLL = {
  /** The furthest the horizon leans, radians, and how far it lifts and drops (a share of the view's height). */
  lean: 0.026,
  lift: 0.0065,
  /** How far a hanging thing swings, radians, and how long after the deck. */
  swing: 0.15,
  lateS: 0.5,
} as const;

export interface Roll {
  /** The horizon's lean, radians. */
  readonly lean: number;
  /** Its lift, a share of the view's height. */
  readonly lift: number;
  /** What hangs swings by this, radians. */
  readonly swing: number;
}

/** The roll at `t` seconds: the lift runs a quarter of a roll behind the lean, as the old deck's did. */
export function rollAt(t: number): Roll {
  const a = (t / ROLL_S) * Math.PI * 2;
  const late = ((t - ROLL.lateS) / ROLL_S) * Math.PI * 2;
  return {
    lean: Math.sin(a) * ROLL.lean,
    lift: Math.cos(a) * ROLL.lift,
    swing: Math.sin(late) * ROLL.swing + Math.sin(late * 2.7) * ROLL.swing * 0.16,
  };
}

/** A dolphin's leap at `k` (0 to 1): how far along, how high (0 to 1), its nose's turn (radians). */
export function leapAt(k: number): { readonly along: number; readonly up: number; readonly turn: number } {
  const c = Math.max(0, Math.min(1, k));
  return { along: c, up: 4 * c * (1 - c), turn: (0.5 - c) * 1.9 };
}

/** One swell's place between the horizon (0) and the ship (1) at `t`, of `n` that follow each other. */
export const swellAt = (t: number, i: number, n: number, periodS: number): number => {
  const v = t / periodS + i / n;
  return v - Math.floor(v);
};
