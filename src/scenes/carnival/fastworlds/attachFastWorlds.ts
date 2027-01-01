/** As the villain comes, whatever of the next world is not in yet is asked for again: the fight is the last quiet line before the flight. */

import Phaser from 'phaser';

import { prefetchNextWorld } from '../prefetchNext';
import { nextPlaceId } from '../freed/freedRules';
import { fetchAhead } from '../win/winPrefetch';
import { fastWorldsOn } from './fastWorlds';

export function attachFastWorlds(scene: Phaser.Scene, placeId: string): void {
  if (!fastWorldsOn()) return;
  const s = scene as unknown as { _boss: object | null };
  const { UPDATE, SHUTDOWN } = Phaser.Scenes.Events;
  const look = (): void => {
    if (!s._boss) return;
    scene.events.off(UPDATE, look);
    fetchAhead(scene, placeId);
    prefetchNextWorld(scene, nextPlaceId(placeId) ?? '');
  };
  scene.events.on(UPDATE, look);
  scene.events.once(SHUTDOWN, () => scene.events.off(UPDATE, look));
}
