/** What Poki is told about the Concert's thrown musicians: `wave/<what>/<action>` (start, complete, perfect) and `motion/<kind>/start`. */

import * as poki from '../poki';

/** A wave of thrown musicians began. */
export function waveStarted(): void {
  poki.measure('wave', 'wave', 'start');
}

/** A wave ended: `result` is perfect, cleared, nice or miss; a perfect wave is also reported as `wave/wave/perfect`. */
export function waveFinished(result: string): void {
  poki.measure('wave', result, 'complete');
  if (result === 'perfect') poki.measure('wave', 'wave', 'perfect');
}

/** A single whizzer or faller was sent. */
export function singleStarted(kind: string): void {
  poki.measure('wave', kind, 'start');
}

/** One of the first minute's pop-ups was sent: `motion/popup/start`, and its kind as `wave/popup-<kind>/start`. */
export function popupStarted(kind: string): void {
  poki.measure('motion', 'popup', 'start');
  poki.measure('wave', `popup-${kind}`, 'start');
}

/** One of the Garden's early waves began (`wave/early/start`; the plain `wave/wave/start` is sent too). */
export function earlyWaveStarted(): void {
  poki.measure('wave', 'early', 'start');
}
