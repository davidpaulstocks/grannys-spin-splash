/** When the pause screen resumes by itself (pure, unit-tested). */

import type { PauseCause } from '../systems/pauseCause';

/** A click or tap on the dimmed game resumes only this long after the screen opened, by pointer kind (ms), so the press that paused does not also resume. */
export const CLICK_RESUME_DELAY_MS = { mouse: 300, touch: 400 } as const;
/** After an away pause, if the window already has focus this long after the screen opened (ms), it carries on. */
export const AWAY_RECHECK_MS = 300;

/** True when a pointer release this long after the screen opened should resume. */
export function clickResumes(sinceOpenMs: number, wasTouch: boolean): boolean {
  return sinceOpenMs >= (wasTouch ? CLICK_RESUME_DELAY_MS.touch : CLICK_RESUME_DELAY_MS.mouse);
}

/** Regaining focus (or the tab becoming visible) resumes only a pause that losing it caused. */
export function focusResumes(cause: PauseCause): boolean {
  return cause === 'away';
}

/**
 * The pointer re-entering the canvas resumes when it had left: during this pause, or before it for
 * a pause the window loss caused (the pointer was already outside as the screen opened).
 */
export function reenterResumes(cause: PauseCause, leftDuringPause: boolean): boolean {
  return leftDuringPause || cause === 'away';
}

/**
 * A pause the player did not ask for (the tab was hidden) resumes this long after the page is
 * visible again, even if no focus or pointer event arrives (an iframe may never regain focus), ms.
 */
export const AWAY_AUTO_RESUME_MS = 1000;

/** True when an away pause should resume now: the page is visible and it has been so long enough. */
export function awayAutoResumes(cause: PauseCause, visibleForMs: number): boolean {
  return cause === 'away' && visibleForMs >= AWAY_AUTO_RESUME_MS;
}
