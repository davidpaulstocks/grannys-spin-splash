/**
 * The place's treasure chest, split in two so the hand-over never waits on it: `grantPlaceChest`
 * gives and saves what it holds the moment the ride opens (the blaster owned and equipped, or the
 * coins banked), so no tap or skip can lose it and the next place is built with the blaster
 * already in Granny's hands; `burstPlaceChest` is the picture of it, the bus stopping at the chest
 * which bursts open. The blaster's slam plays later, over the next place (`chestHandover.ts`).
 */

import type Phaser from 'phaser';

import { placeChestBlaster, placeChestOpened } from '../../../systems/funnel';
import { saveManager } from '../../../systems/SaveManager';
import { markBlasterBought, sincePaidBlaster } from '../blasterPause';
import { openBusPrize } from '../BusPrize';
import type { BusMapStage } from '../bus/BusMapStage';
import { CHEST_AUTO_OPEN_MS } from './placeChest.data';
import { applyChest, chestContents, type ChestContents } from './placeChest';

/** What the chest gave. */
export interface ChestGrant {
  readonly held: ChestContents;
  /** The blaster Granny held before (the slam counts POWER up from it). */
  readonly previousGunId: string;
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

/** Gives and saves the chest of `placeId` (once, as the ride opens). */
export function grantPlaceChest(placeId: string): ChestGrant {
  const save = saveManager.load();
  const held = chestContents(save, placeId, sincePaidBlaster(Date.now()));
  saveManager.save(applyChest(save, placeId, held));
  placeChestOpened(placeId);
  if (held.kind === 'blaster') {
    markBlasterBought(Date.now());
    placeChestBlaster(held.gunId);
  }
  return { held, previousGunId: save.selectedGunId };
}

/** The bus has stopped at the chest: it bursts open (after a press or a moment); resolves when the bus may drive on. */
export async function burstPlaceChest(
  scene: Phaser.Scene,
  stage: BusMapStage,
  grant: ChestGrant,
): Promise<void> {
  await tapOrWait(scene, CHEST_AUTO_OPEN_MS);
  const { held } = grant;
  await new Promise<void>((resolve) =>
    openBusPrize({
      scene,
      fx: stage.fx,
      chest: stage.chestImage(),
      coins: held.kind === 'coins' ? held.coins : 0,
      blasterId: held.kind === 'blaster' ? held.gunId : null,
      screenAt: () => stage.chestFeet(),
      onDone: resolve,
    }),
  );
}
