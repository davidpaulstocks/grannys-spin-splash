/**
 * Plays the leaves. `rustleBeforePeek(coverId, peekInMs)` is for whoever is about to show a creature from
 * behind a cover; `CoverFlats.rustle` (the leaves' own shake) already plays through here, so a caller that
 * shakes the leaves for its tell must not call both. One voice of the Garden's budget each, given up first.
 */

import { featureOn } from '../../systems/featureSwitch';
import { gardenSound } from './gardenSound';
import { RUSTLE_ON, RUSTLE_SOUND } from './rustle.data';
import { rustleFor, tellDelayMs, type Rustle } from './rustleRules';

let noise: AudioBuffer | null = null;
let lastAt = -1e9;
/** The last few played, for the tests and the test hook. */
export const rustlesPlayed: { coverId: string; force: number }[] = [];

export const rustleOn = (): boolean => featureOn('rustle', RUSTLE_ON);

function noiseFor(ctx: BaseAudioContext): AudioBuffer {
  if (noise?.sampleRate === ctx.sampleRate) return noise;
  noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}

function play(ctx: BaseAudioContext, out: AudioNode, r: Rustle, atS: number): void {
  const src = ctx.createBufferSource();
  src.buffer = noiseFor(ctx);
  src.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = r.hz;
  band.Q.value = RUSTLE_SOUND.q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, atS);
  for (const [at, level] of r.breaths) {
    const t = atS + at;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(r.gain * level, t + RUSTLE_SOUND.breathS * 0.35);
    g.gain.linearRampToValueAtTime(0, t + RUSTLE_SOUND.breathS);
  }
  src.connect(band).connect(g);
  if (typeof ctx.createStereoPanner === 'function') {
    const p = ctx.createStereoPanner();
    p.pan.value = r.pan;
    g.connect(p).connect(out);
  } else g.connect(out);
  src.start(atS, Math.random() * 0.3);
  src.stop(atS + r.lenS + 0.02);
}

/** Something stirs in `coverId`; false when the plain swish should play instead (switched off). */
export function gardenRustle(coverId: string, force: number, pan?: number, delayMs = 0): boolean {
  if (!rustleOn()) return false;
  const out = gardenSound.momentOut();
  if (!out) return true; // the Garden's sound is off, muted or not started: silence is right
  const ctx = out.context;
  const at = ctx.currentTime + delayMs / 1000;
  const r = rustleFor(coverId, force, pan);
  if (Math.abs(at - lastAt) * 1000 < RUSTLE_SOUND.againMs) return true;
  if (!gardenSound.admitVoice(r.lenS + delayMs / 1000, RUSTLE_SOUND.priority)) return true;
  lastAt = at;
  rustlesPlayed.push({ coverId, force });
  if (rustlesPlayed.length > 20) rustlesPlayed.shift();
  play(ctx, out, r, at);
  return true;
}

/** A creature will peek from behind `coverId` in `peekInMs`: its leaves are heard `RUSTLE_SOUND.leadMs` before. */
export function rustleBeforePeek(
  coverId: string,
  peekInMs: number = RUSTLE_SOUND.leadMs,
  pan?: number,
): void {
  gardenRustle(coverId, RUSTLE_SOUND.tellForce, pan, tellDelayMs(peekInMs));
}
