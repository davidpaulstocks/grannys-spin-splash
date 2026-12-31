/** Puts the sequence's sound and buzz into the seam and meters the world's frame rate (one line in `btHook.ts`). */

import Phaser from 'phaser';

import { buzzClaim, buzzCrash, buzzLand, buzzPeg, buzzRelease } from '../../feel/buzz';
import { rewardSeam } from '../rewardSeam';
import { restoreMusic, rewardSound } from '../sound/rewardSound';
import { worldFps } from './reduceRules';

rewardSeam.sound = rewardSound;
rewardSeam.buzz = {
  crash: buzzCrash,
  release: buzzRelease,
  peg: buzzPeg,
  land: buzzLand,
  claim: buzzClaim,
};

export function attachReward(scene: Phaser.Scene): void {
  const { state } = scene as unknown as { state: { mode: string } };
  worldFps.reset();
  restoreMusic();
  const onUpdate = (): void => {
    if (state.mode === 'play') worldFps.frame(scene.game.loop.rawDelta);
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate),
  );
}
