/** The dealt 3D arm's reports for a carnival scene (called once from the breakthrough hook): who was dealt what, the survival marks and the frame rate, per arm. */

import Phaser from 'phaser';

import { WORLD3D_ALIVE_MARKS_S, WORLD3D_FPS_AT_S } from '../../../r3d/world3d/world3d.data';
import { world3dArm } from '../../../r3d/world3d/world3dArm';
import {
  r3dOffAuto,
  world3dAlive,
  world3dDealt,
  world3dFps,
} from '../../../r3d/world3d/world3dFunnel';
import { breakthroughSession } from '../../../systems/btSession';
import { marksCrossed } from '../rush/rushRules';

export function attachWorld3d(scene: Phaser.Scene): void {
  const arm = world3dArm();
  // A device that cannot run it is in neither arm: it is counted once and nothing else is tagged.
  if (arm === 'auto') return r3dOffAuto();
  world3dDealt(arm);
  const session = breakthroughSession();
  let seen = session.liveMs;
  const onUpdate = (): void => {
    const now = session.liveMs;
    for (const s of marksCrossed(WORLD3D_ALIVE_MARKS_S, seen, now)) world3dAlive(arm, s);
    if (arm === 'on')
      for (const _ of marksCrossed([WORLD3D_FPS_AT_S], seen, now))
        world3dFps(scene.game.loop.actualFps);
    seen = now;
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate),
  );
}
