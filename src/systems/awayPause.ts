/**
 * Pauses the game when the window is lost: the tab is hidden, or (on a computer) the window
 * loses focus. The pause screen resumes by itself when the player comes back
 * (`scenes/pauseResumeRules.ts`). Not while an ad runs: the ad owns the screen and the sound.
 */

import { adIsRunning } from './AdManager';
import { LOW_POWER } from '../config';
import { awayPauses } from './awayRules';
import { notePauseCause } from './pauseCause';

/** Calls `onPause` (after noting the cause) when the window is lost; returns the function that stops watching. */
export function watchAwayPause(onPause: () => void): () => void {
  const lost = (event: 'blur' | 'hidden'): void => {
    if (adIsRunning()) return;
    const facts = { handheld: LOW_POWER, width: window.innerWidth, height: window.innerHeight };
    if (!awayPauses(event, facts)) return;
    notePauseCause('away');
    onPause();
  };
  const hidden = (): void => {
    if (document.hidden) lost('hidden');
  };
  const blurred = (): void => lost('blur');
  window.addEventListener('blur', blurred);
  document.addEventListener('visibilitychange', hidden);
  return () => {
    window.removeEventListener('blur', blurred);
    document.removeEventListener('visibilitychange', hidden);
  };
}
