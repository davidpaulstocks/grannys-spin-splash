/**
 * A hard stop for a stage banner (Poki playtest, 2026-12-19: a recording showed SPLASH FRENZY stuck
 * on screen over a frozen frame). The banner clears itself with a scene timer and a tween; this
 * adds a real-time timer that, once the Frenzy's window and half a second have passed, takes the
 * banner off the stage if it is somehow still there.
 */

import type Phaser from 'phaser';

import { stageFor } from './BigMessageStage';
import type { StagePriority } from './stageRules';

const _timers = new WeakMap<Phaser.Scene, number>();

/** Arms the guard for the banner of `priority` just shown; a newer guard replaces an older one. */
export function guardStageBanner(scene: Phaser.Scene, priority: StagePriority, ms: number): void {
  const old = _timers.get(scene);
  if (old !== undefined) window.clearTimeout(old);
  const id = window.setTimeout(() => {
    _timers.delete(scene);
    stageFor(scene).dismissPriority(priority);
  }, ms);
  _timers.set(scene, id);
  scene.events.once('shutdown', () => {
    window.clearTimeout(id);
    if (_timers.get(scene) === id) _timers.delete(scene);
  });
}
