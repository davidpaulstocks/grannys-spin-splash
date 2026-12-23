/**
 * Resizing the canvas without a blank or shrunken frame (desktop playtest, 2026-12-23: when a
 * player resized the window "the game shrinks into a black-bordered box for one frame, then
 * recovers"). Setting a canvas's size clears it, and the resize can arrive after the game has drawn
 * its frame (a ResizeObserver runs after the frame's drawing, a settle check from a timer), so the
 * page could paint an empty canvas over the dark page. Two rules: the canvas is only resized when
 * its size really changes, and a canvas that was resized is drawn again at once, as the game stands.
 */

import type Phaser from 'phaser';

/** Sets the game's size to `width` x `height` device px only if it differs; true when it did. */
export function resizeIfChanged(game: Phaser.Game, width: number, height: number): boolean {
  const s = game.scale;
  if (Math.floor(width) === s.width && Math.floor(height) === s.height) return false;
  s.setGameSize(width, height);
  return true;
}

/** Draws every running scene into the canvas now (the same frame again, at the new size). */
export function redrawNow(game: Phaser.Game): void {
  try {
    const r = game.renderer;
    r.preRender();
    game.scene.render(r);
    r.postRender();
  } catch {
    // The game's own next frame draws it.
  }
}
