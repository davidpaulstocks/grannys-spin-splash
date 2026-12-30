/** Hooks the Garden's length into a scene (one line in `btHook.ts`): the marks its padlocks use, and the alive marks of the arm while it is dealt. */

import Phaser from 'phaser';

import { breakthroughSession } from '../../../systems/btSession';
import { marksCrossed } from '../rush/rushRules';
import { GARDENLEN_DEALT, GARDENLEN_PLACE, QUICK_ALIVE_MARKS_S } from './gardenLen.data';
import { gardenLen } from './gardenLen';
import { useMarksFor } from './lockMarks';
import { quickAlive } from './quickMarks';

export function attachGardenLen(scene: Phaser.Scene): void {
  const s = scene as unknown as { _placeId: string };
  useMarksFor(s._placeId);
  if (!GARDENLEN_DEALT || s._placeId !== GARDENLEN_PLACE) return;
  const session = breakthroughSession();
  const arm = gardenLen();
  let seen = session.liveMs;
  const onUpdate = (): void => {
    const now = session.liveMs;
    for (const m of marksCrossed(QUICK_ALIVE_MARKS_S, seen, now)) quickAlive(arm, m);
    seen = now;
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate),
  );
}
