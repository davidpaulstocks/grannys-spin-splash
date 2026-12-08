/**
 * Encore: when a show dries out, a rewarded video (once a show) lets it resume where it dried out:
 * the same act, the same musicians on stage at half speed, wetness at ENCORE_WETNESS, coins kept.
 * Poki's rules (as `ui/gunTrial.ts` keeps them): the reward is given only when a video was shown;
 * when none was, nothing at all happens, with no message, and the button stays as it was.
 */

import type Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../../audio/AudioBus';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import { GAME_WIDTH } from '../../config';
import { MAX_SPINNER_SPEED } from '../../entities/spinner/spinner.data';
import type { WorldDef } from '../../entities/world/world.types';
import { adManager } from '../../systems/AdManager';
import { encoreWatched } from '../../systems/funnel';
import type { ShowKit } from './showKit';
import { ENCORE_SPEED_SHARE, ENCORE_WETNESS, fullBand } from './showRules';
import { startPlay, type ShowState } from './showState';
import { seatPans } from './ShowWall';

/** True from the press until the video has finished, so a second press cannot ask for a second video. */
let asking = false;

/** Whether an Encore may be offered now: the show has dried out and has not used its one. */
export function encoreOffered(state: ShowState): boolean {
  return state.driedOut && !state.encoreUsed;
}

/** Shows the rewarded video. Resolves true only when it was shown (and the funnel is told), false when it was not. */
export async function watchEncoreVideo(scene: Phaser.Scene, placeId: string): Promise<boolean> {
  if (asking) return false;
  asking = true;
  try {
    const watched = await adManager.playRewarded(AD_MUTE_HOOKS);
    if (!watched || !scene.sys.isActive()) return false;
    encoreWatched(placeId);
    return true;
  } finally {
    asking = false;
  }
}

/** Puts the show back in play where it dried out. */
export function resumeFromEncore(
  world: WorldDef,
  kit: ShowKit,
  state: ShowState,
  now: number,
): void {
  state.encoreUsed = true;
  state.driedOut = false;
  state.phase = 'play';
  state.wetness = ENCORE_WETNESS;
  state.actMs = 0;
  state.dryMs = 0;
  state.progress = 0;
  for (const spinner of kit.wall.spinners) {
    spinner.locked = false;
    spinner.currentSpeed = MAX_SPINNER_SPEED * ENCORE_SPEED_SHARE;
  }
  kit.meter.reset();
  kit.pay.graceFrom(now);
  kit.hud.setProgress(0);
  audioOrchestra.start(world.id, seatPans(world, fullBand(world), GAME_WIDTH));
  startPlay(state);
}
