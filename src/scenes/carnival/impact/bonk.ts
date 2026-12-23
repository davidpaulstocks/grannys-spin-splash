/** The rising note of a splash that counted: one short bent tone on the game's sound bus, a step up the chord for each splash. */

import { audioBus } from '../../../audio/AudioBus';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { activeMusic } from '../music/active';
import { BONK } from './soak.data';
import { bonkLadder } from './soakRules';

let lastAt = -Infinity;

/** Plays step `step` of the ladder at `pan` (-1 left to 1 right); `final` is the send-off's longer, louder top note. */
export function bonk(step: number, pan: number, final: boolean): void {
  // The world's own band voices it (the splash's note, and the send-off's top note); this tone is the fallback.
  if (activeMusic()?.bonk(final, performance.now())) return;
  const ctx = audioBus.context;
  const master = audioBus.master;
  if (!ctx || !master || !audioBus.ready || ctx.state !== 'running') return;
  const nowMs = performance.now();
  if (!final && nowMs - lastAt < BONK.minGapMs) return;
  lastAt = nowMs;
  const ladder = bonkLadder(audioOrchestra.currentChordPitches(), BONK.floorMidi, BONK.steps);
  const midi = ladder[Math.min(ladder.length - 1, Math.max(0, step))] ?? BONK.floorMidi;
  const hz = 440 * Math.pow(2, (midi - 69) / 12);
  const t = ctx.currentTime;
  const len = final ? BONK.finalSeconds : BONK.seconds;
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(hz * BONK.bend, t);
  osc.frequency.exponentialRampToValueAtTime(hz, t + BONK.bendS);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(final ? BONK.finalLevel : BONK.level, t + 0.005);
  env.gain.exponentialRampToValueAtTime(0.0001, t + len);
  const panner = ctx.createStereoPanner();
  panner.pan.value = Math.max(-1, Math.min(1, pan));
  osc.connect(env);
  env.connect(panner);
  panner.connect(master);
  osc.start(t);
  osc.stop(t + len + 0.03);
  osc.onended = () => panner.disconnect();
}
