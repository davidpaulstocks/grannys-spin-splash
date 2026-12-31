/**
 * How this player gets the sequence: the browser's reduced-motion wish, the session's light mode and the
 * frame rate of the world just played, put through `liteFor`. The frame meter is pure and unit-tested.
 */

import { lightFx } from '../../../../systems/lightFx';
import { liteFor, type RewardMode } from '../rewardRules';

/** A longer frame is a hidden tab or a load, not a slow phone. */
const MAX_FRAME_MS = 1000;
/** Less play than this says nothing about the device. */
const MIN_PLAY_MS = 3000;

/** The average frame rate of one world's play. */
export class WorldFps {
  private _ms = 0;
  private _frames = 0;

  frame(dtMs: number): void {
    if (dtMs <= 0 || dtMs > MAX_FRAME_MS) return;
    this._ms += dtMs;
    this._frames++;
  }

  /** Frames a second so far; 0 when there has been too little play to say. */
  get average(): number {
    return this._ms < MIN_PLAY_MS ? 0 : (this._frames * 1000) / this._ms;
  }

  reset(): void {
    this._ms = 0;
    this._frames = 0;
  }
}

/** The world being played, or just played. */
export const worldFps = new WorldFps();

/** Whether the player asked the system for less motion (read each time: it can change while the page is open). */
export function reducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** The mode to draw the sequence in, now. */
export const rewardModeNow = (): RewardMode =>
  liteFor(worldFps.average, lightFx(), reducedMotion());
