/** What every control scheme looks like to the blaster. */

import type Phaser from 'phaser';

import { bigWinPlayed } from '../reward/rewardSeam';
import { winHeld } from '../reward/winPlay';
import { PRESS_STALE_MS, pressClock, staleIds } from './pressWatch';

export interface Scheme {
  /** Per frame, ms. */
  update?(dtMs: number): void;
  /** Whether the scene's crosshair shows. */
  cross(moved: boolean, touch: boolean): boolean;
  /** Granny's hands were hit: a shot being readied is dropped (schemes with nothing to ready leave it out). */
  drop?(): void;
  /** The watchdog: a press whose pointer has been up for `maxAgeMs` with no release heard is let go (`pressWatch.ts`). */
  watchdog?(now: number, down: (id: number) => boolean, maxAgeMs?: number): void;
  /** A press another control took (the band strip) became a drag: read it as a pull begun at `anchor` at `downAt`. */
  begin?(p: Phaser.Input.Pointer, anchor?: { x: number; y: number }, downAt?: number): void;
  /** The launcher in her hands changed: a press under way is read afresh with the new one. */
  launcherChanged?(): void;
  destroy(): void;
}

/** Pointer ids a control (the FIRE button, the switch) has taken, and when: no scheme treats them as a wall press. */
const claimed = new Map<number, number>();
export const claim = (id: number): void => void claimed.set(id, pressClock());
export const unclaim = (id: number): void => void claimed.delete(id);
/** Taken by a control, or by the Big Win, whose every press is its BUY button (it used to throw as well). */
export const isClaimed = (id: number): boolean => claimed.has(id) || (winHeld() && bigWinPlayed());

/** Lets go every claim whose pointer has been up for `maxAgeMs` (0: at once); returns the ids let go. */
export function sweepClaims(
  now: number,
  down: (id: number) => boolean,
  maxAgeMs = PRESS_STALE_MS,
): number[] {
  const gone = staleIds(claimed, now, down, maxAgeMs);
  for (const id of gone) claimed.delete(id);
  return gone;
}

/** For tests: forgets every claim. */
export function resetClaimsForTest(): void {
  claimed.clear();
}
