/**
 * The blaster hand-over (2026-12-07, after Poki's second playtest). Four players in eleven had
 * the coins for a new blaster on the results screen and none of them pressed its button; nobody
 * in twenty-one recordings ever saw a blaster reveal, the most exciting thing in the game. So a
 * blaster is no longer something to find and buy: when one has been earned (the next on the
 * ladder can be paid for, or a better one is owned and Granny still holds the starter), it is
 * bought, put in her hands and shown off, by itself, a moment after the stars land. A player who
 * presses play before that moment gets it first and then goes on to the gig.
 */

import type Phaser from 'phaser';

import { saveManager } from '../../systems/SaveManager';
import { blasterToHandOver } from '../../systems/Rewards';
import { UnlockManager } from '../../systems/UnlockManager';
import { buyGunWithReveal, equippedGun, revealIfOwned } from '../../ui/gunPurchase';

/** How long after the results screen opens the hand-over starts by itself: the stars have landed. */
const HANDOVER_DELAY_MS = 1700;

export interface Handover {
  /**
   * Hands a blaster over now if one is waiting; `then` runs when its reveal has closed. Returns
   * false when there is nothing to hand over (or it has already been done): carry on as usual.
   */
  run(then?: () => void): boolean;
}

/** Arms the hand-over for this visit to the results screen. `onChanged` runs after every hand-over. */
export function createHandover(scene: Phaser.Scene, onChanged: () => void): Handover {
  let spent = false;
  const run = (then?: () => void): boolean => {
    if (spent) return false;
    spent = true;
    const pick = blasterToHandOver(saveManager.load());
    if (!pick) return false;
    const closed = (): void => {
      onChanged();
      then?.();
    };
    if (pick.buy) return buyGunWithReveal(scene, pick.id, closed);
    const previous = equippedGun();
    new UnlockManager(saveManager).selectGun(pick.id);
    return revealIfOwned(scene, pick.id, previous, closed);
  };
  scene.time.delayedCall(HANDOVER_DELAY_MS, () => run());
  return { run };
}
