/**
 * Pauses the game when the window is lost: the tab is hidden, or (on a computer) the window
 * loses focus. The pause screen resumes by itself when the player comes back
 * (`scenes/pauseResumeRules.ts`). Not while an ad runs: the ad owns the screen and the sound.
 */

import { adIsRunning } from './AdManager';
import { notePauseCause } from './pauseCause';

/** Calls `onPause` (after noting the cause) when the window is lost; returns the function that stops watching. */
export function watchAwayPause(onPause: () => void): () => void {
  const lost = (): void => {
    if (adIsRunning()) return;
    notePauseCause('away');
    onPause();
  };
  const hidden = (): void => {
    if (document.hidden) lost();
  };
  window.addEventListener('blur', lost);
  document.addEventListener('visibilitychange', hidden);
  return () => {
    window.removeEventListener('blur', lost);
    document.removeEventListener('visibilitychange', hidden);
  };
}
