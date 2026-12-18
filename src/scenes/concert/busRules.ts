/**
 * The tour bus's rules (pure, unit-tested): which ride asks for a commercial break, whether a
 * prize chest stands on the road, and the prizes a ride collects. (The road itself is
 * `bus/busMapRoute.ts`.)
 */

import type { SaveData } from '../../types/save';
import { BUS_BREAK_FROM_RIDE } from './bus.data';
import { claimablePrizes, claimPrize, stepsToNextPrize } from './prizePath';

/** True when ride number `ride` of a session (1 is the first) asks for a commercial break first. */
export function busBreakDue(ride: number): boolean {
  return ride >= BUS_BREAK_FROM_RIDE;
}

/** What a ride shows apart from the road: whether a prize chest is on the way, and how many places remain before the next one. */
export interface BusPlan {
  /** A big prize is waiting: the bus stops at a chest on the road. */
  readonly chest: boolean;
  /** Places still to free before the next big prize, once this ride's prize (if any) is taken. */
  readonly toGo: number;
}

/** The plan for the ride after `save` (the place just left already complete). */
export function busPlan(save: SaveData): BusPlan {
  return {
    chest: claimablePrizes(save).length > 0,
    toGo: stepsToNextPrize(collectPrizes(save).save),
  };
}

/** What a ride's chest holds: every prize waiting, paid together. */
export interface PrizeHaul {
  /** The save with every waiting prize claimed. */
  readonly save: SaveData;
  readonly coins: number;
  /** Blasters the prizes gave that were not owned before, in order. */
  readonly blasterIds: readonly string[];
  /** The steps claimed. */
  readonly steps: readonly number[];
}

/** Claims every prize waiting in `save` (normally one; an older save may have several); `rarity` multiplies the bonus coins (the Gold Record's). */
export function collectPrizes(save: SaveData, rarity = 1): PrizeHaul {
  let next = save;
  let coins = 0;
  const blasterIds: string[] = [];
  const steps = claimablePrizes(save);
  for (const _step of steps) {
    const claimed = claimPrize(next, rarity);
    coins += claimed.vault - next.vault;
    for (const id of claimed.unlockedGuns) {
      if (!next.unlockedGuns.includes(id)) blasterIds.push(id);
    }
    next = claimed;
  }
  return { save: next, coins, blasterIds, steps };
}
