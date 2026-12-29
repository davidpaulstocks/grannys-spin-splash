/** The boss's blow in sound, all synthesised: a rising sting as he rears back, a comic boing after the thud, and a short cackle. They play on the master (so an ad's mute covers them). */

import { audioBus } from '../../../audio/AudioBus';
import { stopSafely } from '../../../audio/safeTime';

const SILENT = 0.0001;

function live(): { ctx: AudioContext; out: GainNode } | null {
  const ctx = audioBus.context;
  const out = audioBus.master;
  if (!ctx || !out || !audioBus.ready || ctx.state !== 'running') return null;
  return { ctx, out };
}

/** One voice: `type` wave sliding through `hz` (one frequency per step across `seconds`), starting `after` seconds from now. */
function voice(
  type: OscillatorType,
  hz: readonly number[],
  seconds: number,
  gain: number,
  after = 0,
): void {
  const a = live();
  if (!a || hz.length === 0) return;
  const at = a.ctx.currentTime + after;
  const osc = a.ctx.createOscillator();
  const env = a.ctx.createGain();
  osc.type = type;
  hz.forEach((f, i) => {
    const t = at + (seconds * i) / Math.max(1, hz.length - 1);
    if (i === 0) osc.frequency.setValueAtTime(f, t);
    else osc.frequency.exponentialRampToValueAtTime(f, t);
  });
  env.gain.setValueAtTime(SILENT, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.012);
  env.gain.exponentialRampToValueAtTime(SILENT, at + seconds);
  osc.connect(env);
  env.connect(a.out);
  osc.start(at);
  stopSafely(osc, at, at + seconds + 0.02);
}

/** He rears back: two low notes climbing, so the blow is heard coming (`seconds` long). */
export function playBossSting(seconds: number): void {
  voice('sawtooth', [110, 150, 220], seconds, 0.07);
  voice('square', [165, 220, 330], seconds * 0.8, 0.035, seconds * 0.15);
}

/** The comic boing after the thud: a spring wobbling down. */
export function playBoing(strength = 1): void {
  voice('sine', [520, 190, 360, 170, 240], 0.55, 0.16 * strength);
}

/** A short cackle: three quick falling squawks. */
export function playCackle(): void {
  for (let i = 0; i < 3; i++) voice('square', [420 - i * 40, 250 - i * 25], 0.11, 0.045, i * 0.13);
}
