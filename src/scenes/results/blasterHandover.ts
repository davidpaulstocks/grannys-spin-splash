/**
 * The blaster hand-over and the walk-on (2026-12-07, after Poki's playtests).
 *
 * Hand-over: across thirty recordings nobody ever pressed the button that buys a blaster, so a
 * blaster is not something to find and buy. When one has been earned (the next on the ladder can
 * be paid for, or a better one is owned and Granny still holds the first), it is bought and put
 * in her hands by itself a moment after the stars land, with a shout and confetti; the next gig
 * is its reveal. (For one build the hand-over played the full reveal film: both players who met
 * it left during or straight after it, so the film is back to being something a player opens.)
 *
 * Walk-on: players who had just won stars sat on the results screen and left. After a gig that
 * was passed the screen now goes on to the next gig by itself; touching anything on it first
 * means the player is choosing for themselves, and it waits.
 */

import type Phaser from 'phaser';

import { playStarChime } from '../../audio/ResultsMusic';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import { saveManager } from '../../systems/SaveManager';
import { blasterToHandOver } from '../../systems/Rewards';
import { UnlockManager } from '../../systems/UnlockManager';
import { spawnConfetti } from '../../entities/waterParticle/splashVFX';
import { addRewardPicture } from '../../ui/RewardParts';
import { showToast } from '../../ui/Toast';
import { COLOUR } from '../../utils/colour';
import { CENTRE_X, PATH_CENTRE_Y, SLOT_CENTRE_Y } from './resultsLayout';

/** How long after the results screen opens the hand-over happens by itself: the stars have landed. */
const HANDOVER_DELAY_MS = 1700;
/** How long after the results screen opens it walks on to the next gig, untouched. */
const WALK_ON_MS = 4200;
/** The new blaster's picture bursting in over the card: its box, where it grows from, and its timing, ms. */
const POP = {
  width: 460,
  height: 250,
  depth: 900,
  from: 0.2,
  inMs: 320,
  holdMs: 1300,
  outMs: 260,
} as const;
const HANDOVER_CHIME = 2;
const HANDOVER_CONFETTI = [COLOUR.sunnyGold, COLOUR.grannyPink, COLOUR.waterBlue] as const;

export interface Handover {
  /** Hands a blaster over now if one is waiting (once a visit); true when one was handed over. */
  run(): boolean;
}

/** Buys (when it has to be) and equips the blaster that has been earned; its name, or null when there is none. */
export function handOverNow(): { readonly id: string; readonly name: string } | null {
  const pick = blasterToHandOver(saveManager.load());
  if (!pick) return null;
  const unlocks = new UnlockManager(saveManager);
  if (pick.buy && !unlocks.buy({ kind: 'gun', id: pick.id })) return null;
  unlocks.selectGun(pick.id);
  return { id: pick.id, name: GUN_DEFS.find((g) => g.id === pick.id)?.name ?? '' };
}

/** Arms the hand-over for this visit to the results screen. `onChanged` runs after a hand-over. */
export function createHandover(scene: Phaser.Scene, onChanged: () => void): Handover {
  let spent = false;
  const run = (): boolean => {
    if (spent) return false;
    spent = true;
    const pick = handOverNow();
    if (!pick) return false;
    const name = pick.name;
    playStarChime(HANDOVER_CHIME);
    spawnConfetti(scene, CENTRE_X, SLOT_CENTRE_Y, HANDOVER_CONFETTI);
    showToast(scene, CENTRE_X, PATH_CENTRE_Y, `NEW! ${name}`);
    const picture = addRewardPicture(scene, CENTRE_X, SLOT_CENTRE_Y, POP.width, POP.height, {
      kind: 'gun',
      id: pick.id,
    });
    if (picture) {
      const full = picture.scale;
      picture.setDepth(POP.depth).setScale(full * POP.from);
      scene.tweens.add({ targets: picture, scale: full, duration: POP.inMs, ease: 'Back.easeOut' });
      scene.tweens.add({
        targets: picture,
        alpha: 0,
        delay: POP.inMs + POP.holdMs,
        duration: POP.outMs,
        onComplete: () => picture.destroy(),
      });
    }
    onChanged();
    return true;
  };
  scene.time.delayedCall(HANDOVER_DELAY_MS, () => run());
  return { run };
}

/** Walks on to the next gig after a pause, unless the player touches the screen first. */
export function armWalkOn(scene: Phaser.Scene, go: () => void): void {
  const timer = scene.time.delayedCall(WALK_ON_MS, go);
  scene.input.once('pointerdown', () => timer.remove());
}
