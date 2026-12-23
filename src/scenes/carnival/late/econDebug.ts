/**
 * The economy loop's read-out for the browser checks (`window.__econDebug`, development and test-link
 * builds only; a plain build leaves `window` alone): how many times each late cue was called (the
 * splurge's sounds, the band's notch notes, the upgrade chip), since the page loaded, and whether the
 * audio context is running.
 */

import { audioBus } from '../../../audio/AudioBus';
import { setDebugHook } from '../../../utils/debugHook';

const counts: Record<string, number> = {};

/** Counts one call of cue `name`. */
export function heard(name: string): void {
  counts[name] = (counts[name] ?? 0) + 1;
}

/** Puts the read-out on `window` (where read-outs are allowed), with the audio context's state. */
export function installEconDebug(): void {
  setDebugHook('__econDebug', {
    state: () => ({ ...counts, audio: audioBus.context?.state ?? 'none' }),
  });
}
