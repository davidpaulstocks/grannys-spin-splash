/**
 * Dev-only: while the PFT gate steps the game by hand, the page's clocks read the hand clock. Phaser's
 * tweens run on `Date.now()`, so on a fast machine (8 game seconds a wall second) a one-second badge
 * outlasted the whole opening and the Garden's second wave never came.
 */

/** Game time may run at most this many times faster than the wall, so a fetch does not read as a long stall. */
const MAX_SPEED = 4;

const realNow = performance.now.bind(performance);

export const handClock = {
  now: 0,
  /** From here on `Date.now()` and `performance.now()` follow `now`, which starts at `start` ms. */
  take(start: number): void {
    this.now = start;
    const date = Date.now() - start;
    const perf = realNow() - start;
    Date.now = () => Math.round(date + this.now);
    performance.now = () => perf + this.now;
  },
  /** The real clock, ms. */
  wall(): number {
    return realNow();
  },
  /** How long to wait after stepping `gameMs` that began at `wallStart`, ms. */
  restMs(gameMs: number, wallStart: number): number {
    return Math.max(0, gameMs / MAX_SPEED - (realNow() - wallStart));
  },
};
