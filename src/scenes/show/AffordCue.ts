/**
 * The in-play celebration when the bank first reaches the next blaster's price during a show: its
 * picture bursts off the coin counter to the middle of the screen with a NEW flag for about a second
 * (the same burst the old gigs used), flies back to the counter and leaves a small badge there.
 * Nothing is bought and play never stops; the BUY waits for the end card or the map. Once a show.
 */

import type Phaser from 'phaser';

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
const BADGE = {
  dx: 0,
  dy: 74,
  width: 84,
  height: 52,
  depth: 400,
  flagY: -36,
  hitWidth: 150,
  hitHeight: 110,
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

/** The badge the cue leaves by the counter: tap it to buy the blaster and take it in hand now. */
function addBadge(
  kit: ShowKit,
  state: ShowState,
  id: string,
  at: { readonly x: number; readonly y: number },
): void {
  const scene = kit.scene;
  const x = at.x + BADGE.dx;
  const y = at.y + BADGE.dy;
  const picture = addRewardPicture(scene, x, y, BADGE.width, BADGE.height, { kind: 'gun', id });
  picture?.setDepth(BADGE.depth);
  const flag = scene.add
    .text(x, y + BADGE.flagY, 'NEW', textStyle('menuBody', COLOUR_HEX.ink, COLOUR_HEX.sunnyGold))
    .setOrigin(0.5)
    .setDepth(BADGE.depth + 1);
  const hit = scene.add
    .zone(x, y, BADGE.hitWidth, BADGE.hitHeight)
    .setDepth(BADGE.depth + 2)
    .setInteractive({ useHandCursor: true });
  const pulse = scene.tweens.add({
    targets: [picture, flag].filter(
      (o): o is Phaser.GameObjects.Image | Phaser.GameObjects.Text => !!o,
    ),
    scale: { from: 1, to: 1.14 },
    duration: 420,
    yoyo: true,
    repeat: -1,
  });
  hit.on('pointerdown', () => {
    equipNow(kit, state, id, () => {
      pulse.stop();
      picture?.destroy();
      flag.destroy();
      hit.destroy();
    });
  });
}
