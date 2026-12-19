/**
 * Small helpers every synthesised voice builds from: pitch, envelopes, noise
 * and pulse waves. Nothing here is a voice; each helper takes the context it
 * should build on, so it works on a live context and an offline one alike.
 */

import {
  A4_HZ,
  A4_MIDI,
  NOISE_SECONDS,
  PULSE_HARMONICS,
  SEMITONES_PER_OCTAVE,
  SILENCE,
  TAIL_SECONDS,
} from './synthKit.data';
import { finiteTime, stopSafely } from '../../safeTime';

/** One note's request, as a voice receives it. */
export interface VoiceRequest {
  readonly ctx: BaseAudioContext;
  readonly dest: AudioNode;
  /** MIDI pitch, C4 = 60; 0 for an unpitched voice. */
  readonly midi: number;
  readonly when: number;
  /** Linear gain, 1 = the level the recordings sit at. */
  readonly gain: number;
  /** Seconds until release for a held voice; undefined lets it ring or run its natural length. */
  readonly hold: number | undefined;
}

/** The envelope of a pitched voice. */
export interface EnvelopeShape {
  readonly attack: number;
  /** Seconds the note takes to die away when it is not held. */
  readonly decay: number;
  /** Seconds the note takes to die away after a held note's release. */
  readonly release: number;
}

/** Hertz of a MIDI pitch. */
export function hzOf(midi: number): number {
  return A4_HZ * Math.pow(2, (midi - A4_MIDI) / SEMITONES_PER_OCTAVE);
}

/**
 * Shapes a gain parameter. Held (`hold` given): rises over `attack`, stays at
 * `peak` until `hold`, then falls over `release`. Otherwise it rises over
 * `attack` and decays exponentially over `decay`. Returns the time at which
 * its voice may stop.
 */
export function shapeGain(
  param: AudioParam,
  when: number,
  peak: number,
  shape: EnvelopeShape,
  hold: number | undefined,
): number {
  param.setValueAtTime(SILENCE, when);
  param.linearRampToValueAtTime(Math.max(SILENCE, peak), when + shape.attack);
  if (hold === undefined) {
    param.exponentialRampToValueAtTime(SILENCE, when + shape.attack + shape.decay);
    return shapeEnd(when, shape, undefined);
  }
  const releaseAt = when + Math.max(shape.attack, hold);
  param.setValueAtTime(Math.max(SILENCE, peak), releaseAt);
  param.exponentialRampToValueAtTime(SILENCE, releaseAt + shape.release);
  return shapeEnd(when, shape, hold);
}

/** The time a shaped voice ends, without building it (what the voice budget is asked first). */
export function shapeEnd(when: number, shape: EnvelopeShape, hold: number | undefined): number {
  return hold === undefined
    ? when + shape.attack + shape.decay + TAIL_SECONDS
    : when + Math.max(shape.attack, hold) + shape.release + TAIL_SECONDS;
}

/** An oscillator started at `when` and stopped at `end`. */
export function oscillator(
  ctx: BaseAudioContext,
  type: OscillatorType,
  hz: number,
  when: number,
  end: number,
  detuneCents = 0,
): OscillatorNode {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = hz;
  osc.detune.value = detuneCents;
  osc.start(finiteTime(when));
  stopSafely(osc, when, end);
  return osc;
}

/** A gain node connected onward, at a fixed gain. */
export function gainTo(ctx: BaseAudioContext, to: AudioNode, value: number): GainNode {
  const node = ctx.createGain();
  node.gain.value = value;
  node.connect(to);
  return node;
}

/** A filter of `type` at `hz` with resonance `q`, connected onward. */
export function filterTo(
  ctx: BaseAudioContext,
  to: AudioNode,
  type: BiquadFilterType,
  hz: number,
  q = 0.7,
): BiquadFilterNode {
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = hz;
  filter.Q.value = q;
  filter.connect(to);
  return filter;
}

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();

/** The context's shared white-noise buffer, built on first use. */
export function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const cached = noiseBuffers.get(ctx);
  if (cached) return cached;
  const length = Math.floor(ctx.sampleRate * NOISE_SECONDS);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffers.set(ctx, buffer);
  return buffer;
}

/** A looping noise source started at `when`, stopped at `end`, connected to `to`. */
export function noiseTo(
  ctx: BaseAudioContext,
  to: AudioNode,
  when: number,
  end: number,
): AudioBufferSourceNode {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  source.loop = true;
  source.connect(to);
  source.start(finiteTime(when), Math.random() * (NOISE_SECONDS / 2));
  stopSafely(source, when, end);
  return source;
}

const pulseWaves = new WeakMap<BaseAudioContext, Map<number, PeriodicWave>>();

/** A pulse wave of the given duty (0..1; 0.5 is a square), built once per context. */
export function pulseWave(ctx: BaseAudioContext, duty: number): PeriodicWave {
  let byDuty = pulseWaves.get(ctx);
  if (!byDuty) {
    byDuty = new Map();
    pulseWaves.set(ctx, byDuty);
  }
  const cached = byDuty.get(duty);
  if (cached) return cached;
  const real = new Float32Array(PULSE_HARMONICS);
  const imag = new Float32Array(PULSE_HARMONICS);
  for (let n = 1; n < PULSE_HARMONICS; n++) {
    const turn = 2 * Math.PI * n * duty;
    real[n] = Math.sin(turn) / (n * Math.PI);
    imag[n] = (1 - Math.cos(turn)) / (n * Math.PI);
  }
  const wave = ctx.createPeriodicWave(real, imag);
  byDuty.set(duty, wave);
  return wave;
}

/** An oscillator playing a pulse wave, started and stopped like `oscillator`. */
export function pulseOscillator(
  ctx: BaseAudioContext,
  duty: number,
  hz: number,
  when: number,
  end: number,
  detuneCents = 0,
): OscillatorNode {
  const osc = ctx.createOscillator();
  osc.setPeriodicWave(pulseWave(ctx, duty));
  osc.frequency.value = hz;
  osc.detune.value = detuneCents;
  osc.start(finiteTime(when));
  stopSafely(osc, when, end);
  return osc;
}

/** A vibrato: a slow oscillator moving each target's pitch by `cents`, from `when` to `end`. Returns its depth control. */
export function vibrato(
  ctx: BaseAudioContext,
  targets: readonly OscillatorNode[],
  rateHz: number,
  cents: number,
  when: number,
  end: number,
): GainNode {
  const lfo = oscillator(ctx, 'sine', rateHz, when, end);
  const depth = ctx.createGain();
  depth.gain.value = cents;
  lfo.connect(depth);
  for (const target of targets) depth.connect(target.detune);
  return depth;
}
