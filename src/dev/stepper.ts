/** Dev-only: steps the game by hand, so a throttled tab cannot skew what a debug tool reads or sees. */

import type Phaser from 'phaser';

const FRAME_MS = 1000 / 60;
/** The hand clock starts this far past the loop's own time, ms. */
const CLOCK_LEAD_MS = 100;

/** One hand clock for the page, shared by every debug tool that steps. */
let clock = 0;
let stopped = false;

/** Advances `game` by `ms`, drawing every frame. The first call puts Phaser's own loop to sleep. */
export function stepGame(game: Phaser.Game, ms: number): void {
  if (!stopped) {
    game.loop.sleep();
    clock = game.loop.time + CLOCK_LEAD_MS;
    stopped = true;
  }
  for (let elapsed = 0; elapsed < ms; elapsed += FRAME_MS) {
    clock += FRAME_MS;
    game.loop.step(clock);
  }
}

/** The length of one stepped frame, ms. */
export const STEP_FRAME_MS = FRAME_MS;
