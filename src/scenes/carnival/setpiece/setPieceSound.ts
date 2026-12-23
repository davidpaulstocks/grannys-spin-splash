/** The set pieces' and big moments' sounds, made of oscillators and noise (no download) and played through the shared audio bus. */

import { audioBus } from '../../../audio/AudioBus';

const BUS = 'setpiece';

function env(): { ctx: AudioContext; dest: AudioNode; t: number } | null {
  if (!audioBus.ready) return null;
  const ctx = audioBus.context;
  const dest = audioBus.bus(BUS);
  return ctx && dest ? { ctx, dest, t: ctx.currentTime + 0.01 } : null;
}

function pan(ctx: AudioContext, dest: AudioNode, p: number): AudioNode {
  if (typeof ctx.createStereoPanner !== 'function') return dest;
  const n = ctx.createStereoPanner();
  n.pan.value = Math.max(-1, Math.min(1, p));
  n.connect(dest);
  return n;
}

function tone(
  ctx: AudioContext,
  out: AudioNode,
  t: number,
  from: number,
  to: number,
  dur: number,
  peak: number,
  type: OscillatorType = 'sine',
): void {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(
  ctx: AudioContext,
  out: AudioNode,
  t: number,
  dur: number,
  f0: number,
  f1: number,
  peak: number,
): void {
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.4;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t);
}

/** The warning swoosh from the side a piece comes from (`side` -1 left, 1 right, 0 above). */
export function sfxWarn(side: number): void {
  const e = env();
  if (!e) return;
  const out = pan(e.ctx, e.dest, side * 0.8);
  noise(e.ctx, out, e.t, 0.6, side <= 0 ? 400 : 2400, side <= 0 ? 2600 : 400, 0.28);
  tone(e.ctx, out, e.t, 520, 780, 0.2, 0.08, 'triangle');
}

/** A heavy landing: a low thud (the louder `weight`, 0 to 1, the lower and longer). */
export function sfxThump(weight: number, p = 0): void {
  const e = env();
  if (!e) return;
  const out = pan(e.ctx, e.dest, p);
  tone(e.ctx, out, e.t, 150 - 60 * weight, 45, 0.28 + 0.2 * weight, 0.4 * (0.5 + weight));
  noise(e.ctx, out, e.t, 0.12, 900, 200, 0.12);
}

/** A balloon pops: a pitch that climbs with the count (`step` 0 up). */
export function sfxPop(step: number, p = 0): void {
  const e = env();
  if (!e) return;
  const out = pan(e.ctx, e.dest, p);
  const f = 440 * 2 ** (Math.min(7, step) / 6);
  noise(e.ctx, out, e.t, 0.09, 3000, 900, 0.3);
  tone(e.ctx, out, e.t, f, f * 1.5, 0.16, 0.22, 'triangle');
}

/** A paper crack and a shower of small bells: the pinata bursting. */
export function sfxBurst(p = 0): void {
  const e = env();
  if (!e) return;
  const out = pan(e.ctx, e.dest, p);
  noise(e.ctx, out, e.t, 0.22, 2600, 500, 0.4);
  tone(e.ctx, out, e.t, 120, 50, 0.3, 0.35);
  [1, 1.25, 1.5, 2, 2.5].forEach((r, i) =>
    tone(e.ctx, out, e.t + 0.08 + i * 0.07, 880 * r, 880 * r, 0.5, 0.1, 'triangle'),
  );
}

/** A rising arpeggio: a jackpot. */
export function sfxJackpot(): void {
  const e = env();
  if (!e) return;
  [1, 1.25, 1.5, 2, 2.5, 3].forEach((r, i) =>
    tone(e.ctx, e.dest, e.t + i * 0.07, 523 * r, 523 * r, 0.6, 0.16, 'triangle'),
  );
}

/** A small blow when a piece is hit and a shield rings: a glassy clink. */
export function sfxClink(p = 0): void {
  const e = env();
  if (!e) return;
  const out = pan(e.ctx, e.dest, p);
  tone(e.ctx, out, e.t, 1760, 1500, 0.2, 0.16, 'triangle');
}
