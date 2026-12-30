/** Starts `BossRead` for a carnival scene, and lands its bombs on the boss where they count (called from the depth-firing hook, in every place). */

import Phaser from 'phaser';

import type { CarnivalFire } from '../CarnivalFire';
import type { ScenePieces } from '../sceneHosts';
import { BossRead } from './BossRead';
import { landOnBoss } from './bossLanding';
import { bossRead, bossReadOn } from './bossReadOn';

export function attachBossRead(scene: Phaser.Scene, fire: CarnivalFire | undefined): void {
  bossRead.show = null;
  if (!bossReadOn()) return;
  const p = (scene as unknown as { _pieces(): ScenePieces })._pieces();
  const show = new BossRead(scene, p);
  bossRead.show = show;
  if (fire) landOnBoss(fire, () => p.boss());
  const E = Phaser.Scenes.Events;
  const onUpdate = (): void => show.update();
  scene.events.on(E.UPDATE, onUpdate);
  scene.events.once(E.SHUTDOWN, () => {
    scene.events.off(E.UPDATE, onUpdate);
    if (bossRead.show === show) bossRead.show = null;
    show.destroy();
  });
}
