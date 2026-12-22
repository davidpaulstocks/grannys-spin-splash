/**
 * Scenes that were booted but never started (status INIT) still run their input plugin on every
 * pointer event, and each writes the pointer's `worldX` / `worldY` through its own camera, which has
 * never been drawn and so has no transform. The last of them in the list wins, so on a screen drawn
 * at 2x (a Retina Mac, every phone) a scene reading `pointer.worldX` got a point hundreds of px away
 * (found in the carnival: the mouse's landing ring stood far from the cursor). A scene that has not
 * started has nothing to click, so it is told to stop listening; starting it turns its input back on.
 */

import type Phaser from 'phaser';

/** SCENE_INIT: booted, not started (kept here so this file loads without Phaser). */
export const SCENE_INIT = 1;

/** Turns input off for every scene of `game` that has been booted but not started. */
export function quietIdleScenes(game: Phaser.Game): void {
  for (const s of game.scene.getScenes(false)) {
    if (s.sys.settings.status === SCENE_INIT && s.input) s.input.enabled = false;
  }
}
