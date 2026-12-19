/**
 * The bus has stopped at the place's treasure chest: it waits for the next tap (or a moment), then
 * bursts open and reveals what it holds, the next blaster on the ladder (a blaster's slam reveal
 * follows) or, when there is none to give, a heap of coins (`placeChest.ts`). Kept out of `TourBus`.
 */

import type Phaser from 'phaser';

import { placeChestBlaster, placeChestOpened } from '../../../systems/funnel';
import { saveManager } from '../../../systems/SaveManager';
import { markBlasterBought, sincePaidBlaster } from '../blasterPause';
import { openBusPrize } from '../BusPrize';
import type { BusMapStage } from '../bus/BusMapStage';
import { CHEST_AUTO_OPEN_MS } from './placeChest.data';
import { applyChest, chestContents } from './placeChest';

/** What the opening asks of the ride around it. */
export interface ChestHooks {
  /** The ride runs at its normal speed (a tap must open the chest, not speed the ride up). */
  readonly hold: (on: boolean) => void;
}

/** Resolves on the next press of the scene's pointer, or after `ms`. */
function tapOrWait(scene: Phaser.Scene, ms: number): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = (): void => {
      if (done) return;
      done = true;
      scene.input.off('pointerdown', finish);
      timer.remove();
      resolve();
    };
    const timer = scene.time.delayedCall(ms, finish);
    scene.input.on('pointerdown', finish);
  });
}

/** Opens the chest of `placeId` (once): resolves when the bus may drive on. */
export async function openPlaceChest(
  scene: Phaser.Scene,
  stage: BusMapStage,
  placeId: string,
  hooks: ChestHooks,
): Promise<void> {
  const save = saveManager.load();
  const held = chestContents(save, placeId, sincePaidBlaster(Date.now()));
  const next = applyChest(save, placeId, held);
  hooks.hold(true);
  await tapOrWait(scene, CHEST_AUTO_OPEN_MS);
  placeChestOpened(placeId);
  if (held.kind === 'blaster') {
    markBlasterBought(Date.now());
    placeChestBlaster(held.gunId);
  }
  await new Promise<void>((resolve) =>
    openBusPrize({
      scene,
      fx: stage.fx,
      chest: stage.chestImage(),
      haul: {
        save: next,
        coins: held.kind === 'coins' ? held.coins : 0,
        blasterIds: held.kind === 'blaster' ? [held.gunId] : [],
      },
      screenAt: () => stage.chestFeet(),
      onReveal: () => hooks.hold(true),
      onDone: resolve,
    }),
  );
  hooks.hold(false);
}
