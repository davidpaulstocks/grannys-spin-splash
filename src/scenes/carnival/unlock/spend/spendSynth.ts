/**
 * The splurge's sounds, built from oscillators and noise on any audio context (no download), from the
 * unlock moment's building blocks (`unlockSynth.ts`): the present's whoosh and landing, a coin's tick,
 * the till's ka-ching, the bar's draining glide, and the burst's pop and rustle. Pitches are given by
 * the caller. Numbers in `spendSound.data.ts`; nobody has heard them.
 */

import { bell, drop, hiss, noise } from '../unlockSynth';
import { SPEND_SOUND as S } from './spendSound.data';

const MS = 1000;
const CENTS_PER_OCTAVE = 1200;
/** A tap's attack, s. */
const TAP_S = 0.002;

/** open: air falling as the present drops, then the box landing with a thud and a boxy knock. */
export function buildOpen(ctx: BaseAudioContext, dest: AudioNode, t0: number): void {
  const s = S.whooshMs / MS;
  const src = noise(ctx, s + 0.1);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(S.whooshFromHz, t0);
  f.frequency.exponentialRampToValueAtTime(S.whooshToHz, t0 + s);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(S.whooshGain, t0 + s * 0.3);
  g.gain.linearRampToValueAtTime(0, t0 + s);
  src.connect(f).connect(g).connect(dest);
  src.start(t0);
  const land = t0 + S.thudAtMs / MS;
  drop(ctx, dest, land, S.thudFromHz, S.thudToHz, S.thudMs / MS, S.thudGain);
  hiss(ctx, dest, land, 'bandpass', S.boxHz, S.boxGain, TAP_S, S.snapS * 2);
}

/** coin: a short bright tick at `hz`. */
export function buildCoinTick(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: number,
): void {
  bell(ctx, dest, t0, hz, S.coinGain, S.coinDecayS);
}

/** paid: the till's ka-ching (a click, then two bells a little apart) at `hz`; with a soft thump under it when `thump`. */
export function buildKaChing(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: number,
  thump: boolean,
): void {
  hiss(ctx, dest, t0, 'bandpass', S.clickHz, S.clickGain, TAP_S, S.clickS);
  const t1 = t0 + S.chingAfterMs / MS;
  bell(ctx, dest, t1, hz, S.chingGain, S.chingDecayS);
  bell(ctx, dest, t1, hz * 2 ** (S.detuneCents / CENTS_PER_OCTAVE), S.chingGain, S.chingDecayS);
  if (thump) drop(ctx, dest, t0, S.thumpFromHz, S.thumpToHz, S.thumpS, S.thumpGain);
}

/** drain: a quiet sine gliding down an octave from `hz` over `ms`. */
export function buildDrain(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: number,
  ms: number,
): void {
  const s = Math.max(S.clickS, ms / MS);
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(hz, t0);
  o.frequency.exponentialRampToValueAtTime(hz / 2, t0 + s);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(S.drainGain, t0 + s * 0.2);
  g.gain.linearRampToValueAtTime(0, t0 + s);
  o.connect(g).connect(dest);
  o.start(t0);
  o.stop(t0 + s + S.clickS);
}

/** burst: a pop with a snap, then paper rustling. */
export function buildBurst(ctx: BaseAudioContext, dest: AudioNode, t0: number): void {
  drop(ctx, dest, t0, S.popFromHz, S.popToHz, S.popS, S.popGain);
  hiss(ctx, dest, t0, 'bandpass', S.snapHz, S.popGain / 2, TAP_S / 2, S.snapS);
  for (let i = 0; i < S.rustles; i++) {
    const t = t0 + ((i + 0.5) * S.rustleMs) / S.rustles / MS;
    const fade = 1 - i / (S.rustles + 1);
    hiss(ctx, dest, t, 'highpass', S.rustleHz, S.rustleGain * fade, TAP_S * 2, S.rustleS);
  }
}
