/**
 * The sound of a throw stopped by a shield: a struck plate (partials that do not agree with each other,
 * high up, ringing for under half a second) and then a small high ping as the water skips off. A hit on a
 * villain is a low thump, so the two cannot be mistaken. Synthesised; nothing to download.
 */

import { CLANG } from '../scenes/carnival/block/block.data';
import { audioBus } from './AudioBus';
import { stopSafely } from './safeTime';

const ATTACK_S = 0.003;

/** Rings out at `pan` (-1 left to 1 right), `strength` 0 to 1. */
export function playBlockClang(pan: number, strength: number): void {
  const ctx = audioBus.context;
  const master = audioBus.master;
  if (!ctx || !master || !audioBus.ready || ctx.state !== 'running') return;
  const out = ctx.createStereoPanner();
  out.pan.value = Math.max(-0.7, Math.min(0.7, pan * 0.7));
  out.connect(master);
  const tone = (hz: number, level: number, seconds: number, at: number, type: OscillatorType) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, at);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(Math.max(0.0002, level * strength), at + ATTACK_S);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    osc.connect(gain).connect(out);
    osc.start(at);
    stopSafely(osc, at, at + seconds + 0.02);
    return osc;
  };
  const now = ctx.currentTime;
  CLANG.partials.forEach(([ratio, level, seconds], i) =>
    tone(CLANG.baseHz * ratio, level, seconds, now, i === 0 ? 'triangle' : 'sine'),
  );
  const p = CLANG.ping;
  const last = tone(p.hz, p.level, p.seconds, now + p.delayS, 'sine');
  last.onended = () => out.disconnect();
}
