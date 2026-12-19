/**
 * The one-shot of a tap blast in a blaster's own character: one or a few grains of band-passed
 * noise (each sweeping from one pitch to another, each a little higher than the last) with an
 * optional pitched blip riding it. Works on any audio context, so it renders offline for levelling.
 */

import type { NoiseSet } from './noise';
import { NOISE_SECONDS } from './noise';
import type { BlastSpec } from './voices.types';
import { stopSafely } from '../safeTime';

/** The envelope falls to this, the floor of an exponential ramp. */
const FLOOR = 0.0001;
/** Each grain starts this long into the noise at most, so it does not run off the end. */
const GRAIN_TAIL_SECONDS = 0.05;
/** A grain's pitch is scattered by up to this share, so a flurry never sounds machined. */
const SCATTER = 0.12;
/** A source is stopped this long after its envelope ends. */
const STOP_SLACK_SECONDS = 0.02;

/** How long `spec` sounds in all, seconds. */
export function blastSeconds(spec: BlastSpec): number {
  return (spec.grains - 1) * spec.gapSeconds + spec.seconds;
}

/**
 * Plays `spec` into `dest` starting at context time `at`, panned `pan` (-1 to 1), at `peak` gain
 * (already scaled by the voice's level and the strength of the tap).
 */
export function playBlast(
  ctx: BaseAudioContext,
  dest: AudioNode,
  noises: NoiseSet,
  spec: BlastSpec,
  pan: number,
  peak: number,
  at: number,
): void {
  const panner = ctx.createStereoPanner();
  panner.pan.value = Math.max(-1, Math.min(1, pan));
  panner.connect(dest);
  for (let i = 0; i < spec.grains; i++) {
    const t = at + i * spec.gapSeconds;
    const lift = spec.climb ** i * (1 + (Math.random() * 2 - 1) * SCATTER);
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(FLOOR, t);
    envelope.gain.linearRampToValueAtTime(peak, t + spec.attack);
    envelope.gain.exponentialRampToValueAtTime(FLOOR, t + spec.seconds);
    envelope.connect(panner);

    const burst = ctx.createBufferSource();
    burst.buffer = noises[spec.noise];
    const colour = ctx.createBiquadFilter();
    colour.type = 'bandpass';
    colour.Q.value = spec.q;
    colour.frequency.setValueAtTime(spec.fromHz * lift, t);
    colour.frequency.exponentialRampToValueAtTime(spec.toHz * lift, t + spec.seconds);
    burst.connect(colour);
    colour.connect(envelope);
    burst.start(t, Math.random() * (NOISE_SECONDS - spec.seconds - GRAIN_TAIL_SECONDS));
    stopSafely(burst, t, t + spec.seconds + STOP_SLACK_SECONDS);

    const tone = spec.tone;
    if (!tone) continue;
    const blip = ctx.createOscillator();
    blip.type = tone.type;
    blip.frequency.setValueAtTime(tone.fromHz * lift, t);
    blip.frequency.exponentialRampToValueAtTime(tone.toHz * lift, t + spec.seconds);
    const blipLevel = ctx.createGain();
    blipLevel.gain.value = tone.level;
    blip.connect(blipLevel);
    blipLevel.connect(envelope);
    blip.start(t);
    stopSafely(blip, t, t + spec.seconds + STOP_SLACK_SECONDS);
  }
}
