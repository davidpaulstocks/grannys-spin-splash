/** The meter's little sounds (a rising tick, a chirp on each row line, a double chirp at full): one sine blip through the Garden's one-shot out, nothing when that is off. */

import { gardenSound } from '../../../audio/garden/gardenSound';
import { HEAT } from './meterheat.data';

let lastAt = -1e9;

function blip(hz: number, gain: number, atS = 0, lenS = 0.07): void {
  const out = gardenSound.momentOut();
  if (!out) return;
  const ctx = out.context;
  const t = ctx.currentTime + atS;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = hz;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + lenS);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + lenS + 0.02);
}

/** A sound of `kind` at pitch `hz`; skipped when the last was under `soundGapMs` ago. */
export function heatSound(kind: 'tick' | 'row' | 'full', hz: number, nowMs: number): void {
  if (!HEAT.sound || nowMs - lastAt < HEAT.soundGapMs) return;
  lastAt = nowMs;
  const g = HEAT.soundGain;
  if (kind === 'tick') blip(hz, g * 0.7, 0, 0.05);
  else if (kind === 'row') blip(hz * 1.5, g * 1.3, 0, 0.09);
  else {
    blip(hz, g * 1.5, 0, 0.09);
    blip(hz * 1.5, g * 1.5, 0.08, 0.14);
  }
}

/** A buzz where the device can (Android; iOS has none); never throws. */
export function heatBuzz(pattern: readonly number[]): void {
  if (!HEAT.haptics || pattern.length === 0) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function')
      navigator.vibrate([...pattern]);
  } catch {
    /* a browser that refuses: nothing to do */
  }
}
