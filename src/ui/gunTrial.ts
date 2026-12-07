/**
 * TRY IT: the game's one rewarded ad. A blaster the player has seen blast but
 * cannot afford yet can be tried for one gig after watching a video. It is the
 * blaster the player is already looking at and wanting, the choice is theirs
 * (OK sits beside it, the same size), and nothing is taken away by saying no.
 * The trial is the gig itself: the blaster is not added to the save, so the
 * next gig is played with the player's own.
 *
 * Poki's rules this follows: the reward is given only when the video was
 * shown; when it was not (no ad to show, an ad blocker, the player closed it)
 * nothing at all happens, with no message, and the button stays as it was.
 */

import type Phaser from 'phaser';

import { AD_MUTE_HOOKS } from '../audio/AudioBus';
import { WORLD_DEFS } from '../entities/world/world.data';
import { adManager } from '../systems/AdManager';
import { blasterTried } from '../systems/funnel';
import { frontier, isVenueOpen, playGig } from '../systems/Progress';
import { saveManager } from '../systems/SaveManager';
import { PLAYER_CLICKED } from '../systems/startRound';
import type { GameSceneData } from '../types/sceneData';
import type { SaveData } from '../types/save';

/** True from the tap until the ad has finished, so a second tap cannot ask for a second ad. */
let asking = false;

/** The gig a trial is played in: the next one in the world the player is in (pure over the save). */
export function trialGig(save: SaveData, gunId: string): GameSceneData {
  const chosen = WORLD_DEFS.find((w) => w.id === save.selectedWorldId);
  const worldId =
    chosen && isVenueOpen(save, chosen) ? chosen.id : frontier(save, WORLD_DEFS).venueId;
  return {
    grannyId: save.selectedGrannyId,
    gunId,
    worldId,
    gig: playGig(save, worldId),
    ...PLAYER_CLICKED,
  };
}

/** Shows the rewarded ad and, only if it was shown, starts one gig with blaster `gunId`. */
export async function tryGunAfterAd(scene: Phaser.Scene, gunId: string): Promise<void> {
  if (asking) return;
  asking = true;
  try {
    const watched = await adManager.playRewarded(AD_MUTE_HOOKS);
    if (!watched || !scene.scene.isActive()) return;
    blasterTried();
    const save = saveManager.load();
    if (!save.triedGuns.includes(gunId)) {
      saveManager.save({ ...save, triedGuns: [...save.triedGuns, gunId] });
    }
    scene.scene.start('GameScene', trialGig(saveManager.load(), gunId));
  } finally {
    asking = false;
  }
}
