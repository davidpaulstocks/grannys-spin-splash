/**
 * Draws a hit voice (`hitVoices.data.ts`) into samples, and mixes a hit's layers, with nothing but
 * arithmetic: the game copies the samples into an `AudioBuffer` once an audio context, and the tests
 * read the very same samples for their level, brightness and length. Pure; no Web Audio here.
 */

import {
  HIT_FADE_S,
  HIT_RECIPES,
  type HitNoise,
  type HitPartial,
  type HitRecipe,
  type HitVoiceId,
} from './hitVoices.data';

const TAU = Math.PI * 2;
/** A noise filter that sweeps is re-tuned every this many samples. */
const SWEEP_EVERY = 16;
/** An envelope is not followed past this many decay times (it is then under a ten-thousandth). */
const DECAYS_TO_SILENCE = 9;
const DEFAULT_PARTIAL_ATTACK_S = 0.0015;
const DEFAULT_NOISE_ATTACK_S = 0.0006;

/** A small seeded random number source (mulberry32): a voice is drawn the same every time. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Biquad {
  readonly b0: number;
  readonly b1: number;
  readonly b2: number;
  readonly a1: number;
  readonly a2: number;
}

/** The filter's coefficients (the audio cookbook's, normalised), its frequency kept under Nyquist. */
export function biquad(band: HitNoise['band'], hz: number, q: number, sampleRate: number): Biquad {
  const w = (TAU * Math.min(hz, sampleRate * 0.45)) / sampleRate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * Math.max(0.05, q));
  const a0 = 1 + alpha;
  const shape =
    band === 'lowpass'
      ? [(1 - cos) / 2, 1 - cos, (1 - cos) / 2]
      : band === 'highpass'
        ? [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2]
        : [alpha, 0, -alpha];
  const [b0 = 0, b1 = 0, b2 = 0] = shape;
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: (-2 * cos) / a0, a2: (1 - alpha) / a0 };
}

/** A strike's envelope `t` seconds in: a straight rise over `attack`, then a fall by e every `decay`. */
export function strike(t: number, attack: number, decay: number): number {
  if (t < 0) return 0;
  if (t < attack) return t / attack;
  return Math.exp(-(t - attack) / decay);
}

const glideHz = (from: number, to: number, t: number, glide: number): number =>
  glide > 0 && t < glide
    ? Math.exp(Math.log(from) + (Math.log(to) - Math.log(from)) * (t / glide))
    : to;

function addPartial(out: Float32Array, p: HitPartial, sampleRate: number): void {
  const start = Math.round((p.delayS ?? 0) * sampleRate);
  const attack = p.attackS ?? DEFAULT_PARTIAL_ATTACK_S;
  const end = Math.min(
    out.length,
    start + Math.ceil((attack + p.decayS * DECAYS_TO_SILENCE) * sampleRate),
  );
  let phase = 0;
  for (let i = start; i < end; i++) {
    const t = (i - start) / sampleRate;
    phase += (TAU * glideHz(p.fromHz ?? p.hz, p.hz, t, p.glideS ?? 0)) / sampleRate;
    out[i] = (out[i] ?? 0) + Math.sin(phase) * p.level * strike(t, attack, p.decayS);
  }
}

function addNoise(out: Float32Array, z: HitNoise, sampleRate: number, random: () => number): void {
  const start = Math.round((z.delayS ?? 0) * sampleRate);
  const attack = z.attackS ?? DEFAULT_NOISE_ATTACK_S;
  const end = Math.min(
    out.length,
    start + Math.ceil((attack + z.decayS * DECAYS_TO_SILENCE) * sampleRate),
  );
  let c = biquad(z.band, z.hz, z.q, sampleRate);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = start; i < end; i++) {
    const t = (i - start) / sampleRate;
    if (z.sweepS && (i - start) % SWEEP_EVERY === 0)
      c = biquad(z.band, glideHz(z.hz, z.toHz ?? z.hz, t, z.sweepS), z.q, sampleRate);
    const x = random() * 2 - 1;
    const y = c.b0 * x + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    out[i] = (out[i] ?? 0) + y * z.level * strike(t, attack, z.decayS);
  }
}

