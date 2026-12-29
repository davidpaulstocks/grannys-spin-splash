/**
 * The sling's voice while it is pulled: a creaking elastic (stick-slip noise and a low tone whose pitch and
 * level follow the pull) and, while a full pull is held for the charge blast, a rising hum; a snap when it
 * is let go. Continuous, so it never ticks (the meter's own ticks stay the only steps). Fed by the power
 * meter's heat bridge each frame; nothing happens outside the Garden or with the layer off.
 */

import { gardenSound } from '../gardenSound';
import { chargeFor, creakFor, layerOn, snapFor } from './ambienceRules';
import { CREAK } from './ambience.data';
import { noiseBuffer, playSnap } from './voices';
import { pageSearch } from '../../../systems/testSave';

interface Voice {
  readonly ctx: BaseAudioContext;
  readonly band: BiquadFilterNode;
  readonly noiseGain: GainNode;
  readonly tone: OscillatorNode;
  readonly toneGain: GainNode;
  readonly slip: OscillatorNode;
  readonly hum: OscillatorNode;
  readonly shimmer: OscillatorNode;
  readonly humGain: GainNode;
  readonly stops: AudioScheduledSourceNode[];
}

class PullSound {
  private _v: Voice | null = null;
  private _level = 0;

  /** One frame of the pull (`level` 0 to 1, `charge` the held-full share). */
  update(level: number, pulling: boolean, charge: number): void {
    if (!layerOn('pull', pageSearch())) return;
    if (!pulling || level < CREAK.minLevel) return void this.release();
    const v = this._voice();
    if (!v) return;
    this._level = level;
    const t = v.ctx.currentTime;
    const c = creakFor(level);
    v.band.frequency.setTargetAtTime(c.noiseHz, t, 0.04);
    v.noiseGain.gain.setTargetAtTime(c.gain, t, CREAK.fadeS);
    v.tone.frequency.setTargetAtTime(c.toneHz, t, 0.04);
    v.toneGain.gain.setTargetAtTime(c.gain * 0.5, t, CREAK.fadeS);
    v.slip.frequency.setTargetAtTime(c.slipHz, t, 0.05);
    if (layerOn('charge', pageSearch())) {
      const h = chargeFor(charge);
      v.hum.frequency.setTargetAtTime(h.hz, t, 0.08);
      v.shimmer.frequency.setTargetAtTime(h.shimmerHz, t, 0.08);
      v.humGain.gain.setTargetAtTime(h.gain, t, 0.1);
    }
  }

  /** The pull ends: the creak fades and, when it was a real pull, the elastic snaps. */
  release(): void {
    const v = this._v;
    if (!v) return;
    const t = v.ctx.currentTime;
    for (const g of [v.noiseGain, v.toneGain, v.humGain]) {
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0, t, CREAK.releaseS);
    }
    for (const s of v.stops) {
      try {
        s.stop(t + 0.4);
      } catch {
        /* already stopped */
      }
    }
    this._v = null;
    const snap = snapFor(this._level);
    const out = gardenSound.momentOut();
    if (snap && out && layerOn('snap', pageSearch()) && gardenSound.admitVoice(0.2, 1))
      playSnap(out.context, out, t, snap);
    this._level = 0;
  }

  private _voice(): Voice | null {
    if (this._v) return this._v;
    const out = gardenSound.momentOut();
    if (!out) return null;
    const ctx = out.context;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    src.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 3;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0;
    // The stick-slip: a low oscillator wobbles the noise's level.
    const slip = ctx.createOscillator();
    slip.type = 'sawtooth';
    const slipDepth = ctx.createGain();
    slipDepth.gain.value = 0.4;
    slip.connect(slipDepth).connect(noiseGain.gain);
    src.connect(band).connect(noiseGain).connect(out);
    const tone = ctx.createOscillator();
    tone.type = 'triangle';
    const toneGain = ctx.createGain();
    toneGain.gain.value = 0;
    tone.connect(toneGain).connect(out);
    const hum = ctx.createOscillator();
    hum.type = 'sine';
    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    const humGain = ctx.createGain();
    humGain.gain.value = 0;
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.25;
    hum.connect(humGain);
    shimmer.connect(shimmerGain).connect(humGain);
    humGain.connect(out);
    const stops: AudioScheduledSourceNode[] = [src, slip, tone, hum, shimmer];
    for (const s of stops) s.start();
    this._v = { ctx, band, noiseGain, tone, toneGain, slip, hum, shimmer, humGain, stops };
    return this._v;
  }
}

export const pullSound = new PullSound();
