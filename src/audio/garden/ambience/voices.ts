/** The living soundscape's one-shot voices, synthesised on any `BaseAudioContext` (so an offline render measures them). Each schedules nodes at a time and lets them end. */

import { CHARGE, FLOURISH, INSECT, KEY, LEAVES, SNAP, VOCAL } from './ambience.data';
import { midiHz, type BirdPhrase, type VocalKind } from './ambienceRules';

let noiseCache: { ctx: BaseAudioContext; buf: AudioBuffer } | null = null;
/** A second of looping noise, drawn once per context. */
export function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  if (noiseCache?.ctx === ctx) return noiseCache.buf;
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let seed = 4242;
  for (let i = 0; i < d.length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    d[i] = seed / 2147483648 - 1;
  }
  noiseCache = { ctx, buf };
  return buf;
}

function pan(ctx: BaseAudioContext, dest: AudioNode, p: number): AudioNode {
  if (typeof ctx.createStereoPanner !== 'function') return dest;
  const n = ctx.createStereoPanner();
  n.pan.value = Math.max(-1, Math.min(1, p));
  n.connect(dest);
  return n;
}

function tone(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  type: OscillatorType,
  hz0: number,
  hz1: number,
  len: number,
  gain: number,
  attack = 0.008,
): void {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(hz0, at);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, hz1), at + len * 0.9);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0005, at + len);
  o.connect(g).connect(dest);
  o.start(at);
  o.stop(at + len + 0.05);
}

function noiseBurst(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  len: number,
  type: BiquadFilterType,
  hz0: number,
  hz1: number,
  q: number,
  gain: number,
  attack: number,
): void {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuffer(ctx);
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(hz0, at);
  f.frequency.exponentialRampToValueAtTime(Math.max(20, hz1), at + len);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + Math.min(attack, len * 0.8));
  g.gain.linearRampToValueAtTime(0, at + len);
  s.connect(f).connect(g).connect(dest);
  s.start(at);
  s.stop(at + len + 0.02);
}

/** A bird's phrase (robin, wren, dove or finch) at `at`, panned where it sits. */
export function playBird(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  p: BirdPhrase,
  level: number,
): void {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = p.kind === 'dove' ? 1400 : 5600;
  lp.connect(pan(ctx, dest, p.pan));
  for (const n of p.notes)
    tone(
      ctx,
      lp,
      at + n.at,
      p.kind === 'dove' ? 'sine' : 'triangle',
      n.hz0,
      n.hz1,
      n.lenS,
      level * n.gain,
      0.01,
    );
}

/** A soft gust through leaves, `lenS` seconds. */
export function playLeaves(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  lenS: number,
  p: number,
  hz: number,
  level: number,
): void {
  noiseBurst(
    ctx,
    pan(ctx, dest, p),
    at,
    lenS,
    'bandpass',
    hz,
    hz * 0.7,
    0.9,
    level * LEAVES.gain,
    lenS * 0.4,
  );
}

/** A gnat drifting past: two close sines, wobbling, panned across. */
export function playInsect(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  hz: number,
  level: number,
): void {
  const len = INSECT.lenS;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(level * INSECT.gain, at + len * 0.45);
  env.gain.linearRampToValueAtTime(0, at + len);
  const p = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
  if (p) {
    p.pan.setValueAtTime(0.85, at);
    p.pan.linearRampToValueAtTime(-0.85, at + len);
    env.connect(p).connect(dest);
  } else env.connect(dest);
  const wob = ctx.createOscillator();
  wob.frequency.value = 38;
  const wd = ctx.createGain();
  wd.gain.value = hz * 0.03;
  wob.connect(wd);
  for (const d of [1, 1.012]) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = hz * d;
    wd.connect(o.frequency);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    o.connect(lp).connect(env);
    o.start(at);
    o.stop(at + len + 0.05);
  }
  wob.start(at);
  wob.stop(at + len + 0.05);
}

/** The elastic's snap on release: a click and a falling twang. */
export function playSnap(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  s: { hz0: number; hz1: number; gain: number },
): void {
  noiseBurst(ctx, dest, at, 0.025, 'highpass', 3200, 2400, 0.7, s.gain * 0.8, 0.001);
  tone(ctx, dest, at, 'triangle', s.hz0, s.hz1, SNAP.lenS, s.gain, 0.002);
  tone(ctx, dest, at, 'sine', s.hz0 * 2, s.hz1 * 2, SNAP.lenS * 0.6, s.gain * 0.3, 0.002);
}

/** A soft bell pip at `hz`: the chain's link. */
export function playPip(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  hz: number,
  gain: number,
  lenS: number,
): void {
  tone(ctx, dest, at, 'sine', hz, hz, lenS, gain, 0.004);
  tone(ctx, dest, at, 'sine', hz * 2.76, hz * 2.76, lenS * 0.4, gain * 0.25, 0.002);
}

/** A creature's small voice. */
export function playVocal(
  ctx: BaseAudioContext,
  dest: AudioNode,
  at: number,
  kind: VocalKind,
  pitch: number,
): void {
  const g = VOCAL.gain;
  switch (kind) {
    case 'giggle':
      for (let i = 0; i < 4; i++)
        tone(
          ctx,
          dest,
          at + i * 0.07,
          'triangle',
          700 * pitch * (1 + i * 0.05),
          980 * pitch,
          0.06,
          g * (1 - i * 0.15),
        );
      return;
    case 'boing':
      tone(ctx, dest, at, 'sine', 180 * pitch, 520 * pitch, 0.22, g, 0.01);
      tone(ctx, dest, at + 0.02, 'sine', 360 * pitch, 1040 * pitch, 0.16, g * 0.3, 0.01);
      return;
    case 'hoot':
      tone(ctx, dest, at, 'sine', 420 * pitch, 330 * pitch, 0.2, g, 0.03);
      tone(ctx, dest, at + 0.2, 'sine', 380 * pitch, 300 * pitch, 0.25, g * 0.9, 0.03);
      return;
    case 'squeal':
      tone(ctx, dest, at, 'sawtooth', 1100 * pitch, 2300 * pitch, 0.12, g * 0.4, 0.005);
      tone(ctx, dest, at + 0.1, 'sine', 2200 * pitch, 1300 * pitch, 0.1, g * 0.6, 0.005);
  }
}

/** The bright flourish when a bandleader is freed: a G major arpeggio, up and ringing. */
export function playFlourish(ctx: BaseAudioContext, dest: AudioNode, at: number): void {
  KEY.flourish.forEach((m, i) => {
    const hz = midiHz(m);
    tone(
      ctx,
      dest,
      at + i * FLOURISH.stepS,
      'triangle',
      hz,
      hz,
      FLOURISH.noteLenS,
      FLOURISH.gain,
      0.006,
    );
    tone(
      ctx,
      dest,
      at + i * FLOURISH.stepS,
      'sine',
      hz * 2,
      hz * 2,
      FLOURISH.noteLenS * 0.5,
      FLOURISH.gain * 0.3,
      0.004,
    );
  });
}

/** The boom when the charged bomb lands: a deep drop under a rush of splash. */
export function playBoom(ctx: BaseAudioContext, dest: AudioNode, at: number): void {
  const b = CHARGE.boom;
  tone(ctx, dest, at, 'sine', b.hz0, b.hz1, b.lenS, b.gain, 0.004);
  noiseBurst(ctx, dest, at, 0.35, 'lowpass', 1800, 200, 0.7, b.gain * 0.4, 0.01);
}
