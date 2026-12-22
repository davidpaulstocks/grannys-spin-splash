/**
 * The Great Gong's sounds, built from oscillators and noise (no download) on any audio context, so the
 * game and an offline render share one graph. A strike is a metallic inharmonic partial set (each partial
 * a detuned pair that beats), a slow tremolo, a short crash of noise and a low sub boom with a falling pitch,
 * all decaying exponentially over three to four seconds. Kept well under the band's peak.
 */

/** Inharmonic partial ratios of a tam-tam, with each one's level and decay time constant, seconds. */
export const GONG_F0 = 96;
export const PARTIAL_RATIOS: readonly number[] = [
  1, 1.19, 1.51, 1.98, 2.43, 2.96, 3.58, 4.31, 5.12, 6.4, 11.4, 17.6, 25,
];
export const PARTIAL_GAINS: readonly number[] = [
  0.5, 0.36, 0.32, 0.26, 0.2, 0.16, 0.12, 0.09, 0.07, 0.05, 0.03, 0.02, 0.012,
];
const TAU_FIRST = 0.85;
const TAU_STEP = 0.84;
const TAU_FLOOR = 0.2;
/** Detune of each partial's twin, Hz (the slow beating that makes it shimmer). */
const BEAT_HZ = [1.6, 2.3, 3.1, 2.7, 3.9, 4.4, 3.3, 5.1, 4.6, 5.8, 7, 8, 9];
const SUB_HZ = 48;
const SUB_GAIN = 0.4;
const MASTER = 0.5;
const TREMOLO_HZ = 3.6;
const TREMOLO_DEPTH = 0.1;
/** Seconds after which every voice has been stopped. */
export const STRIKE_TAIL_S = 5;

export const partialTau = (i: number): number => Math.max(TAU_FLOOR, TAU_FIRST * TAU_STEP ** i);

/** The worst case of every partial peaking at once, before the master level (a bound the tests hold under 1.5, the real peak is measured offline at about 0.58). */
export function peakBound(): number {
  const parts = PARTIAL_GAINS.reduce((a, g) => a + g, 0) * 2 * 0.5;
  return (parts + SUB_GAIN + 0.25) * MASTER;
}

function pannerFor(ctx: BaseAudioContext, dest: AudioNode, pan: number): AudioNode {
  if (typeof ctx.createStereoPanner !== 'function') return dest;
  const p = ctx.createStereoPanner();
  p.pan.value = Math.max(-1, Math.min(1, pan));
  p.connect(dest);
  return p;
}

function voice(
  ctx: BaseAudioContext,
  out: AudioNode,
  t0: number,
  hz: number,
  peak: number,
  tau: number,
  type: OscillatorType = 'sine',
): OscillatorNode {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = hz;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + 0.005);
  g.gain.setTargetAtTime(0, t0 + 0.02, tau);
  o.connect(g).connect(out);
  o.start(t0);
  o.stop(t0 + Math.min(STRIKE_TAIL_S, tau * 8));
  return o;
}

