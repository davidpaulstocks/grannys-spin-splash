/**
 * What the shop sells next and what a purchase writes (pure, unit-tested in `tests/unit/shopNext.test.ts`).
 *
 * The bug this answers (the owner on his phone, 2026-12-24, an older save holding the dragon): saves from
 * before the Carnival's catalogue own launchers out of its order, so the first launcher they lack can sit
 * far BELOW the best one they own. The shop sold that rung: the gold went, it was owned, and nothing
 * changed in her hands ("my gold went down, but I didn't see the gun in my hand change"). The shop now
 * sells only the first launcher above the best one owned, so every purchase is an upgrade that is put in
 * her hands; a gap below is never offered, and nothing already owned is ever charged for.
 */

import { CARNIVAL_LADDER } from '../launchers/catalogRules';
import { rewardOn } from '../reward/rewardSwitch';

/** The ladder rung of the best launcher in `owned` (-1 when none of them is on the ladder). */
export function bestOwnedRung(owned: readonly string[], ladder: readonly string[]): number {
  let best = -1;
  for (const id of owned) best = Math.max(best, ladder.indexOf(id));
  return best;
}

/** The `n` launchers the shop sells next, lowest first: those above the best one owned that are not owned. */
export function shopNextLaunchers(
  owned: readonly string[],
  ladder: readonly string[],
  n: number,
): string[] {
  const best = bestOwnedRung(owned, ladder);
  return ladder.filter((id, i) => i > best && !owned.includes(id)).slice(0, Math.max(0, n));
}

/** The launcher the shop sells next (null once nothing above the best one owned is left). */
export function shopNextLauncher(
  owned: readonly string[],
  ladder: readonly string[],
): string | null {
  return shopNextLaunchers(owned, ladder, 1)[0] ?? null;
}

/**
 * The rungs a win of `id` passes on the way up, not yet owned: they become owned with it, silently
 * (`launchers/held/worldPrize.ts`). None for the next rung, for one below the best owned, or with the
 * new win and wheel off.
 */
export function passedRungs(
  owned: readonly string[],
  id: string,
  ladder: readonly string[] = CARNIVAL_LADDER,
): string[] {
  if (!rewardOn()) return [];
  const best = bestOwnedRung(owned, ladder);
  return ladder.filter((g, i) => i > best && i < ladder.indexOf(id) && !owned.includes(g));
}

/** What a purchase needs from the save. */
export interface BuySave {
  readonly unlockedGuns: readonly string[];
  readonly selectedGunId: string;
}

/**
 * The save after buying `id` for `price` out of `gold`, all in one write: the gold taken, the launcher
 * owned and in her hands. Null (nothing charged, nothing written) when it is owned already or the gold
 * does not cover it.
 */
export function commitPurchase<T extends BuySave>(
  save: T,
  id: string,
  price: number,
  gold: number,
): { save: T & { carnivalGold: number }; gold: number } | null {
  if (save.unlockedGuns.includes(id) || !(gold >= price)) return null;
  const left = Math.max(0, gold - Math.max(0, price));
  return {
    save: {
      ...save,
      unlockedGuns: [...save.unlockedGuns, ...passedRungs(save.unlockedGuns, id), id],
      selectedGunId: id,
      carnivalGold: Math.floor(left),
    },
    gold: left,
  };
}
