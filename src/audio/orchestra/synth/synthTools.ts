/**
 * Small building blocks the second set of voices share: a pitch bend, a
 * two-operator FM tone, a noise burst and a wandering control. Nothing here
 * is a voice.
 */

import { filterTo, gainTo, noiseTo, oscillator } from './synthKit';
import { SILENCE } from './synthKit.data';

/** Moves `osc`'s pitch from `fromCents` to `toCents` (0 is true pitch) over `seconds`, starting at `when`. */
export function bend(
  osc: OscillatorNode,
  fromCents: number,
  when: number,
  seconds: number,
  toCents = 0,
): void {
  osc.detune.setValueAtTime(fromCents, when);
  osc.detune.linearRampToValueAtTime(toCents, when + seconds);
}

/** The strength of an FM tone's modulation, as a multiple of the modulator's frequency, falling over `seconds`. */
export interface FmIndex {
  readonly start: number;
  readonly end: number;
  readonly seconds: number;
}

/**
 * A sine carrier at `hz` bent by a sine modulator at `hz * ratio`, the
 * modulation falling as `index` says. Returns the carrier, connected to `to`.
 */
export function fmTone(
  ctx: BaseAudioContext,
  to: AudioNode,
  hz: number,
  ratio: number,
  index: FmIndex,
  when: number,
  end: number,
): OscillatorNode {
  const modulatorHz = hz * ratio;
  const carrier = oscillator(ctx, 'sine', hz, when, end);
  carrier.connect(to);
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(index.start * modulatorHz, when);
  depth.gain.exponentialRampToValueAtTime(index.end * modulatorHz, when + index.seconds);
  oscillator(ctx, 'sine', modulatorHz, when, end).connect(depth);
  depth.connect(carrier.frequency);
  return carrier;
}

/** A burst of filtered noise that starts at `peak` and dies away over `seconds`, into `to`. */
export function noiseBurst(
  ctx: BaseAudioContext,
  to: AudioNode,
  filter: { readonly type: BiquadFilterType; readonly hz: number; readonly q: number },
  peak: number,
  when: number,
  seconds: number,
  end: number,
): void {
  const burst = gainTo(ctx, to, peak);
  burst.gain.setValueAtTime(peak, when);
  burst.gain.exponentialRampToValueAtTime(SILENCE, when + seconds);
  noiseTo(ctx, filterTo(ctx, burst, filter.type, filter.hz, filter.q), when, end);
}

/** A sine at `rateHz` scaled to `depth`, added to `target`, running from `when` to `end`. */
export function wander(
  ctx: BaseAudioContext,
  target: AudioParam,
  rateHz: number,
  depth: number,
  when: number,
  end: number,
): void {
  const depthGain = ctx.createGain();
  depthGain.gain.value = depth;
  depthGain.connect(target);
  oscillator(ctx, 'sine', rateHz, when, end).connect(depthGain);
}
