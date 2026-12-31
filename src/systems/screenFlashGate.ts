/**
 * One gate for everything that lights the whole screen at once (the page's punch flash, the red wash of a
 * blow on Granny, the wash of a boss's fall): at most one in any second, whoever asks. A flash turned
 * away is left out or made small by its caller; nothing else about the hit changes.
 */

export const SCREEN_FLASH_GAP_MS = 1000;

let last = Number.NEGATIVE_INFINITY;

/** Whether the whole screen may be lit at `now` (ms, `performance.now()`); when it may, it counts as lit. */
export function takeScreenFlash(now: number): boolean {
  if (now - last < SCREEN_FLASH_GAP_MS && now >= last) return false;
  last = now;
  return true;
}

/** Forgets the last flash (tests). */
export function resetScreenFlash(): void {
  last = Number.NEGATIVE_INFINITY;
}
