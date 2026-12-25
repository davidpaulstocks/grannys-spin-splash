/**
 * Wires the feel pass to a carnival scene that has just been built (one line in `btHook.ts`): the
 * `Feel` runs each frame for the scene's life, and the phone's buzz is held while the scene is paused.
 */

import Phaser from 'phaser';

import type { ScenePieces } from '../sceneHosts';
import { holdBuzz } from './buzz';
import { Feel } from './Feel';
import { FEEL_ON } from './feel.data';
import { setActiveFeel } from './feelHooks';

interface Parts {
  _pieces(): ScenePieces;
}

export function attachFeel(scene: Phaser.Scene): void {
  if (!FEEL_ON) return;
  const feel = new Feel((scene as unknown as Parts)._pieces());
  setActiveFeel(feel);
  holdBuzz(false);
  const onUpdate = (_time: number, delta: number): void => feel.update(Math.min(delta, 100));
  const onPause = (): void => holdBuzz(true);
  const onResume = (): void => holdBuzz(false);
  scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);
  scene.events.on(Phaser.Scenes.Events.PAUSE, onPause);
  scene.events.on(Phaser.Scenes.Events.RESUME, onResume);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
    scene.events.off(Phaser.Scenes.Events.PAUSE, onPause);
    scene.events.off(Phaser.Scenes.Events.RESUME, onResume);
    setActiveFeel(null);
    holdBuzz(true);
    feel.destroy();
  });
}
