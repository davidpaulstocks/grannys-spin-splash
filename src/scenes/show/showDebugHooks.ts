/** What the dev tools (src/dev/showDebug.ts) may do to a running show, kept out of the scene itself. */

import { SWEEP_GAIN_BASE } from './gestures';
import type { ShowKit } from './showKit';
import type { ShowState } from './showState';

/** The console's hands on the show. */
export interface ShowDebugHooks {
  /** GO at once, no count-in. */
  start(): void;
  /** A tap blast lands on musician `seat`, as a press on it would. */
  blast(seat: number): void;
  /** The aim crosses musician `seat`, as a sweep over it would (the base gain). */
  sweep(seat: number): void;
  /** A Dry-ling arrives at once. */
  summon(which: 'small' | 'boss'): void;
  /** The Dry-lings on stage are soaked away at once. */
  soak(): void;
  /** Every musician on stage to full speed, as a player filling the band would. */
  fill(): void;
  /** Sets the blaster's share of the star's fill (1 is the place's expected blaster), as a weaker or stronger one would. */
  setBlasterScale(scale: number): void;
  /** Sets the seconds left on the act clock (nothing in the Grand Finale, which has none). */
  setTime(seconds: number): void;
}

/** Builds the hooks over the show's kit; `skipToGo` is the count-in's. */
export function makeShowDebugHooks(
  kit: ShowKit,
  state: ShowState,
  skipToGo: () => void,
): ShowDebugHooks {
  return {
    start: skipToGo,
    blast: (seat) => {
      const spinner = kit.wall.spinners[seat];
      if (spinner) kit.tapBlast.landOn(spinner);
    },
    sweep: (seat) => {
      const spinner = kit.wall.spinners[seat];
      if (spinner) kit.gestures.crossNow(spinner, SWEEP_GAIN_BASE);
    },
    summon: (which) => kit.drylings.summon(which),
    soak: () => kit.drylings.soak(),
    setTime: (seconds) => {
      if (!Number.isFinite(state.timeLeftMs)) return;
      state.timeLeftMs = Math.max(0, seconds) * 1000;
    },
    setBlasterScale: (scale) => {
      state.fillScale = state.rampFill * scale;
    },
    fill: () => {
      for (const spinner of kit.wall.spinners) spinner.maxOut();
    },
  };
}