function crash(ctx: BaseAudioContext, out: AudioNode, t0: number, peak: number): void {
  const n = Math.floor(ctx.sampleRate * 0.25);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let seed = 7;
  for (let i = 0; i < n; i++) {
    seed = (seed * 16807) % 2147483647;
    d[i] = (seed / 2147483647) * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1900;
  bp.Q.value = 0.7;
  const g = ctx.createGain();
  g.gain.setValueAtTime(peak, t0);
  g.gain.setTargetAtTime(0, t0 + 0.01, 0.06);
  src.connect(bp).connect(g).connect(out);
  src.start(t0);
}

/** A strike at `t0`: `strength` 1 is the Great Gong's full blow, quieter for echoes. Returns when its last voice has stopped. */
export function buildStrike(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  strength = 1,
  pan = 0,
  pitch = 1,
): number {
  const out = ctx.createGain();
  out.gain.value = MASTER * strength;
  const trem = ctx.createGain();
  trem.gain.value = 1;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = TREMOLO_HZ;
  const depth = ctx.createGain();
  depth.gain.value = TREMOLO_DEPTH;
  lfo.connect(depth).connect(trem.gain);
  lfo.start(t0);
  lfo.stop(t0 + STRIKE_TAIL_S);
  out.connect(trem);
  trem.connect(pannerFor(ctx, dest, pan));
  PARTIAL_RATIOS.forEach((r, i) => {
    const hz = GONG_F0 * r * pitch;
    const peak = (PARTIAL_GAINS[i] ?? 0) * 0.5;
    const tau = partialTau(i);
    voice(ctx, out, t0, hz, peak, tau);
    voice(ctx, out, t0, hz + (BEAT_HZ[i] ?? 3) * pitch, peak, tau);
  });
  const sub = voice(ctx, out, t0, SUB_HZ * 1.5 * pitch, SUB_GAIN, 0.7);
  sub.frequency.setValueAtTime(SUB_HZ * 1.5 * pitch, t0);
  sub.frequency.exponentialRampToValueAtTime(SUB_HZ * pitch, t0 + 0.3);
  crash(ctx, out, t0, 0.25);
  return t0 + STRIKE_TAIL_S;
}

/** The warning: a higher, quieter bong with two echoes, panned to the side it will enter from. */
export function buildWarn(ctx: BaseAudioContext, dest: AudioNode, t0: number, pan: number): void {
  const gaps = [0, 0.36, 0.72];
  gaps.forEach((gap, i) =>
    buildStrike(ctx, dest, t0 + gap, 0.26 * 0.55 ** i, pan * (1 - 0.2 * i), 2.1),
  );
}

/** The sad miss: a low note that sags. */
export function buildMiss(ctx: BaseAudioContext, dest: AudioNode, t0: number, pan: number): void {
  const o = ctx.createOscillator();
  o.type = 'triangle';
  o.frequency.setValueAtTime(150, t0);
  o.frequency.exponentialRampToValueAtTime(62, t0 + 0.9);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(0.22, t0 + 0.04);
  g.gain.setTargetAtTime(0, t0 + 0.1, 0.35);
  o.connect(g).connect(pannerFor(ctx, dest, pan));
  o.start(t0);
  o.stop(t0 + 2.2);
}

/** What the hum is made of: a root, a fifth above, and a high shimmer that wobbles. */
const HUM_HZ = [55, 82.5, 110.7, 440];
const HUM_GAIN = [0.5, 0.3, 0.25, 0.05];
export const HUM_PEAK = 0.16;

export interface Hum {
  /** Moves the hum to `level` (0 to 1) and `pan` (-1 to 1) over about `ms`. */
  set(level: number, pan: number, ms: number): void;
  /** Fades it out and stops it. */
  stop(ms: number): void;
}

/** The deep shimmering hum that builds while the gong is on screen. */
export function buildHum(ctx: BaseAudioContext, dest: AudioNode): Hum {
  const out = ctx.createGain();
  out.gain.value = 0;
  const pan = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
  if (pan) {
    out.connect(pan);
    pan.connect(dest);
  } else out.connect(dest);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 900;
  lp.connect(out);
  const oscs: OscillatorNode[] = HUM_HZ.map((hz, i) => {
    const o = ctx.createOscillator();
    o.type = i === 3 ? 'sine' : 'triangle';
    o.frequency.value = hz * (i === 1 ? 1.004 : 1);
    const g = ctx.createGain();
    g.gain.value = HUM_GAIN[i] ?? 0.2;
    o.connect(g).connect(lp);
    o.start();
    return o;
  });
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.35;
  const lg = ctx.createGain();
  lg.gain.value = 18;
  lfo.connect(lg).connect(lp.frequency);
  lfo.start();
  oscs.push(lfo);
  return {
    set(level, p, ms) {
      const t = ctx.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setTargetAtTime(HUM_PEAK * Math.max(0, Math.min(1, level)), t, ms / 3000);
      if (pan) pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, p)), t, ms / 3000);
    },
    stop(ms) {
      const t = ctx.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setTargetAtTime(0, t, ms / 3000);
      for (const o of oscs) o.stop(t + ms / 1000 + 0.1);
    },
  };
}

/** What `analyse` reports about rendered samples. */
export interface SoundStats {
  readonly peak: number;
  readonly hasNaN: boolean;
  /** Seconds from the loudest window until the level has fallen 40 dB, or null if it never does. */
  readonly decayS: number | null;
}

/** Peak, NaN check and the 40 dB decay time of a mono render. */
export function analyse(samples: ArrayLike<number>, sampleRate: number): SoundStats {
  let peak = 0;
  let hasNaN = false;
  for (const v of Array.from(samples)) {
    if (Number.isNaN(v)) hasNaN = true;
    else peak = Math.max(peak, Math.abs(v));
  }
  const win = Math.max(1, Math.floor(sampleRate * 0.05));
  const rms: number[] = [];
  for (let s = 0; s + win <= samples.length; s += win) {
    let sum = 0;
    for (let i = 0; i < win; i++) sum += (samples[s + i] ?? 0) ** 2;
    rms.push(Math.sqrt(sum / win));
  }
  const top = Math.max(0, ...rms);
  const at = rms.indexOf(top);
  const floor = top * 0.01;
  let decayS: number | null = null;
  for (let i = at; i < rms.length; i++)
    if ((rms[i] ?? 0) < floor) {
      decayS = ((i - at) * win) / sampleRate;
      break;
    }
  return { peak, hasNaN, decayS };
}

/** Renders one strike offline (browser only) and reports it, for the debug hook. */
export async function renderStrikeStats(): Promise<SoundStats> {
  const sr = 22050;
  const ctx = new OfflineAudioContext(1, sr * 7, sr);
  buildStrike(ctx, ctx.destination, 0.05, 1, 0);
  const buf = await ctx.startRendering();
  return analyse(buf.getChannelData(0), sr);
}
