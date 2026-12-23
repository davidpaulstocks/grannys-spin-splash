/**
 * The sounds of a hit, all synthesised (no download): a heavy thump, the band dipping under it for a
 * moment, the falling tone of a knock-out, the slow heartbeat at one heart and the two rising notes
 * of a heart won back. They play on the master, beside the music; the band is only ever dipped
 * through the bus level it already has (`audioBus.setBusLevel`), never re-routed.
 */

import { audioBus } from '../../../audio/AudioBus';
import { BAND_BUS } from '../../../audio/AudioOrchestra';
import { stopSafely } from '../../../audio/safeTime';
import { SOUND } from './damageFeel.data';

const ATTACK_S = 0.006;
const SILENT = 0.0001;

function live(): { ctx: AudioContext; out: GainNode } | null {
  const ctx = audioBus.context;
  const out = audioBus.master;
  if (!ctx || !out || !audioBus.ready || ctx.state !== 'running') return null;
  return { ctx, out };
}

/** A tone that falls (or holds) from `fromHz` to `toHz` over `seconds`, starting at `at`. */
function tone(
  a: { ctx: AudioContext; out: GainNode },
  at: number,
  fromHz: number,
  toHz: number,
  seconds: number,
  gain: number,
): void {
  const osc = a.ctx.createOscillator();
  const env = a.ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(fromHz, at);
  if (toHz !== fromHz) osc.frequency.exponentialRampToValueAtTime(toHz, at + seconds * 0.85);
  env.gain.setValueAtTime(SILENT, at);
  env.gain.linearRampToValueAtTime(gain, at + ATTACK_S);
  env.gain.exponentialRampToValueAtTime(SILENT, at + seconds);
  osc.connect(env);
  env.connect(a.out);
  osc.start(at);
  stopSafely(osc, at, at + seconds + 0.02);
}

/** The thud on top of the thump: a short burst of noise with the top taken off. */
function thud(a: { ctx: AudioContext; out: GainNode }, at: number, gain: number): void {
  const n = Math.ceil(a.ctx.sampleRate * SOUND.thudS);
  const buffer = a.ctx.createBuffer(1, n, a.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = a.ctx.createBufferSource();
  src.buffer = buffer;
  const low = a.ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = SOUND.thudHz;
  const env = a.ctx.createGain();
  env.gain.value = gain;
  src.connect(low);
  low.connect(env);
  env.connect(a.out);
  src.start(at);
  stopSafely(src, at, at + SOUND.thudS + 0.02);
}

/** The heavy thump of a hit; `strength` 1 is a plain one. */
export function playThump(strength: number): void {
  const a = live();
  if (!a) return;
  const k = Math.max(0, Math.min(1.5, strength));
  const at = a.ctx.currentTime;
  tone(a, at, SOUND.thumpFromHz, SOUND.thumpToHz, SOUND.thumpS, SOUND.thumpGain * k);
  thud(a, at, SOUND.thudGain * k);
}

let duckTimer: ReturnType<typeof setTimeout> | null = null;

/** The band drops to `level` at once, holds for `holdMs` and comes back by itself. */
export function duckBand(level: number, holdMs: number): void {
  if (!audioBus.context) return;
  audioBus.setBusLevel(BAND_BUS, level, SOUND.duckInMs);
  if (duckTimer !== null) clearTimeout(duckTimer);
  duckTimer = setTimeout(() => {
    duckTimer = null;
    audioBus.setBusLevel(BAND_BUS, 1, SOUND.duckOutMs);
  }, holdMs);
}

/** Puts the band back at once (the scene is leaving). */
export function restoreBand(): void {
  if (duckTimer === null) return;
  clearTimeout(duckTimer);
  duckTimer = null;
  audioBus.setBusLevel(BAND_BUS, 1, 0);
}

/** The knock-out: a long tone falling away, like the world winding down. */
export function playKoDrop(): void {
  const a = live();
  if (!a) return;
  tone(a, a.ctx.currentTime, SOUND.koFromHz, SOUND.koToHz, SOUND.koS, SOUND.koGain);
}

/** One heartbeat: "lub" `lubAfterS` from now and "dub" `dubAfterS` after it, at `gain`. */
export function playHeartbeat(gain: number, lubAfterS: number, dubAfterS: number): void {
  const a = live();
  if (!a || gain <= 0) return;
  const at = a.ctx.currentTime + Math.max(0, lubAfterS);
  tone(a, at, SOUND.lubHz, SOUND.lubHz * 0.8, SOUND.beatS, gain);
  tone(a, at + dubAfterS, SOUND.dubHz, SOUND.dubHz * 0.8, SOUND.beatS, gain * 0.7);
}

/** A heart won back: two rising notes. */
export function playHealChime(): void {
  const a = live();
  if (!a) return;
  const at = a.ctx.currentTime;
  SOUND.healHz.forEach((hz, i) =>
    tone(a, at + i * SOUND.healGapS, hz, hz, SOUND.healS, SOUND.healGain),
  );
}

/** A buzz where the browser has one (Android): iOS Safari has no vibration, so the picture and sound must carry a hit alone. */
export function vibrate(pattern: readonly number[]): void {
  try {
    // Before the first tap the browser refuses (and logs an error to the console): wait for it.
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    navigator.vibrate?.([...pattern]);
  } catch {
    // Not allowed or not there: nothing to do.
  }
}
