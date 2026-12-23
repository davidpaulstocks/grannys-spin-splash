/**
 * The end-of-place moment's own sounds, built from oscillators and noise (no download) on any audio
 * context: the flashbulb's shutter, the stamp as a singer lands in the band, the counter's tick, the
 * rush of the dive, and the villain's "nyah nyah nyah-nyah nyah" when he wins a round. Kept well
 * under the band.
 */

/** The playground taunt: sol mi la sol mi. Hz and ms. */
export const NYAH_NOTES: readonly { readonly hz: number; readonly ms: number }[] = [
  { hz: 392, ms: 290 },
  { hz: 329.6, ms: 290 },
  { hz: 440, ms: 150 },
  { hz: 392, ms: 290 },
  { hz: 329.6, ms: 430 },
];
/** The whole taunt's length, ms. */
export const NYAH_MS = NYAH_NOTES.reduce((sum, n) => sum + n.ms, 0);
const NYAH_GAIN = 0.16;
const NOISE_SEED = 11;

function noise(ctx: BaseAudioContext, seconds: number): AudioBufferSourceNode {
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

function burst(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: number,
  q: number,
  peak: number,
  tau: number,
  type: BiquadFilterType = 'bandpass',
): void {
  const src = noise(ctx, tau * 8);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = hz;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(peak, t0);
  g.gain.setTargetAtTime(0, t0 + 0.004, tau);
  src.connect(f).connect(g).connect(dest);
  src.start(t0);
}

function blip(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  hz: number,
  toHz: number,
  peak: number,
  tau: number,
  type: OscillatorType = 'sine',
): void {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(hz, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, toHz), t0 + tau * 3);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(peak, t0 + 0.004);
  g.gain.setTargetAtTime(0, t0 + 0.01, tau);
  o.connect(g).connect(dest);
  o.start(t0);
  o.stop(t0 + tau * 9);
}

/** The camera's shutter: two dry clicks. */
export function buildShutter(ctx: BaseAudioContext, dest: AudioNode, t0: number): void {
  burst(ctx, dest, t0, 3600, 0.8, 0.22, 0.012, 'highpass');
  burst(ctx, dest, t0 + 0.055, 2600, 0.8, 0.18, 0.016, 'highpass');
  blip(ctx, dest, t0, 2100, 1800, 0.05, 0.02);
}

/** A singer lands in the band: a soft thump and a slap. */
export function buildStamp(ctx: BaseAudioContext, dest: AudioNode, t0: number): void {
  blip(ctx, dest, t0, 150, 58, 0.34, 0.05);
  burst(ctx, dest, t0, 900, 0.7, 0.14, 0.02);
}

/** The counter ticks up. */
export function buildTick(ctx: BaseAudioContext, dest: AudioNode, t0: number): void {
  blip(ctx, dest, t0, 1320, 1320, 0.1, 0.03, 'triangle');
  blip(ctx, dest, t0 + 0.07, 1760, 1760, 0.1, 0.05, 'triangle');
}

/** The rush into the next world: air that rises over `seconds`. */
export function buildWhoosh(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  seconds: number,
): void {
  const src = noise(ctx, seconds + 0.2);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.1;
  f.frequency.setValueAtTime(320, t0);
  f.frequency.exponentialRampToValueAtTime(2600, t0 + seconds);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(0.2, t0 + seconds * 0.75);
  g.gain.linearRampToValueAtTime(0, t0 + seconds + 0.12);
  src.connect(f).connect(g).connect(dest);
  src.start(t0);
}

/** The villain's taunt, sung through his nose. Returns when it ends. */
export function buildNyah(ctx: BaseAudioContext, dest: AudioNode, t0: number): number {
  const nose = ctx.createBiquadFilter();
  nose.type = 'bandpass';
  nose.frequency.value = 1150;
  nose.Q.value = 3.2;
  const out = ctx.createGain();
  out.gain.value = NYAH_GAIN;
  nose.connect(out).connect(dest);
  let t = t0;
  for (const n of NYAH_NOTES) {
    const s = n.ms / 1000;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    // Each "nyah" scoops up into its note.
    o.frequency.setValueAtTime(n.hz * 0.9, t);
    o.frequency.exponentialRampToValueAtTime(n.hz, t + 0.05);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + 0.025);
    g.gain.setValueAtTime(1, t + s * 0.7);
    g.gain.linearRampToValueAtTime(0, t + s * 0.96);
    o.connect(g).connect(nose);
    o.start(t);
    o.stop(t + s);
    t += s;
  }
  return t;
}
