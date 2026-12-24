/**
 * Which launchers are handed over and when (pure, unit-tested in `tests/unit/handover.test.ts`; the
 * numbers and the reason in `handover.data.ts`). The purchase itself is still the shop's own
 * (`LauncherShop._buy`, `commitPurchase`: gold, ownership and the launcher in her hands in one write).
 */

import { CARNIVAL_LADDER } from '../launchers/catalogRules';
import { HANDOVER } from './handover.data';
import { BUY } from './shop.data';

/** Whether `next` (the launcher the shop sells next) is one of those handed over: ladder rungs 1 to `lastRung`. */
export function isHandover(
  next: string | null,
  ladder: readonly string[] = CARNIVAL_LADDER,
): boolean {
  if (!next) return false;
  const rung = ladder.indexOf(next);
  return rung >= 1 && rung <= HANDOVER.lastRung;
}

/** The gap a purchase of `next` keeps from the last one, ms: the hand-over gap, else the shop's 30 s. */
export function buyGapMs(next: string | null): number {
  return isHandover(next) ? HANDOVER.gapMs : BUY.minGapMs;
}

/**
 * Whether a milestone now tops the bank up to `next`'s price: a hand-over rung, and a shot of the
 * player's own this round when it is counted (an idle tab is never handed launchers). The gap is
 * kept by the opening (`handoverOpens`), not here: a padlock inside the gap still fills the bar, and
 * the launcher comes out once the gap has passed (on 24 December a hand-over at a world's start made
 * the next two padlocks, 4 and 17 s later, pay nothing toward the next one).
 */
export function handoverDue(next: string | null, ownShots?: number): boolean {
  if (!isHandover(next)) return false;
  return ownShots === undefined || ownShots > 0;
}

/**
 * Whether a full bar for `next` may open by itself now, for a hand-over rung (null for any other: the
 * shop's own rule, `affordSession.auto`, decides). A hand-over never waits on the buy card, and
 * never opens while a villain is out (a launcher mid-fight would break the pull and the lend).
 */
export function handoverOpens(
  next: string | null,
  full: boolean,
  sinceBuyMs: number,
  bossOut = false,
): boolean | null {
  if (!isHandover(next)) return null;
  return full && !bossOut && sinceBuyMs >= HANDOVER.gapMs;
}
