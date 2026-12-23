/**
 * Between worlds the music never stops: the world that is won ends on its closing chord, Granny's
 * travelling theme carries the seam, and the next world opens on its own bed and the hum of its tune. No
 * band is faded into another (the journey's keys are far apart).
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { menuMusic, MENU_LEVELS } from '../../../audio/MenuMusic';
import { SEAM } from './music.data';

let themeTimer: ReturnType<typeof setTimeout> | null = null;

/** A world is won and its scene is leaving: the band lands its closing chord and lets it ring; the travelling theme comes in under it. */
export function beginSeam(): void {
  audioOrchestra.finish();
  endTimer();
  themeTimer = setTimeout(() => {
    themeTimer = null;
    menuMusic.ensure(MENU_LEVELS.map, SEAM.themeFadeMs);
  }, SEAM.themeAfterMs);
}

/** The next world opens: the theme goes out as its bed and its hum take over. */
export function endSeam(): void {
  endTimer();
  menuMusic.release(SEAM.themeOutMs);
}

function endTimer(): void {
  if (themeTimer !== null) clearTimeout(themeTimer);
  themeTimer = null;
}
