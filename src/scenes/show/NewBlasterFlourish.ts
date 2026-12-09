/**
 * A short, non-blocking "NEW" flourish when a show opens with a blaster the player has just
 * bought and not yet played with (owner, 2026-12-09: the new blaster must be in Granny's hands
 * from the first second, and shown to be). The blaster is already equipped by the purchase; this
 * only celebrates it for under a second: a chime, a burst of confetti over Granny and a NEW flag
 * that pops and fades. Nothing waits for it.
 */

import Phaser from 'phaser';

import { playStarChime } from '../../audio/ResultsMusic';
import { spawnConfetti } from '../../entities/waterParticle/splashVFX';
import { armPurchaseLock, isFreshPurchase } from '../../systems/purchaseLock';
import { saveManager } from '../../systems/SaveManager';
import { COLOUR, COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { view } from '../../utils/view';

/** The whole flourish lasts under this long, ms. */
export const FLOURISH_MS = 900;
const POP_IN_MS = 220;
const FADE_MS = 300;
const START_SCALE = 0.3;
const DEPTH = 800;
const CHIME_STARS = 2;
/** Where the flag and the confetti are, as a share of the way down the view (the centre across). */
const AT_Y = 0.62;
const CONFETTI = [COLOUR.sunnyGold, COLOUR.grannyPink, COLOUR.waterBlue] as const;

/** Plays the flourish for `name` over the stage; returns the flag so a caller may take it away early. */
export function playNewBlasterFlourish(scene: Phaser.Scene, name: string): Phaser.GameObjects.Text {
  const x = view.centreX;
  const y = view.top + view.height * AT_Y;
  playStarChime(CHIME_STARS);
  spawnConfetti(scene, x, y, CONFETTI, DEPTH);
  const flag = scene.add
    .text(x, y, `NEW! ${name}`, textStyle('displayM', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
    .setOrigin(0.5)
    .setDepth(DEPTH)
    .setScale(START_SCALE);
  scene.tweens.add({ targets: flag, scale: 1, duration: POP_IN_MS, ease: 'Back.easeOut' });
  scene.tweens.add({
    targets: flag,
    alpha: 0,
    delay: FLOURISH_MS - FADE_MS,
    duration: FADE_MS,
    onComplete: () => flag.destroy(),
  });
  return flag;
}

/**
 * Called as a show opens: a blaster bought since the last show and not yet played with arms the
 * purchase lock (this show now counts toward lifting it) and gets the flourish.
 */
export function armAndCelebrate(scene: Phaser.Scene, name: string): void {
  const save = saveManager.load();
  if (!isFreshPurchase(save)) return;
  saveManager.save(armPurchaseLock(save));
  playNewBlasterFlourish(scene, name);
}
