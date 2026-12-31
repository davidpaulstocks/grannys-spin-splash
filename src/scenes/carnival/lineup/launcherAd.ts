/**
 * The Line-Up's one rewarded video (the owner, 2026-12-23: "maybe watch a video to unlock the next
 * gun"): a gold clapperboard on the next launcher's card wins it for keeps. Poki's rules, as the
 * Show's GET IT NOW followed them (`ui/gunTrial.ts`): the clapperboard, never green, a standard
 * button beside it of the same size; offered only for the next launcher, only when the SDK can show
 * a video, and once until a run has finished (an event limit, not a clock: `adBlasterReady`); and
 * when no video was shown nothing at all happens.
 */

import { AD_MUTE_HOOKS } from '../../../audio/AudioBus';
import * as poki from '../../../poki';
import { adIsRunning, adManager } from '../../../systems/AdManager';
import { blasterTried } from '../../../systems/funnel';
import { saveManager } from '../../../systems/SaveManager';
import { adBlasterReady, noteAdBlasterGranted } from '../../../ui/gunTrial';
import { withPrize } from '../prize/prizeRules';
import { passedRungs } from '../shop/shopNext';

/** Whether the clapperboard may be offered (pure over its facts). */
export function clapperOffered(f: {
  readonly nextId: string | null;
  readonly ready: boolean;
  readonly sdk: boolean;
  readonly running: boolean;
}): boolean {
  return f.nextId !== null && f.ready && f.sdk && !f.running;
}

/** The facts now, for the next launcher `nextId`. */
export function clapperNow(nextId: string | null): boolean {
  return clapperOffered({
    nextId,
    ready: adBlasterReady(),
    sdk: poki.rewardedAvailable() || import.meta.env.DEV,
    running: adIsRunning(),
  });
}

let asking = false;

/** Plays the video; only if it was shown is launcher `id` owned and in her hands. Resolves whether it was. */
export async function launcherAfterAd(id: string): Promise<boolean> {
  if (asking) return false;
  asking = true;
  try {
    const watched = await adManager.playRewarded(AD_MUTE_HOOKS);
    if (!watched) return false;
    const save = saveManager.load();
    if (save.unlockedGuns.includes(id)) return false;
    // The rungs it passes are owned with it, as when it is bought.
    const owned = [...save.unlockedGuns, ...passedRungs(save.unlockedGuns, id)];
    saveManager.save(withPrize({ ...save, unlockedGuns: owned }, id));
    noteAdBlasterGranted();
    blasterTried();
    return true;
  } finally {
    asking = false;
  }
}
