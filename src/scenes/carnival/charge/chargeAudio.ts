/**
 * The charged blast's sounds, made of oscillators and noise (no download) through the shared audio bus:
 * a pressure whine that rises in pitch and level as the charge builds, a held hum at FULL, the blast's
 * boom and roar of water, a pump's chuff while it reloads, and a ding when it is ready again.
 */

import { audioBus } from '../../../audio/AudioBus';
import { feelBlast, feelCharge } from '../feel/feelHooks';

const BUS = 'setpiece';
const WHINE_LO = 180;
const WHINE_HI = 980;

function env(): { ctx: AudioContext; dest: AudioNode } | null {
  if (!audioBus.ready) return null;
  const ctx = audioBus.context;
  const dest = audioBus.bus(BUS);
  return ctx && dest ? { ctx, dest } : null;
}

function noiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const b = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * seconds)), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

interface Whine {
  osc: OscillatorNode;
  sub: OscillatorNode;
  hum: OscillatorNode;
  gain: GainNode;
  humGain: GainNode;
  filter: BiquadFilterNode;
}

export class ChargeAudio {
  private _w: Whine | null = null;
  private _full = false;

  /** The whine at charge `share` (it starts on the first call). */
  set(share: number, full: boolean): void {
    feelCharge(share);
    const e = env();
    if (!e) return;
    const { ctx } = e;
    this._w ??= this._make(ctx, e.dest);
    const w = this._w;
    const t = ctx.currentTime;
    const f = WHINE_LO * (WHINE_HI / WHINE_LO) ** share;
    w.osc.frequency.setTargetAtTime(f, t, 0.03);
    w.sub.frequency.setTargetAtTime(f * 0.501, t, 0.03);
    w.filter.frequency.setTargetAtTime(600 + 3200 * share, t, 0.05);
    w.gain.gain.setTargetAtTime(full ? 0.035 : 0.012 + 0.05 * share * share, t, 0.04);
    if (full !== this._full) w.humGain.gain.setTargetAtTime(full ? 0.09 : 0, t, 0.05);
    this._full = full;
  }

  /** Silences the whine and hum. */
  stop(): void {
    const w = this._w;
    this._w = null;
    this._full = false;
    if (!w) return;
    const t = w.osc.context.currentTime;
    w.gain.gain.setTargetAtTime(0, t, 0.02);
    w.humGain.gain.setTargetAtTime(0, t, 0.02);
    for (const o of [w.osc, w.sub, w.hum]) o.stop(t + 0.15);
  }

  private _make(ctx: AudioContext, dest: AudioNode): Whine {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 6;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    filter.connect(gain).connect(dest);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    const sub = ctx.createOscillator();
    sub.type = 'square';
    osc.connect(filter);
    sub.connect(filter);
    const humGain = ctx.createGain();
    humGain.gain.value = 0;
    humGain.connect(dest);
    const hum = ctx.createOscillator();
    hum.type = 'triangle';
    hum.frequency.value = 110;
    // A slow tremolo on the hum: the held note throbs.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 9;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 18;
    lfo.connect(lfoGain).connect(hum.frequency);
    hum.connect(humGain);
    const t = ctx.currentTime;
    for (const o of [osc, sub, hum, lfo]) o.start(t);
    lfo.stop(t + 30);
    return { osc, sub, hum, gain, humGain, filter };
  }

  /** The blast: a sub boom falling in pitch, a crack and a long roar of water; `power` 0 to 1. */
  blast(power: number): void {
    feelBlast(power);
    const e = env();
    if (!e) return;
    const { ctx, dest } = e;
    const t = ctx.currentTime + 0.005;
    const boom = ctx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(120, t);
    boom.frequency.exponentialRampToValueAtTime(34, t + 0.6);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0, t);
    bg.gain.linearRampToValueAtTime(0.5 * power, t + 0.01);
    bg.gain.setTargetAtTime(0, t + 0.05, 0.25);
    boom.connect(bg).connect(dest);
    boom.start(t);
    boom.stop(t + 1.4);
    const roar = ctx.createBufferSource();
    roar.buffer = noiseBuffer(ctx, 1.6);
    const lp = ctx.createBiquadFilter();
    lp.type = 'bandpass';
    lp.frequency.setValueAtTime(2600, t);
    lp.frequency.exponentialRampToValueAtTime(500, t + 1.2);
    lp.Q.value = 0.7;
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0, t);
    rg.gain.linearRampToValueAtTime(0.35 * power, t + 0.015);
    rg.gain.setTargetAtTime(0, t + 0.1, 0.35);
    roar.connect(lp).connect(rg).connect(dest);
    roar.start(t);
  }

  /** One chuff of the pump. */
  pump(): void {
    const e = env();
    if (!e) return;
    const { ctx, dest } = e;
    const t = ctx.currentTime + 0.005;
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer(ctx, 0.12);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.12, t);
    g.gain.setTargetAtTime(0, t + 0.02, 0.03);
    n.connect(f).connect(g).connect(dest);
    n.start(t);
  }

  /** Ready again: a bright two-note ding. */
  ready(): void {
    const e = env();
    if (!e) return;
    const { ctx, dest } = e;
    [1320, 1760].forEach((hz, i) => {
      const t = ctx.currentTime + 0.01 + i * 0.07;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = hz;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.005);
      g.gain.setTargetAtTime(0, t + 0.01, 0.08);
      o.connect(g).connect(dest);
      o.start(t);
      o.stop(t + 0.5);
    });
  }
}
