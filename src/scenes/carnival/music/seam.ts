/**
 * Between worlds the music never stops: the world that is won lands its closing chord (planned at the
 * cage's burst, so it rings before the scene goes, and the roll-call runs over it), Granny's travelling
 * theme carries the seam, and the next world opens on its own bed and the hum of its tune. No band is
 * faded into another (the journey's keys are far apart): a new world's start fades what still rings.
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { menuMusic, MENU_LEVELS } from '../../../audio/MenuMusic';
import { SEAM } from './music.data';

let themeTimer: ReturnType<typeof setTimeout> | null = null;

/** The theme comes in `ms` from now (unless the next world starts first). */
function themeIn(ms: number): void {
  endTimer();
  themeTimer = setTimeout(
    () => {
      themeTimer = null;
      menuMusic.ensure(MENU_LEVELS.map, SEAM.themeFadeMs);
    },
    Math.max(0, ms),
  );
}

/** The closing chord has been planned `msUntilChord` from now: the theme follows once it has rung. */
export function seamAfterChord(msUntilChord: number): void {
  themeIn(msUntilChord + SEAM.themeAfterChordMs);
}

/** A won world's scene is leaving: if no chord was planned, the band lands one now and the theme follows it. */
export function beginSeam(): void {
  const planned = !audioOrchestra.isPlaying() || themeTimer !== null;
  audioOrchestra.finish();
  if (!planned && !menuMusic.playing) themeIn(SEAM.themeAfterMs);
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
