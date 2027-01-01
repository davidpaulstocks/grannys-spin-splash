/** Hooks the Garden's length into a scene (one line in `btHook.ts`): the marks its padlocks use, and the alive marks of the arm while it is dealt. */

import Phaser from 'phaser';

import { armMarkTicker } from '../../../systems/armMarks';
import { GARDENLEN_MARKS } from '../../../systems/armMarks.data';
import { breakthroughSession } from '../../../systems/btSession';
import { GARDENLEN_DEALT, GARDENLEN_PLACE } from './gardenLen.data';
import { gardenLen } from './gardenLen';
import { resetExpress } from './express';
import { useMarksFor } from './lockMarks';

export function attachGardenLen(scene: Phaser.Scene): void {
  const s = scene as unknown as { _placeId: string };
  useMarksFor(s._placeId);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => resetExpress());
  if (!GARDENLEN_DEALT || s._placeId !== GARDENLEN_PLACE) return;
  const session = breakthroughSession();
  const tick = armMarkTicker(GARDENLEN_MARKS, gardenLen(), session.liveMs);
  const onUpdate = (): void => tick(session.liveMs);
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate),
  );
}
