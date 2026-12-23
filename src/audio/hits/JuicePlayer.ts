/**
 * Plays the chain's juice sounds (`juiceSynth.ts`): each voice drawn once into a buffer of the audio
 * context, a sound's layers started together on the hits' bus (so mute and the ads' fade cover them),
 * with its own small voice cap so a chime never takes a hit's place. Silent until sound may start.
 */

import { audioBus } from '../AudioBus';
import { HitGate } from './HitGate';
import { HIT_BUS, HIT_LEAD_S, HIT_LEVEL } from './hitVoices.data';
import { juiceLength, juiceSamples, type JuiceLayer } from './juiceSynth';
import { JUICE_VOICE_IDS, type JuiceVoiceId } from './juiceVoices.data';

type Buffers = Readonly<Record<JuiceVoiceId, AudioBuffer>>;

export class JuicePlayer {
  private _ctx: BaseAudioContext | null = null;
  private _buffers: Buffers | null = null;
  private readonly _gate: HitGate;

  constructor(maxVoices: number) {
    this._gate = new HitGate(maxVoices);
  }

  /** Draws the voices now if sound is up, so the first chime does not pay for them. */
  prime(): void {
    const ctx = audioBus.context;
    if (ctx) this._buffersFor(ctx);
  }

  /** Plays `layers` now at `pan` (-1 left to 1 right). False when muted, before sound may start, or capped. */
  play(layers: readonly JuiceLayer[], pan = 0): boolean {
    if (!audioBus.ready || layers.length === 0) return false;
    const ctx = audioBus.context;
    const dest = audioBus.bus(HIT_BUS);
    if (!ctx || !dest || ctx.state !== 'running') return false;
    const t0 = ctx.currentTime + HIT_LEAD_S;
    const k = this._gate.admit(t0, juiceLength(layers));
    if (k === null) return false;
    const buffers = this._buffersFor(ctx);
    let out: AudioNode = dest;
    let panner: StereoPannerNode | null = null;
    if (pan !== 0 && typeof ctx.createStereoPanner === 'function') {
      panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      panner.connect(dest);
      out = panner;
    }
    let left = layers.length;
    for (const l of layers) {
      const src = ctx.createBufferSource();
      src.buffer = buffers[l.voice];
      src.playbackRate.value = l.rate;
      const gain = ctx.createGain();
      gain.gain.value = l.gain * HIT_LEVEL * k;
      src.connect(gain).connect(out);
      src.onended = () => {
        gain.disconnect();
        if (--left === 0) panner?.disconnect();
      };
      src.start(Math.max(0, t0 + l.delayS));
    }
    return true;
  }

  private _buffersFor(ctx: BaseAudioContext): Buffers {
    if (ctx !== this._ctx || !this._buffers) {
      const out: Partial<Record<JuiceVoiceId, AudioBuffer>> = {};
      for (const id of JUICE_VOICE_IDS) {
        const samples = juiceSamples(id, ctx.sampleRate);
        const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
        buffer.getChannelData(0).set(samples);
        out[id] = buffer;
      }
      this._ctx = ctx;
      this._buffers = out as Buffers;
      this._gate.reset();
    }
    return this._buffers;
  }
}
