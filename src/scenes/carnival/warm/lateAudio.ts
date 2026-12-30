/**
 * The recorded instruments start downloading only after the Carnival's first frame has been shown
 * (WP4): the 955 KB orchestra sprite used to share the connection with the first screen's pictures
 * and models. Silent until a first press anyway, and a note not yet decoded is a plain pluck.
 * `?lateaudio=0` (where test links work) starts it with the art again, as before.
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { featureOn } from '../../../systems/featureSwitch';

/** The kill switch: false starts the instruments in the boot scene's create, as before. */
export const LATE_AUDIO_ON = true;

export const lateAudioOn = (): boolean => featureOn('lateaudio', LATE_AUDIO_ON);

/** Starts the instruments' download two frames after the loading screen began to fade. */
export function startAudioAfterFirstFrame(): void {
  if (!lateAudioOn()) return;
  requestAnimationFrame(() => requestAnimationFrame(() => audioOrchestra.preload()));
}
