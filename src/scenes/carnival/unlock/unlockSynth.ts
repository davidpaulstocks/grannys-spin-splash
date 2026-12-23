/**
 * The unlock moment's own sounds (docs/CARNIVAL_UNLOCK_MOMENT_STRATEGY.md section 10), built from
 * oscillators and noise on any audio context (no download): the cue at 90%, the riser while READY,
 * the chime at OPEN, the "ta-DA" and thud at the catch, the whoosh of the power shot and its boom.
 * Every pitch is given by the caller, from the band's chord. Starting values: nobody has heard them.
 * The four building blocks (noise, bell, drop, hiss) are shared with the splurge's sounds.
 */

import { CHIME } from './unlock.data';

const NOISE_SEED = 23;
const MS = 1000;

/** A buffer of seeded white noise `seconds` long, ready to start. */
export function noise(ctx: BaseAudioContext, seconds: number): AudioBufferSourceNode {
  const n = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let seed = NOISE_SEED;
  for (let i = 0; i < n; i++) {
    seed = (seed * 16807) % 2147483647;
    d[i] = (seed / 2147483647) * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  return src;
}

/** A bell-like note: a triangle with a sine an octave above, decaying over `decayS`. */
export function bell(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: number,
  peak: number,
  decayS: number,
): void {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + 0.006);
  g.gain.setTargetAtTime(0, t0 + 0.012, decayS / 3);
  g.connect(dest);
  for (const [type, mul, level] of [
    ['triangle', 1, 1],
    ['sine', 2, 0.35],
  ] as const) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = hz * mul;
    const lv = ctx.createGain();
    lv.gain.value = level;
    o.connect(lv).connect(g);
    o.start(t0);
    o.stop(t0 + decayS * 3);
  }
}

/** A sine falling from `hz` to `toHz` over `s`, with an envelope. */
export function drop(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: number,
  toHz: number,
  s: number,
  peak: number,
): void {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(hz, t0);
  o.frequency.exponentialRampToValueAtTime(toHz, t0 + s);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + 0.005);
  g.gain.setTargetAtTime(0, t0 + s * 0.5, s / 3);
  o.connect(g).connect(dest);
  o.start(t0);
  o.stop(t0 + s * 3);
}

/** Filtered noise: `type` at `hz`, rising to `peak` in `attackS` and decaying over `decayS`. */
export function hiss(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  type: BiquadFilterType,
  hz: number,
  peak: number,
  attackS: number,
  decayS: number,
): void {
  const src = noise(ctx, attackS + decayS * 3);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = hz;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + attackS);
  g.gain.setTargetAtTime(0, t0 + attackS, decayS / 3);
  src.connect(f).connect(g).connect(dest);
  src.start(t0);
}

/** The cue as the bar crosses 90%: two soft rising notes. */
export function buildCue(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: readonly number[],
): void {
  hz.forEach((h, i) => bell(ctx, dest, t0 + (i * CHIME.tadaGapMs) / MS, h, CHIME.cueGain, 0.25));
}

/** The riser while READY: band-passed noise sweeping up with a sine gliding up an octave. Returns a stop. */
export function buildRiser(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  fromHz: number,
): () => void {
  const s = CHIME.riserMs / MS;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, t0);
  out.gain.linearRampToValueAtTime(CHIME.riserGain, t0 + s);
  out.connect(dest);
  const src = noise(ctx, s + 0.2);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.4;
  f.frequency.setValueAtTime(400, t0);
  f.frequency.exponentialRampToValueAtTime(2400, t0 + s);
  src.connect(f).connect(out);
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(fromHz, t0);
  o.frequency.exponentialRampToValueAtTime(fromHz * 2, t0 + s);
  const ol = ctx.createGain();
  ol.gain.value = 0.5;
  o.connect(ol).connect(out);
  src.start(t0);
  o.start(t0);
  o.stop(t0 + s + 0.3);
  return () => {
    const now = ctx.currentTime;
    out.gain.cancelScheduledValues(now);
    out.gain.setValueAtTime(out.gain.value, now);
    out.gain.linearRampToValueAtTime(0, now + 0.04);
    o.stop(now + 0.06);
    src.stop(now + 0.06);
  };
}

/** The chime at OPEN: rising notes `gapMs` apart; a breath of noise on the last; a long tail repeats the top two an octave up. */
export function buildChime(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: readonly number[],
  shimmer: boolean,
  tail: boolean,
): void {
  const gap = CHIME.gapMs / MS;
  hz.forEach((h, i) => bell(ctx, dest, t0 + i * gap, h, CHIME.gain, 0.35));
  const end = t0 + hz.length * gap;
  if (shimmer) hiss(ctx, dest, end - gap, 'highpass', 6000, CHIME.gain * 0.4, 0.02, 0.4);
  if (tail)
    hz.slice(-2).forEach((h, i) =>
      bell(ctx, dest, end + i * gap * 2, h * 2, CHIME.gain * 0.7, 0.6),
    );
}

/** The "ta-DA" at the catch over a soft thud; a low boom and a cymbal for the rarer tiers. */
export function buildTada(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: readonly [number, number],
  boom: boolean,
  cymbal: boolean,
): void {
  bell(ctx, dest, t0, hz[0], CHIME.tadaGain, 0.18);
  bell(ctx, dest, t0 + CHIME.tadaGapMs / MS, hz[1], CHIME.tadaGain, 0.55);
  drop(ctx, dest, t0, 150, 58, 0.15, CHIME.tadaGain);
  hiss(ctx, dest, t0, 'bandpass', 900, CHIME.tadaGain * 0.6, 0.003, 0.05);
  if (boom) drop(ctx, dest, t0, 90, 40, 0.4, CHIME.tadaGain);
  if (cymbal) hiss(ctx, dest, t0, 'highpass', 5000, CHIME.tadaGain * 0.5, 0.004, 0.9);
}

/** The power shot leaves: air sweeping up over 180 ms. */
export function buildWhoosh(ctx: BaseAudioContext, dest: AudioNode, t0: number): void {
  const s = 0.18;
  const src = noise(ctx, s + 0.1);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(500, t0);
  f.frequency.exponentialRampToValueAtTime(3000, t0 + s);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(CHIME.whooshGain, t0 + s * 0.7);
  g.gain.linearRampToValueAtTime(0, t0 + s + 0.05);
  src.connect(f).connect(g).connect(dest);
  src.start(t0);
}

/** The mega-splash: a sine falling 120 to 45 Hz over 220 ms with a splash of noise. */
export function buildBoom(ctx: BaseAudioContext, dest: AudioNode, t0: number): void {
  drop(ctx, dest, t0, 120, 45, 0.22, CHIME.boomGain);
  hiss(ctx, dest, t0, 'lowpass', 1800, CHIME.boomGain * 0.7, 0.004, 0.3);
}
