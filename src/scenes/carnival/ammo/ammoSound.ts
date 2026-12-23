/**
 * Plays the ammo's sound recipes (ammoSounds.data.ts) through the shared audio bus, so mute and the
 * ads' fade cover them: a few oscillators and bursts of filtered noise per sound, nothing to
 * download. Throws close together are thinned so a volley is a patter, not a roar.
 */

import { audioBus } from '../../../audio/AudioBus';
import { stopSafely } from '../../../audio/safeTime';
import type { Recipe } from './ammoSounds.data';

const BUS = 'ammo';
const ATTACK_S = 0.006;
/** At least this long between two throw sounds, ms. */
const THROW_GAP_MS = 110;

let noise: { ctx: BaseAudioContext; buf: AudioBuffer } | null = null;
let lastThrowMs = -Infinity;

function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  if (noise && noise.ctx === ctx) return noise.buf;
  const n = Math.floor(ctx.sampleRate * 1);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let seed = 11;
  for (let i = 0; i < n; i++) {
    seed = (seed * 16807) % 2147483647;
    d[i] = (seed / 2147483647) * 2 - 1;
  }
  noise = { ctx, buf };
  return buf;
}

/** Builds one recipe on any audio context (the game's or an offline one), starting at `t0`. */
export function buildRecipe(
  ctx: BaseAudioContext,
  dest: AudioNode,
  recipe: Recipe,
  t0: number,
  level = 1,
  pan = 0,
): void {
  let out: AudioNode = dest;
  if (pan !== 0 && typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(dest);
    out = p;
  }
  for (const v of recipe) {
    const gain = ctx.createGain();
    gain.connect(out);
    if (v[0] === 'noise') {
      const [, band, f0, f1, dur, vol, at = 0] = v;
      const start = t0 + at;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = band;
      filter.frequency.setValueAtTime(f0, start);
      filter.frequency.exponentialRampToValueAtTime(Math.max(20, f1), start + dur);
      src.connect(filter).connect(gain);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol * level, start + ATTACK_S);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      src.start(start);
      stopSafely(src, start, start + dur + 0.02);
    } else {
      const [wave, f0, f1, dur, vol, at = 0] = v;
      const start = t0 + at;
      const osc = ctx.createOscillator();
      osc.type = wave;
      osc.frequency.setValueAtTime(f0, start);
      if (f1 !== f0)
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), start + dur * 0.85);
      osc.connect(gain);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol * level, start + ATTACK_S);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.start(start);
      stopSafely(osc, start, start + dur + 0.02);
    }
  }
}

/** Plays a recipe now; `pan` is -1 (left) to 1 (right). Silent until the browser lets sound start. */
export function playRecipe(recipe: Recipe, level = 1, pan = 0): void {
  if (!audioBus.ready) return;
  const ctx = audioBus.context;
  const dest = audioBus.bus(BUS);
  if (!ctx || !dest) return;
  buildRecipe(ctx, dest, recipe, ctx.currentTime + 0.005, level, pan);
}

/** Makes the noise the recipes share now (a second of it, 12 ms on a desk slowed four times), not at the boss's first rumble. */
export function primeAmmoNoise(): void {
  const ctx = audioBus.ready ? audioBus.context : null;
  if (ctx) noiseBuffer(ctx);
}

/** A throw's sound, thinned: one of a volley's is heard at most every `THROW_GAP_MS`. */
export function playThrow(recipe: Recipe, level = 1, pan = 0): void {
  const nowMs = performance.now();
  if (nowMs - lastThrowMs < THROW_GAP_MS) return;
  lastThrowMs = nowMs;
  playRecipe(recipe, level, pan);
}
