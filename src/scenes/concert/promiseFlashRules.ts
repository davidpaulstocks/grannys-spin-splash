/** The promise flash's timeline (pure, unit-tested). */

import { PROMISE_FLASH_MS, PROMISE_GUST_FROM_MS } from './concertOpening.data';

export type PromisePhase = 'flash' | 'gust' | 'done';

/** Which part of the flash `elapsedMs` after it began is playing. */
export function promisePhase(elapsedMs: number): PromisePhase {
  if (elapsedMs >= PROMISE_FLASH_MS) return 'done';
  return elapsedMs >= PROMISE_GUST_FROM_MS ? 'gust' : 'flash';
}

/** How far the gust has swept, 0 to 1 (0 before it starts). */
export function gustProgress(elapsedMs: number): number {
  const span = PROMISE_FLASH_MS - PROMISE_GUST_FROM_MS;
  return Math.min(1, Math.max(0, (elapsedMs - PROMISE_GUST_FROM_MS) / span));
}

/** True when a flash should play: switched on and the player has never played. */
export function promiseDue(enabled: boolean, firstEver: boolean): boolean {
  return enabled && firstEver;
}
