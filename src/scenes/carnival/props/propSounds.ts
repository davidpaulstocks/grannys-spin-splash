/** The props' voices: a rubber squeak at a pitch, a lower honk, a hoop's swish chime. Synthesised through the audio bus; nothing plays before the first gesture. */

import { audioBus } from '../../../audio/AudioBus';

const PEAK = 0.22;

/** A short squeak: a sine that bends up then settles, `hz` at its top. */
export function playSqueak(hz: number, lengthS = 0.16): void {
  const ctx = audioBus.context;
  const master = audioBus.master;
  if (!audioBus.ready || !ctx || !master) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(hz * 0.8, t);
  osc.frequency.exponentialRampToValueAtTime(hz * 1.15, t + lengthS * 0.35);
  osc.frequency.exponentialRampToValueAtTime(hz * 0.95, t + lengthS);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(PEAK, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + lengthS);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + lengthS + 0.02);
}

/** A bright two-note chime for a hoop made. */
export function playSwish(): void {
  playSqueak(1046, 0.12);
  setTimeout(() => playSqueak(1568, 0.2), 90);
}
