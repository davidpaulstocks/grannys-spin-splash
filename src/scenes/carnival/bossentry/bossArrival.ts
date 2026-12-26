/**
 * The boss's arrival on the stage (`bossEntry.data.ts`): the heat at the screen's edges (gold with the
 * live entrance, a celebration, not a warning), the cheer balloons that give the first throws something
 * to pop, and the boss bar kept true while hits land in the entrance's second half.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { heatUp, type HeatAsk } from '../bosses/BossHeat';
import { restY } from '../bosses/moves/bossStage';
import type { BossHost } from '../bossHost.types';
import { BOSS_ENTRY, BOSS_LIVE_ENTRY_ON } from './bossEntry.data';
import { balloonSpots } from './bossEntryRules';

export { liveHittable } from './bossEntryRules';

/** What the arrival reads of the boss. */
export interface ArrivingBoss {
  readonly state: string;
  readonly hp: number;
  readonly maxHp: number;
  readonly name: string;
  readonly target: { readonly m: { readonly x: number }; readonly size: number };
}

/** The boss starts his entrance: the heat, and with the live entrance the balloons and the bar's watch. */
export function bossArrives(h: BossHost, heat: HeatAsk, boss: ArrivingBoss): void {
  if (!BOSS_LIVE_ENTRY_ON) return heatUp(h.scene, heat);
  heatUp(h.scene, { ...heat, gold: true });
  const b = h.bounds();
  const n = lightFx() ? BOSS_ENTRY.balloonsLight : BOSS_ENTRY.balloons;
  const size = boss.target.size;
  for (const at of balloonSpots(boss.target.m.x, restY(b, size), size, b.left, b.right, n))
    h.field.spawn(BOSS_ENTRY.balloonDef, { speedScale: BOSS_ENTRY.balloonSpeed, hpScale: 1, at });
  // The bar is only refreshed in the fight: while the entrance lasts, show the early hits on it.
  const watch = (): void => {
    if (boss.state !== 'intro') return void h.scene.events.off(Phaser.Scenes.Events.UPDATE, watch);
    if (boss.hp < boss.maxHp) h.hud.boss(boss.name, boss.hp / boss.maxHp);
  };
  h.scene.events.on(Phaser.Scenes.Events.UPDATE, watch);
  h.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    h.scene.events.off(Phaser.Scenes.Events.UPDATE, watch),
  );
}
