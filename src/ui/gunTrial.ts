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
import { UnlockManager } from '../systems/UnlockManager';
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
/** The finished-run count when a blaster was last had for a video (in memory: a session's limit). */
let lastGrantRun = -1;

/**
 * Whether the "get it now" video may be offered. The owner (2026-12-07): players must not be able
 * to "watch ads over and over again to unlock all the guns"; the offer is only ever for the next
 * blaster up the ladder (`canTryBlaster`), and after one has been taken the next waits for a
 * finished run: an event limit, not a clock (Poki lists internal ad timers as an anti-pattern).
 */
export function adBlasterReady(): boolean {
  return adManager.runsCompleted > lastGrantRun;
}

/** A blaster was had for a video (here or in the Carnival's Line-Up): the next offer waits for a finished run. */
export function noteAdBlasterGranted(): void {
  lastGrantRun = adManager.runsCompleted;
}

/**
 * GET IT NOW (2026-12-07; Poki's advice on the owner's earlier game: "players can either get the
 * new skins by watching an ad or by continuing to play"). Plays the rewarded video; if it was
 * watched, blaster `gunId` is the player's for keeps and in Granny's hands. Resolves true then,
 * false when no video was shown (and nothing at all has happened, as Poki requires).
 */
export async function getGunAfterAd(scene: Phaser.Scene, gunId: string): Promise<boolean> {
  if (asking) return false;
  asking = true;
  try {
    const watched = await adManager.playRewarded(AD_MUTE_HOOKS);
    if (!watched || !scene.scene.isActive()) return false;
    blasterTried();
    const unlocks = new UnlockManager(saveManager);
    unlocks.grantGun(gunId);
    unlocks.selectGun(gunId);
    noteAdBlasterGranted();
    return true;
  } finally {
    asking = false;
  }
}

/** The video button beside TRY AGAIN and in a preview: the blaster is won, and a gig starts with it. */
export async function tryGunAfterAd(scene: Phaser.Scene, gunId: string): Promise<void> {
  if (!(await getGunAfterAd(scene, gunId))) return;
  scene.scene.start('GameScene', trialGig(saveManager.load(), gunId));
}
