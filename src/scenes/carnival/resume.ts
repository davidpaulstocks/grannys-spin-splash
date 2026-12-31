/**
 * Where the Carnival picks up: a world freed is kept in the save (all three padlocks, so the
 * journey's `isPassed` and `nextPlace` agree with it), and the next launch starts at the first world
 * not yet freed with its cold open, never back at the Garden. A first launch is the Garden and the
 * teaching hand. A `?place=` in a test link wins.
 */

import { wheelOn } from './wheel/wheelArm';
import { launchPlan } from './wheel/wheelState';
import { AD_MUTE_HOOKS } from '../../audio/AudioBus';
import { msSinceFirstGameplayStart } from '../../poki';
import { earlyBreakBlocked } from '../../systems/breakGate';
import { adManager } from '../../systems/AdManager';
import { nextPlace, recordShow } from '../../systems/Journey';
import { saveManager } from '../../systems/SaveManager';
import type { SaveData } from '../../types/save';
import { raiseWorldCurtain } from '../../worldflash/curtainDoor';
import { withPack } from './worlds/worldPacks';

/** The stars a freed world is kept at (all of its padlocks). */
export const FREED_STARS = 3;

/** The world a launch starts in (pure over the save): the one to play next, the Garden for a fresh save or a finished journey. */
export function resumePlace(save: SaveData): string {
  // Under the wheel a returning player lands where the wheel chose (a world mid-way is resumed).
  if (wheelOn() && !isFirstLaunch(save)) return launchPlan(save).place;
  return nextPlace(save) ?? 'garden';
}

/** Whether the launch is the player's first ever (no world freed): it gets the teaching hand and the Garden. */
export function isFirstLaunch(save: SaveData): boolean {
  return !Object.values(save.showStars).some((n) => n > 0);
}

/** Keeps a freed world in the save (coins are score only, so the bank is untouched). */
export function keepFreed(placeId: string): void {
  saveManager.save(recordShow(saveManager.load(), placeId, FREED_STARS, 0).save);
}

let busy = false;

/**
 * The one natural stop in the Carnival: a world is won, its wrap-up has played, and the next world
 * is about to load. A world finished counts as a run for `AdManager`, so no break is asked for
 * before the first world is complete, nor (the early gate, `breakGate.ts`) before two worlds are finished and
 * three minutes have passed since the first play; Poki decides itself whether a break actually shows. Never
 * called mid-fight, after a loss or on a retry. Audio is muted and keys swallowed for the break by
 * `AdManager`; Poki's gameplay is already stopped at the win. Runs `go` (load the next world)
 * afterwards, one call at a time.
 */
export async function betweenWorlds(go: () => void, nextId?: string): Promise<void> {
  if (busy) return;
  busy = true;
  adManager.recordRunCompleted();
  try {
    const early = earlyBreakBlocked(adManager.runsCompleted, msSinceFirstGameplayStart());
    if (!early && adManager.shouldShowCommercialBreak())
      await adManager.playCommercialBreak(AD_MUTE_HOOKS);
  } catch {
    // A failed break never gates play.
  }
  const cross = (): void => {
    busy = false;
    raiseWorldCurtain(nextId);
    go();
  };
  // The next world's gang was fetched while this one played, so this is at once; if it is still on its way the last picture stays up.
  if (nextId) withPack(nextId, cross);
  else cross();
}
