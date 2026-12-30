/** Starts the clear boss look for a carnival scene, in every place (called once beside the finish look it takes over from). */

import Phaser from 'phaser';

import { hostOf } from '../jeopardy/jeopardyHost';
import { bossClearOn } from './bossClearOn';
import { DazedLook } from './DazedLook';

export function attachBossClear(scene: Phaser.Scene): void {
  if (!bossClearOn()) return;
  const look = new DazedLook(hostOf(scene));
  const E = Phaser.Scenes.Events;
  // After the scene's own update, so the ring and stars sit where he is drawn this frame.
  const onUpdate = (_t: number, ms: number): void => look.update(ms);
  scene.events.on(E.POST_UPDATE, onUpdate);
  scene.events.once(E.SHUTDOWN, () => {
    scene.events.off(E.POST_UPDATE, onUpdate);
    look.destroy();
  });
}
