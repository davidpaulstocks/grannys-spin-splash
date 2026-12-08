/**
 * The noise the blaster voices are cut from, made once per audio context: three colours of it,
 * all at the same loudness, and a stepped random wave for the pulses that pop at random.
 */

import type { NoiseColour } from './voices.types';

/** How long each noise loop runs, seconds. */
export const NOISE_SECONDS = 2;
/** White noise from `Math.random() * 2 - 1` has this root-mean-square level; pink and brown are brought to it. */
const TARGET_RMS = 0.577;
/** Paul Kellet's pink-noise filter: each tap's decay and how much white noise feeds it, then the direct and delayed parts. */
const PINK_DECAY = [0.99886, 0.99332, 0.969, 0.8665, 0.55, -0.7616] as const;
const PINK_FEED = [0.0555179, 0.0750759, 0.153852, 0.3104856, 0.5329522, -0.016898] as const;
const PINK_DIRECT = 0.5362;
const PINK_DELAYED = 0.115926;
/** Brown noise is white noise run through a leaky integrator. */
const BROWN_LEAK = 0.02;
const BROWN_SCALE = 3.5;
/** A random step wave eases between steps over this long, seconds, so a pulse does not click. */
const STEP_SLEW_SECONDS = 0.004;

export type NoiseSet = Readonly<Record<NoiseColour, AudioBuffer>>;

function whiten(data: Float32Array): void {
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
}

function pink(data: Float32Array): void {
  const taps = [0, 0, 0, 0, 0, 0];
  let delayed = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    let sum = white * PINK_DIRECT + delayed;
    for (let k = 0; k < taps.length; k++) {
      const tap = (taps[k] ?? 0) * (PINK_DECAY[k] ?? 0) + white * (PINK_FEED[k] ?? 0);
      taps[k] = tap;
      sum += tap;
    }
    delayed = white * PINK_DELAYED;
    data[i] = sum;
  }
}

function brown(data: Float32Array): void {
  let value = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    value = (value + BROWN_LEAK * white) / (1 + BROWN_LEAK);
    data[i] = value * BROWN_SCALE;
  }
}

/** Brings `data` to the target level and keeps it inside -1..1. */
function normalise(data: Float32Array): void {
  let sum = 0;
  for (const v of data) sum += v * v;
  const gain = TARGET_RMS / Math.sqrt(Math.max(1e-9, sum / data.length));
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.max(-1, Math.min(1, (data[i] ?? 0) * gain));
  }
}

/** The three noises for `ctx`: white, pink and brown. */
export function makeNoiseSet(ctx: BaseAudioContext): NoiseSet {
  const length = Math.floor(ctx.sampleRate * NOISE_SECONDS);
  const make = (fill: (data: Float32Array) => void): AudioBuffer => {
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    fill(data);
    normalise(data);
    return buffer;
  };
  return { white: make(whiten), pink: make(pink), brown: make(brown) };
}

/**
 * A looping wave that jumps to a new random level between 0 and 1 `hz` times a second, eased a
 * few milliseconds so it does not click. Drives the pulses that pop at random.
 */
export function makeStepWave(ctx: BaseAudioContext, hz: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * NOISE_SECONDS);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const stepLength = Math.max(1, Math.floor(ctx.sampleRate / hz));
  const slew = Math.max(1e-4, 1 / (ctx.sampleRate * STEP_SLEW_SECONDS));
  let target = Math.random();
  let value = target;
  for (let i = 0; i < length; i++) {
    if (i % stepLength === 0) target = Math.random();
    value += Math.max(-slew, Math.min(slew, target - value));
    data[i] = value;
  }
  return buffer;
}
