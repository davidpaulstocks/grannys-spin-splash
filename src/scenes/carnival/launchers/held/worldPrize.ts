/**
 * One blaster a world (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md decision 2, P5): the villain holds the
 * launcher `rungsPerWorld()` rungs above the best one owned, and winning it marks the ones it passes as
 * owned too, silently. Pure over the ladder; `heldPrize` reads the save and is put into the seam here.
 */

import { saveManager } from '../../../../systems/SaveManager';
import { rewardSeam } from '../../reward/rewardSeam';
import { rungsPerWorld } from '../../reward/rewardSwitch';
import { LADDER } from '../../shop/launcherEconomy';
import { bestOwnedRung } from '../../shop/shopNext';

/** The launcher the villain holds for a player who owns `owned`: `rungs` up, the last one when the ladder ends sooner, null when nothing is above. */
export function prizeFor(
  owned: readonly string[],
  ladder: readonly string[],
  rungs: number,
): string | null {
  const best = bestOwnedRung(owned, ladder);
  if (best >= ladder.length - 1) return null;
  return ladder[Math.min(ladder.length - 1, best + Math.max(1, rungs))] ?? null;
}

/** The launcher the villain holds now. */
export function heldPrize(): string | null {
  return prizeFor(saveManager.load().unlockedGuns, LADDER, rungsPerWorld());
}

rewardSeam.worldPrize = heldPrize;
