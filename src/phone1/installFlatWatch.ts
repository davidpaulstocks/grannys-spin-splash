/** Installs the game loop's crawl watch: on a handheld that stays under 8 fps for two windows the canvas drops to the flat density, and once more if it still crawls (the layers left out of the flat picture go with the first drop); the 3D's own watch decides about the stage. */

import Phaser from 'phaser';

import { LOW_POWER, RENDER_SCALE, lowerRenderScale } from '../config';
import { loadingScreenUp } from '../systems/loadingScreen';
import { setDebugHook } from '../utils/debugHook';
import { FlatCrawl } from './flatRules';
import { tripFlat } from './flatState';
import { FLAT_FLOOR_SCALE, FLAT_RENDER_SCALE } from './phone1.data';
import { phone1On } from './phone1';

const STEPS: readonly number[] = [FLAT_RENDER_SCALE, FLAT_FLOOR_SCALE];

/** `refit` re-fits the canvas and every running scene to the new density (main.ts knows how). */
export function installFlatWatch(game: Phaser.Game, refit: () => void): void {
  if (!LOW_POWER || !phone1On()) return;
  let watch = new FlatCrawl();
  let next = 0;
  setDebugHook('__flatWatch', () => ({ fps: watch.fps, step: next, scale: RENDER_SCALE }));
  // The loop's raw frame time: Phaser's own `delta` is smoothed and capped, and reads a slow phone as a fast one.
  const step = (): void => {
    if (!watch.frame(game.loop.rawDelta, loadingScreenUp() || document.hidden)) return;
    tripFlat();
    // The next step down that really is lower (a device that started at 1 skips straight to the floor).
    let changed = false;
    while (!changed && next < STEPS.length) changed = lowerRenderScale(STEPS[next++] ?? 1);
    if (changed) refit();
    watch = new FlatCrawl();
    if (next >= STEPS.length) game.events.off(Phaser.Core.Events.STEP, step);
  };
  game.events.on(Phaser.Core.Events.STEP, step);
}
