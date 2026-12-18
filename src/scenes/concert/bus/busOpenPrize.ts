/**
 * The bus has stopped at its prize: the chest turns into a Gold Record that bursts open, its
 * rarity climbs and it flips over into what it held (`path/GoldRecordReveal`); the prize is then
 * saved and a blaster's slam reveal plays (`BusPrize`). Kept out of `TourBus` so that file stays small.
 */

import type Phaser from 'phaser';

import { prizeRarity } from '../../../systems/funnel';
import { saveManager } from '../../../systems/SaveManager';
import { view } from '../../../utils/view';
import { markBlasterBought, prizeBlasterWaitMs, sinceBlasterBought } from '../blasterPause';
import { openBusPrize } from '../BusPrize';
import { collectPrizes } from '../busRules';
import { prizeCard } from '../path/applyPrize';
import { playGoldRecord } from '../path/GoldRecordReveal';
import { coinMultiplier, RECORD_RARITIES, rollRecord } from '../path/recordRarity';
import { claimablePrizes, prizeAt } from '../prizePath';
import type { BusMapStage } from './BusMapStage';

/** What the reveal asks of the ride around it. */
export interface RecordHooks {
  /** The ride runs at its normal speed again (a tap had made it fast), and a tap must not speed it while the record plays. */
  readonly hold: (on: boolean) => void;
}

/** Plays the Gold Record reveal and then claims and shows the prize; resolves when the bus may drive on. */
export async function openRecordPrize(
  scene: Phaser.Scene,
  stage: BusMapStage,
  hooks: RecordHooks,
): Promise<void> {
  const save = saveManager.load();
  const first = (save.prizesClaimed ?? []).length === 0;
  const roll = rollRecord(first);
  const nextStep = claimablePrizes(save)[0];
  const holdsBlaster = nextStep !== undefined && prizeAt(nextStep)?.kind === 'blaster';
  const wait = prizeBlasterWaitMs(holdsBlaster, sinceBlasterBought(Date.now()));
  // Two blasters never land inside one pause: a prize blaster is queued until the pause is over.
  if (wait > 0) await new Promise<void>((resolve) => scene.time.delayedCall(wait, () => resolve()));
  const haul = collectPrizes(save, coinMultiplier(roll.rarity));
  const step = haul.steps[0];
  const prize = step === undefined ? null : prizeAt(step);
  if (!prize) {
    saveManager.save(haul.save);
    return;
  }
  if (haul.blasterIds.length > 0) markBlasterBought(Date.now());
  const from = stage.chestImage() ? stage.chestFeet() : { x: view.centreX, y: view.centreY };
  prizeRarity(RECORD_RARITIES[roll.rarity] ?? 'common');
  await stage.clearChest();
  hooks.hold(true);
  await playGoldRecord({ scene, fx: stage.fx, roll, card: prizeCard(prize, haul), from });
  await new Promise<void>((resolve) =>
    openBusPrize({
      scene,
      fx: stage.fx,
      chest: null,
      haul,
      onReveal: () => hooks.hold(true),
      onDone: resolve,
    }),
  );
  hooks.hold(false);
}
