/** Starts the depth stage for a carnival scene (called once from the breakthrough hook): the arm's survival marks and, with the arm on, the stage. */

import Phaser from 'phaser';

import { breakthroughSession } from '../../../systems/btSession';
import { dioramaWanted } from '../../../r3d/diorama/dioramaFlag';
import { flatLite } from '../../../phone1/flatState';
import { setDebugHook } from '../../../utils/debugHook';
import { marksCrossed } from '../rush/rushRules';
import { DEPTH_ALIVE_MARKS_S, DEPTH_ON } from './depth.data';
import { depthAlive, depthArm } from './depthArm';
import { DepthStage } from './DepthStage';

export function attachDepth(scene: Phaser.Scene): void {
  if (!DEPTH_ON) return;
  const arm = depthArm();
  // The Garden diorama has its own floor, shadows and sizes (src/r3d/diorama/).
  const place = (scene as unknown as { _placeId?: string })._placeId;
  const stage = arm === 'on' && !dioramaWanted(place) && !flatLite() ? new DepthStage(scene) : null;
  setDebugHook('__depthDebug', (show?: boolean) => {
    if (show !== undefined) stage?.show(show);
    return { arm, ...stage?.info() };
  });
  const session = breakthroughSession();
  let seen = session.liveMs;
  const onUpdate = (): void => {
    const now = session.liveMs;
    for (const s of marksCrossed(DEPTH_ALIVE_MARKS_S, seen, now)) depthAlive(arm, s);
    seen = now;
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate),
  );
}
