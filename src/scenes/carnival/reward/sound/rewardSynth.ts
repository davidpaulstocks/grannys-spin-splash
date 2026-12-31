/**
 * The win and the wheel's own sounds, built from oscillators and noise (no download) on any audio
 * context: the peg's wooden tick with its note, the pull's ratchet and riser, the crowd's "ooh" and
 * cheer, and the landing chord. Levels are starting values read offline (`tools/reward-check/levels.mjs`);
 * nobody has heard them.
 */

import { bell, drop, hiss, noise } from '../../unlock/unlockSynth';

/** Peak gains before the master volume. */
export const GAIN = {
  landing: 0.2,
  tickWood: 0.11,
  tickNote: 0.12,
  idle: 0.07,
  ratchet: 0.09,
  riser: 0.09,
  ooh: 0.16,
  chord: 0.14,
  chordLow: 0.22,
  cheer: 0.13,
  sparkle: 0.06,
} as const;

const RISER = { fromHz: 380, toHz: 2600, glideS: 0.05, maxS: 12 } as const;
const CHEER_S = 0.9;
const OOH_S = 0.55;

/** One of the Big Win's landings. */
export function buildLanding(ctx: BaseAudioContext, dest: AudioNode, t0: number, hz: number): void {
  bell(ctx, dest, t0, hz, GAIN.landing, 0.6);
  drop(ctx, dest, t0, 150, 60, 0.1, GAIN.landing);
}

/** The pointer on a peg: a dry wooden knock, and the peg's note when it has one. */
export function buildPeg(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  level: number,
  hz: number | null,
): void {
  drop(ctx, dest, t0, 1100, 620, 0.02, (hz === null ? GAIN.idle : GAIN.tickWood) * level);
  hiss(ctx, dest, t0, 'bandpass', 2400, GAIN.tickWood * 0.5 * level, 0.001, 0.02);
  if (hz !== null) bell(ctx, dest, t0, hz, GAIN.tickNote * level, 0.12);
}

/** One click of the pull's ratchet, higher as the band stretches (`share` 0 to 1). */
export function buildRatchet(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  share: number,
): void {
  drop(ctx, dest, t0, 500 + 700 * share, 380 + 500 * share, 0.018, GAIN.ratchet);
  hiss(ctx, dest, t0, 'highpass', 3000, GAIN.ratchet * 0.6, 0.001, 0.015);
}

/** The pull's riser: air that opens as the charge grows. It ends by itself if nobody lets go. */
export interface Riser {
  set(k: number): void;
  stop(): void;
}

export function buildPullRiser(ctx: BaseAudioContext, dest: AudioNode, t0: number): Riser {
  const src = noise(ctx, 1);
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.6;
  f.frequency.value = RISER.fromHz;
  const g = ctx.createGain();
  g.gain.value = 0;
  src.connect(f).connect(g).connect(dest);
  src.start(t0);
  src.stop(t0 + RISER.maxS);
  return {
    set(k) {
      const hz = RISER.fromHz * Math.pow(RISER.toHz / RISER.fromHz, k);
      f.frequency.setTargetAtTime(hz, ctx.currentTime, RISER.glideS);
      g.gain.setTargetAtTime(GAIN.riser * (0.25 + 0.75 * k), ctx.currentTime, RISER.glideS);
    },
    stop() {
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
      src.stop(ctx.currentTime + 0.15);
    },
  };
}

/** Voices as shaped noise: `formants` ring in a swell `s` long that peaks at `peakAt` of it; `wobbleHz` shakes it (0: steady). */
function crowd(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  s: number,
  peak: number,
  peakAt: number,
  formants: readonly (readonly [number, number])[],
  wobbleHz: number,
): void {
  const src = noise(ctx, s + 0.1);
  const swell = ctx.createGain();
  swell.gain.setValueAtTime(0, t0);
  swell.gain.linearRampToValueAtTime(peak, t0 + s * peakAt);
  swell.gain.linearRampToValueAtTime(0, t0 + s);
  swell.connect(dest);
  const shake = ctx.createGain();
  shake.connect(swell);
  if (wobbleHz > 0) {
    shake.gain.value = 0.75;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = wobbleHz;
    const depth = ctx.createGain();
    depth.gain.value = 0.25;
    lfo.connect(depth).connect(shake.gain);
    lfo.start(t0);
    lfo.stop(t0 + s + 0.05);
  }
  for (const [from, to] of formants) {
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 5;
    f.frequency.setValueAtTime(from, t0);
    f.frequency.linearRampToValueAtTime(to, t0 + s);
    src.connect(f).connect(shake);
  }
  src.start(t0);
}

/** The crowd's "ooh" as a full pull flies. */
export function buildOoh(ctx: BaseAudioContext, dest: AudioNode, t0: number): void {
  // Narrow bands of noise are quiet: the gain is made up here.
  crowd(
    ctx,
    dest,
    t0,
    OOH_S,
    GAIN.ooh * 3,
    0.45,
    [
      [330, 460],
      [760, 900],
    ],
    0,
  );
}

/** The cheer at the landing. */
export function buildCheer(ctx: BaseAudioContext, dest: AudioNode, t0: number): void {
  crowd(
    ctx,
    dest,
    t0,
    CHEER_S,
    GAIN.cheer * 3,
    0.25,
    [
      [700, 820],
      [1300, 1500],
      [2600, 2800],
    ],
    9,
  );
}

/** The landing: `hz` is the chord, its low home note first; gold adds a run up on top. */
export function buildLand(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: readonly number[],
  gold: boolean,
): void {
  const [low = 98, ...chord] = hz;
  drop(ctx, dest, t0, low, low * 0.99, 0.5, GAIN.chordLow);
  chord.forEach((h, i) => bell(ctx, dest, t0 + i * 0.012, h, GAIN.chord, 1.1));
  buildCheer(ctx, dest, t0 + 0.05);
  if (gold)
    [...chord, ...chord].forEach((h, i) =>
      bell(ctx, dest, t0 + 0.2 + i * 0.07, h * (i < chord.length ? 2 : 4), GAIN.sparkle, 0.3),
    );
}
