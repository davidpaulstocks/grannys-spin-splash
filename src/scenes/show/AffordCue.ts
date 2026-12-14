/**
 * The in-play celebration when the bank first reaches the next blaster's price during a show: its
 * picture bursts off the coin counter to the middle of the screen with a NEW flag for about a second
 * (the same burst the old gigs used), flies back to the counter and leaves a small badge there.
 * Nothing is bought and play never stops; the BUY waits for the end card or the map. Once a show.
 */

import { saveManager } from '../../systems/SaveManager';
import { celebrateBlaster } from '../game/BlasterPrize';
import { affordCueDue } from './affordRules';
import type { ShowKit } from './showKit';
import type { ShowState } from './showState';

/** Plays the cue the first time the show's bank reaches the next blaster. Call every frame while the show plays. */
export function maybeAffordCue(kit: ShowKit, state: ShowState): void {
  if (state.celebration) return;
  const haul = kit.pay.coins - state.bankedCoins;
  const gun = affordCueDue(saveManager.load(), haul, state.affordCued);
  if (!gun) return;
  state.affordCued = true;
  const at = kit.pay.coinSpot();
  celebrateBlaster(
    kit.scene,
    gun,
    () => at,
    () => undefined,
    at,
  );
}
