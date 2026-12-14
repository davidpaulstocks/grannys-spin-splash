/**
 * The in-play celebration when the bank first reaches the next blaster's price during a show: its
 * picture bursts off the coin counter to the middle of the screen with a NEW flag for about a second
 * (the same burst the old gigs used), flies back to the counter and leaves a small badge there.
 * Nothing is bought and play never stops; the BUY waits for the end card or the map. Once a show.
 */

import { view } from '../../utils/view';
import { GUN_DEFS } from '../../entities/gun/gun.data';
import { createButton } from '../../ui/Button';
import { formatCount } from '../../utils/formatCount';
import { saveManager } from '../../systems/SaveManager';
import { addRewardPicture } from '../../ui/RewardParts';
import { COLOUR_HEX } from '../../utils/colour';
import { textStyle } from '../../utils/typography';
import { celebrateBlaster } from '../game/BlasterPrize';
import { affordCueDue } from './affordRules';
import { equipNow } from './PlayEquip';
import type { ShowKit } from './showKit';
import type { ShowState } from './showState';

/** The badge that stays by the counter: where it sits from the coin, its picture size and depth. */
const OFFER = {
  dx: 0,
  dy: 96,
  width: 130,
  height: 80,
  depth: 400,
  flagY: -52,
  buyY: 74,
  buyWidth: 150,
  aboveFire: 190,
} as const;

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
    () => addBadge(kit, state, gun.id, at),
    at,
  );
}

/** The offer the cue leaves by the counter: the blaster's picture over a coin-and-price button. Tap it to buy and take the blaster in hand now. */
function addBadge(
  kit: ShowKit,
  state: ShowState,
  id: string,
  at: { readonly x: number; readonly y: number },
): void {
  const scene = kit.scene;
  const price = GUN_DEFS.find((g) => g.id === id)?.cost ?? 0;
  // The offer stands over the FIRE button, where the thumb already is, not up by the coin counter.
  const fire = kit.fireButton.centre;
  const x = Math.min(view.right - OFFER.width, Math.max(view.left + OFFER.width, fire.x));
  const box = scene.add.container(x, fire.y - OFFER.aboveFire).setDepth(OFFER.depth);
  void at;
  const picture = addRewardPicture(scene, 0, 0, OFFER.width, OFFER.height, { kind: 'gun', id });
  const flag = scene.add
    .text(0, OFFER.flagY, 'NEW', textStyle('menuBody', COLOUR_HEX.ink, COLOUR_HEX.sunnyGold))
    .setOrigin(0.5);
  const buy = createButton(scene, {
    x: 0,
    y: OFFER.buyY,
    label: formatCount(price),
    icon: 'coin',
    variant: 'secondary',
    size: 'md',
    minWidth: OFFER.buyWidth,
    onClick: () =>
      equipNow(kit, state, id, () => {
        pulse.stop();
        box.destroy();
      }),
  });
  box.add([...(picture ? [picture] : []), flag, buy]);
  const pulse = scene.tweens.add({
    targets: box,
    scale: { from: 1, to: 1.1 },
    duration: 420,
    yoyo: true,
    repeat: -1,
  });
}