/** The loudest sample of `data` (from sample `from` to `to`). */
export function peakOf(data: Float32Array, from = 0, to = data.length): number {
  let peak = 0;
  for (let i = Math.max(0, from); i < Math.min(data.length, to); i++)
    peak = Math.max(peak, Math.abs(data[i] ?? 0));
  return peak;
}

/** The root-mean-square level of `data` from sample `from` to `to`. */
export function rmsOf(data: Float32Array, from = 0, to = data.length): number {
  let sum = 0;
  const a = Math.max(0, from);
  const b = Math.min(data.length, to);
  for (let i = a; i < b; i++) sum += (data[i] ?? 0) ** 2;
  return Math.sqrt(sum / Math.max(1, b - a));
}

/** `data` through a high-pass at `hz` (what a phone's small speaker keeps of it, roughly). */
export function highPassed(data: Float32Array, sampleRate: number, hz: number): Float32Array {
  const c = biquad('highpass', hz, Math.SQRT1_2, sampleRate);
  const out = new Float32Array(data.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < data.length; i++) {
    const x = data[i] ?? 0;
    const y = c.b0 * x + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    out[i] = y;
  }
  return out;
}

/** Draws `recipe` at `sampleRate`, faded out at its end and scaled so its loudest sample is 1. */
export function renderRecipe(recipe: HitRecipe, sampleRate: number, seed = 7): Float32Array {
  const out = new Float32Array(Math.ceil(recipe.lengthS * sampleRate));
  for (const p of recipe.partials) addPartial(out, p, sampleRate);
  recipe.noise.forEach((z, i) => addNoise(out, z, sampleRate, seededRandom(seed + i * 101)));
  const fade = Math.max(1, Math.round(HIT_FADE_S * sampleRate));
  for (let i = 0; i < fade && i < out.length; i++) {
    const k = out.length - 1 - i;
    out[k] = (out[k] ?? 0) * (i / fade);
  }
  const peak = peakOf(out);
  if (peak > 0) for (let i = 0; i < out.length; i++) out[i] = (out[i] ?? 0) / peak;
  return out;
}

const drawn = new Map<string, Float32Array>();

/** Voice `id` drawn at `sampleRate`, once (about 1.5 ms a voice on a desk; the player and the level cap share it). */
export function voiceSamples(id: HitVoiceId, sampleRate: number): Float32Array {
  const key = `${id}@${sampleRate}`;
  let d = drawn.get(key);
  if (!d) {
    d = renderRecipe(HIT_RECIPES[id], sampleRate);
    drawn.set(key, d);
  }
  return d;
}

/** One layer to mix: which samples, how fast they are played (2 is an octave up), how loud, how late. */
export interface MixLayer {
  readonly samples: Float32Array;
  readonly rate: number;
  readonly gain: number;
  readonly delayS: number;
}

/** The layers mixed as a player would play them (each resampled at its rate), `lengthS` long. */
export function mixLayers(
  layers: readonly MixLayer[],
  sampleRate: number,
  lengthS: number,
): Float32Array {
  const out = new Float32Array(Math.ceil(lengthS * sampleRate));
  for (const l of layers) {
    const start = Math.round(l.delayS * sampleRate);
    for (let i = start; i < out.length; i++) {
      const pos = (i - start) * l.rate;
      const k = Math.floor(pos);
      if (k + 1 >= l.samples.length) break;
      const a = l.samples[k] ?? 0;
      const b = l.samples[k + 1] ?? 0;
      out[i] = (out[i] ?? 0) + (a + (b - a) * (pos - k)) * l.gain;
    }
  }
  return out;
}
