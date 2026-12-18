/**
 * When Poki is told gameplay has begun. The Concert plays from the first mouse move, but Poki's
 * Inspector does not count a mouse move as a player interaction, so `gameplayStart` waits for the
 * first press, key or touch. A player who only moves the pointer is clearly playing, so it also
 * fires `PLAY_START_FALLBACK_MS` after the first move.
 */

import type Phaser from 'phaser';

/** Ms after the first move that Poki is told anyway, for a player who has not pressed anything. */
export const PLAY_START_FALLBACK_MS = 8000;

/** Calls `onStart` once: on the first press, key or touch in `scene`, or after the fallback delay. */
export function armPlayStart(scene: Phaser.Scene, onStart: () => void): void {
  let done = false;
  const fire = (): void => {
    if (done) return;
    done = true;
    scene.input.off('pointerdown', fire);
    scene.input.keyboard?.off('keydown', fire);
    onStart();
  };
  scene.input.on('pointerdown', fire);
  scene.input.keyboard?.on('keydown', fire);
  scene.time.delayedCall(PLAY_START_FALLBACK_MS, fire);
}
