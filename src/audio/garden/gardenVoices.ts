/**
 * The Garden's one-shot voices, synthesised on any `BaseAudioContext` (so an offline render measures
 * them): a throw's whoosh, a far hit's wet tail and the back line's thump, and each creature's own pop.
 * They only schedule nodes at a time and release them when done.
 */

import { CREATURE_LEVEL, DEPTH_MIX, PLOP, type CreatureVoice } from './garden.data';
import type { DepthMix } from './gardenRules';

let noiseCache: { ctx: BaseAudioContext; buf: AudioBuffer } | null = null;

/** A second of white noise, drawn once per context. */
function noise(ctx: BaseAudioContext): AudioBuffer {
  if (noiseCache?.ctx === ctx) return noiseCache.buf;
  const n = ctx.sampleRate;
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let seed = 12345;
  for (let i = 0; i < n; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    d[i] = seed / 2147483648 - 1;
  }
  noiseCache = { ctx, buf };
  return buf;
}

/** An impulse response of decaying filtered noise (the far garden's air), `lenS` seconds. */
export function makeTail(ctx: BaseAudioContext, lenS: number): AudioBuffer {
  const n = Math.floor(ctx.sampleRate * lenS);
  const buf = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let seed = 777 + c * 91;
    let lp = 0;
    for (let i = 0; i < n; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      lp += 0.35 * (seed / 2147483648 - 1 - lp);
      d[i] = lp * Math.pow(1 - i / n, 3);
    }
  }
  return buf;
}

function burst(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  len: number,
  type: BiquadFilterType,
  f0: number,
  f1: number,
  q: number,
  peak: number,
  attack: number,
): void {
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, at);
  f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + len);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0005, at + len);
  src.connect(f).connect(g).connect(dest);
  src.start(at);
  src.stop(at + len + 0.05);
}

function tone(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  type: OscillatorType,
  f0: number,
  f1: number,
  len: number,
  peak: number,
): void {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, at);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + len * 0.9);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(peak, at + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0005, at + len);
  o.connect(g).connect(dest);
  o.start(at);
  o.stop(at + len + 0.05);
}

/** The whoosh of a throw: noise through a band that sweeps up (and eases back for a lob), `lenS` s long. */
export function playWhoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  w: { f0: number; f1: number; q: number; gain: number; lenS: number },
): void {
  burst(ctx, dest, at, w.lenS, 'bandpass', w.f0, w.f1, w.q, w.gain, w.lenS * 0.45);
}

/** The thump under the back line's big splash. */
export function playThump(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  gain = 1,
  pitch = 1,
): void {
  const t = DEPTH_MIX.thump;
  tone(ctx, dest, at, 'sine', t.hz0 * pitch, t.hz1 * pitch, t.lenS / pitch, t.gain * gain);
  burst(ctx, dest, at, 0.12, 'lowpass', 600 * pitch, 120 * pitch, 0.7, t.gain * 0.5 * gain, 0.004);
}

/** A small round plop: water into leaves. */
export function playPlop(ctx: BaseAudioContext, dest: AudioNode, at: number): void {
  tone(ctx, dest, at, 'sine', PLOP.hz0, PLOP.hz1, PLOP.lenS, PLOP.gain);
}

/** A creature's own pop at `at`. */
export function playCreature(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  voice: CreatureVoice,
  pitch = 1,
): void {
  const lv = CREATURE_LEVEL[voice];
  switch (voice) {
    case 'squeak':
      tone(ctx, dest, at, 'sine', 900 * pitch, 2100 * pitch, 0.12, lv);
      tone(ctx, dest, at + 0.1, 'sine', 1900 * pitch, 1100 * pitch, 0.09, lv * 0.7);
      return;
    case 'balloon':
      burst(ctx, dest, at, 0.06, 'highpass', 2500, 1800, 0.7, lv, 0.001);
      tone(ctx, dest, at, 'triangle', 220 * pitch, 80, 0.08, lv * 0.6);
      return;
    case 'poof':
      burst(ctx, dest, at, 0.22, 'bandpass', 1400, 500, 0.5, lv, 0.02);
      tone(ctx, dest, at, 'sine', 160 * pitch, 90, 0.16, lv * 0.5);
      return;
    case 'clonk':
      tone(ctx, dest, at, 'sine', 330 * pitch, 300 * pitch, 0.14, lv);
      tone(ctx, dest, at, 'square', 740 * pitch, 520 * pitch, 0.05, lv * 0.35);
      burst(ctx, dest, at, 0.03, 'bandpass', 2400, 1500, 2, lv * 0.6, 0.001);
  }
}

/** The extra a far hit gets, besides the (filtered, softened) hit itself: its thump on the back line. */
export function playFarExtras(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  mix: DepthMix,
): void {
  if (mix.thump) playThump(ctx, dest, at);
}
