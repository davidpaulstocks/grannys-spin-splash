/** A hook that runs each frame after the scene's own update (so after the rig has moved), and stops when the scene shuts down. */

import Phaser from 'phaser';

/** Calls `fn` every frame after `scene`'s update until the scene shuts down; returns a function that stops it sooner. */
export function eachFrameAfterUpdate(scene: Phaser.Scene, fn: () => void): () => void {
  const events = Phaser.Scenes.Events;
  scene.events.on(events.POST_UPDATE, fn);
  const off = (): void => void scene.events.off(events.POST_UPDATE, fn);
  scene.events.once(events.SHUTDOWN, off);
  return off;
}
