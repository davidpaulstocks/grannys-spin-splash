/**
 * Dev-only: plays the Gold Record reveal over whatever scene is running, for any kind of prize and
 * any rarity, without touching the save (`__concertDebug.prize('granny', 2)`).
 */

import Phaser from 'phaser';

import { GUN_LADDER } from '../entities/gun/gun.data';
import { ClimaxFx } from '../scenes/show/climax/ClimaxFx';
import { prizeCard } from '../scenes/concert/path/applyPrize';
import { playGoldRecord } from '../scenes/concert/path/GoldRecordReveal';
import { rarityAfter, TOP_RARITY } from '../scenes/concert/path/recordRarity';
import { PRIZE_TABLE, type PrizeKind } from '../scenes/concert/prizePath.data';
import { SaveManager } from '../systems/SaveManager';
import { view } from '../utils/view';

const DEMO_COINS = 12345;
const DEMO_STEP = 5;

/** Plays the reveal for a prize of `kind` ending on `rarity` (0 common to 3 legendary). */
export function playPrizeDemo(scene: Phaser.Scene, kind: PrizeKind, rarity = 1): void {
  const prize = PRIZE_TABLE.find((p) => p.kind === kind) ?? { kind };
  const fx = new ClimaxFx(scene);
  const tick = (_t: number, dt: number): void => fx.update(dt);
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  const r = Math.min(TOP_RARITY, Math.max(0, rarity));
  const climbs = [0, 1, 2].map((i) => i < r);
  const blasterId = GUN_LADDER[3]?.id ?? null;
  const haul = {
    save: new SaveManager().load(),
    coins: DEMO_COINS,
    blasterIds: blasterId === null ? [] : [blasterId],
    steps: [DEMO_STEP],
  };
  void playGoldRecord({
    scene,
    fx,
    roll: { climbs, rarity: rarityAfter(climbs) },
    card: prizeCard(prize, haul),
    from: { x: view.centreX, y: view.bottom - 160 },
  }).then(() => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    fx.destroy();
  });
}
