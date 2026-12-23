/**
 * Pieces of the orchestra's signal path that need no state: the guitar amp,
 * the output's limiter and the generated hall impulse. Split out of `OrchestraGraph.ts`.
 */

import type { Tremolo } from './score.types';

/** Hall reverb: generated, so it costs no download. Real instruments need far less of it than the old oscillators did. */
const REVERB_SECONDS = 2.2;
const REVERB_DECAY_POWER = 2.4;

/** Safety net for the Frenzy tutti. Gentle ratio: a brick wall here pumps on every bass-drum hit. */
const LIMITER_THRESHOLD_DB = -8;
const LIMITER_KNEE_DB = 8;
const LIMITER_RATIO = 5;
const LIMITER_ATTACK_SECONDS = 0.003;
const LIMITER_RELEASE_SECONDS = 0.2;
const OUTPUT_TRIM = 0.9;

/** The band's output: a gentle limiter, then a trim, into `destination`. Returns the limiter (what feeds it). */
export function buildOutput(ctx: BaseAudioContext, destination: AudioNode): DynamicsCompressorNode {
  const trim = ctx.createGain();
  trim.gain.value = OUTPUT_TRIM;
  trim.connect(destination);
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = LIMITER_THRESHOLD_DB;
  limiter.knee.value = LIMITER_KNEE_DB;
  limiter.ratio.value = LIMITER_RATIO;
  limiter.attack.value = LIMITER_ATTACK_SECONDS;
  limiter.release.value = LIMITER_RELEASE_SECONDS;
  limiter.connect(trim);
  return limiter;
}

/** Guitar amp (see `buildAmp`). */
const AMP_MAX_PRE_GAIN = 14;
const AMP_CURVE_SAMPLES = 1024;
const AMP_CURVE_STEEPNESS = 2.4;
const AMP_CABINET_LOW_HZ = 90;
const AMP_CABINET_HIGH_HZ = 4200;
/** A saturated guitar is close to a square wave, so its level is set here, after the clipper, not by the part's own level. */
const AMP_POST_GAIN = 0.25;

/**
 * A guitar amp in front of `dest`: the signal is pushed into a soft clipper
 * and then through a speaker-cabinet filter. This is what turns a clean
 * recorded guitar into a rock rhythm guitar — two notes a fifth apart through
 * it are a power chord. Costs no download, and the same recordings serve the
 * jazz band clean and the rock band dirty. Returns the amp's input.
 */
export function buildAmp(ctx: BaseAudioContext, drive: number, dest: AudioNode): AudioNode {
  const pre = ctx.createGain();
  pre.gain.value = 1 + drive * AMP_MAX_PRE_GAIN;
  const shaper = ctx.createWaveShaper();
  shaper.curve = softClipCurve();
  shaper.oversample = '2x';
  const cabinetLow = ctx.createBiquadFilter();
  cabinetLow.type = 'highpass';
  cabinetLow.frequency.value = AMP_CABINET_LOW_HZ;
  const cabinetHigh = ctx.createBiquadFilter();
  cabinetHigh.type = 'lowpass';
  cabinetHigh.frequency.value = AMP_CABINET_HIGH_HZ;
  // Clipping flattens peaks and raises the average; trim so "driven" is a colour, not a volume jump.
  const post = ctx.createGain();
  post.gain.value = AMP_POST_GAIN / (1 + drive);
  pre.connect(shaper);
  shaper.connect(cabinetLow);
  cabinetLow.connect(cabinetHigh);
  cabinetHigh.connect(post);
  post.connect(dest);
  return pre;
}

/** What a tremolo channel needs to be torn down: the oscillator that moves its level. */
export interface TremoloStage {
  /** Where notes connect: the wobbling gain, in front of `dest`. */
  readonly input: AudioNode;
  readonly lfo: OscillatorNode;
}

/**
 * An amplitude wobble in front of `dest`: a gain held at `1 - depth / 2`
 * that a sine oscillator swings by `depth / 2` either way, so the level
 * dips by `depth` at its lowest and never rises above 1. The caller stops
 * `lfo` when the channel is dropped.
 */
export function buildTremolo(
  ctx: BaseAudioContext,
  tremolo: Tremolo,
  dest: AudioNode,
): TremoloStage {
  const wobble = ctx.createGain();
  wobble.gain.value = 1 - tremolo.depth / 2;
  wobble.connect(dest);
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = tremolo.rateHz;
  const swing = ctx.createGain();
  swing.gain.value = tremolo.depth / 2;
  lfo.connect(swing);
  swing.connect(wobble.gain);
  lfo.start();
  return { input: wobble, lfo };
}

/** tanh soft clipping: gentle at low levels, flat at the top, like a valve stage. */
function softClipCurve(): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(AMP_CURVE_SAMPLES);
  for (let i = 0; i < AMP_CURVE_SAMPLES; i++) {
    const x = (i / (AMP_CURVE_SAMPLES - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * AMP_CURVE_STEEPNESS);
  }
  return curve;
}

/** Exponentially decaying stereo noise: a believable hall for the price of a few lines. */
export function createImpulse(ctx: BaseAudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * REVERB_SECONDS);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, REVERB_DECAY_POWER);
    }
  }
  return impulse;
}
