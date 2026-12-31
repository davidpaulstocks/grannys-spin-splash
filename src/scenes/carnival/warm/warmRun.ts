/** Runs a list of warm-up jobs on a scene, a few a frame, until they are done or the scene shuts down. */

import Phaser from 'phaser';

import { WarmQueue, type WarmJob } from './warmQueue';

/** Starts `jobs` on `scene` after `wait` frames, within the queue's budget a frame (warmQueue.ts). */
export function runWarm(
  scene: Phaser.Scene,
  jobs: readonly WarmJob[],
  wait?: number,
  /** The jobs wait until this says so (a weak phone: the first throw). */
  go: () => boolean = () => true,
): WarmQueue {
  const queue = new WarmQueue(jobs, () => performance.now(), wait);
  const tick = (): void => {
    if (!go()) return;
    queue.step();
    if (queue.done) off();
  };
  const off = (): void => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, off);
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
  return queue;
}
