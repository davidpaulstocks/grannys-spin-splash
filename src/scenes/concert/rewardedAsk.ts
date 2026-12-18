/**
 * The Concert's one gate to a rewarded video, shared by the gramophone and the "next one now"
 * chip: one ask at a time, audio faded and keys swallowed by the ad manager while it runs, and a
 * result of true only when the video was really shown (anything else changes nothing at all).
 */

import type Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../../audio/AudioBus';
import { adManager } from '../../systems/AdManager';
import { rewardedWatched } from '../../systems/funnel';

/** Items whose "next one now" video was watched (`chipKey`), kept for the whole session: one offer per item, no timer. */
export const itemOffers = new Set<string>();

/** Places whose golden gramophone has had its visit this session: at most one per place. */
export const gramophonePlaces = new Set<string>();

let asking = false;

/** True while a video is being asked for or shown. */
export function adInProgress(): boolean {
  return asking;
}

/** Shows the rewarded video; resolves true only when it was shown and the scene is still running. */
export async function askRewarded(
  scene: Phaser.Scene,
  what: 'gramophone' | 'item' | 'guestEncore',
): Promise<boolean> {
  if (asking) return false;
  asking = true;
  try {
    const watched = await adManager.playRewarded(AD_MUTE_HOOKS);
    if (!watched || !scene.sys.isActive()) return false;
    rewardedWatched(what);
    return true;
  } finally {
    asking = false;
  }
}
