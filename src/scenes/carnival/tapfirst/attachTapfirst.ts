/** Sends `tapfirst`'s survival marks for a finger player (one line in `btHook.ts`); nothing for a mouse or with the switch off. */

import Phaser from 'phaser';

import { breakthroughSession } from '../../../systems/btSession';
import { marksCrossed } from '../rush/rushRules';
import { TAPFIRST } from './tapfirst.data';
import { tapfirstResult } from './tapfirstArm';
import { tapfirstAlive } from './tapfirstFunnel';

export function attachTapfirst(scene: Phaser.Scene): void {
  const session = breakthroughSession();
  const { arm, marked } = tapfirstResult();
  if (!marked) return;
  let seen = session.liveMs;
  const onUpdate = (): void => {
    const now = session.liveMs;
    for (const s of marksCrossed(TAPFIRST.marksS, seen, now)) tapfirstAlive(arm, s);
    seen = now;
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate));
}
