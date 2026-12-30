/**
 * Plays a hit: the voices of `hitVoices.data.ts` drawn once into buffers of the audio context, and a
 * hit's layers (a plan from the scene) started together, panned to where the splash landed, on their
 * own sub-bus in front of the master gain (so mute and the ads' fade cover them). The voice cap is
 * `HitGate`'s. Silent until the browser lets sound start.
 */

import { audioBus } from '../AudioBus';
import { HitGate } from './HitGate';
import { hitSoundOn } from './hitSound.flag';
import { voiceSamples } from './hitSynth';
import {
  HIT_BUS,
  HIT_GATE,
  HIT_LEAD_S,
  HIT_LEVEL,
  HIT_RECIPES,
  HIT_VOICE_IDS,
  type HitVoiceId,
} from './hitVoices.data';

/** One layer of a hit: its voice, its playback rate (2 is an octave up), its gain and its delay. */
export interface HitLayer {
  readonly voice: HitVoiceId;
  readonly rate: number;
  readonly gain: number;
  readonly delayS: number;
}

export type HitBuffers = Readonly<Record<HitVoiceId, AudioBuffer>>;

/** Every voice drawn into a buffer of `ctx` (a few milliseconds; once a context). */
export function makeHitBuffers(ctx: BaseAudioContext): HitBuffers {
  const out: Partial<Record<HitVoiceId, AudioBuffer>> = {};
  for (const id of HIT_VOICE_IDS) {
    const samples = voiceSamples(id, ctx.sampleRate);
    const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
    buffer.getChannelData(0).set(samples);
    out[id] = buffer;
  }
  return out as HitBuffers;
}

/** How long a hit's layers sound, seconds. */
export function hitLength(layers: readonly HitLayer[]): number {
  return Math.max(
    0,
    ...layers.map((l) => HIT_RECIPES[l.voice].lengthS / Math.max(0.05, l.rate) + l.delayS),
  );
}

/** Starts a hit's layers at `t0` on `dest` of any context (the game's, or an offline one for a level check), at `level`. */
export function scheduleHit(
  ctx: BaseAudioContext,
  dest: AudioNode,
  buffers: HitBuffers,
  layers: readonly HitLayer[],
  pan: number,
  t0: number,
  level: number,
): void {
  let out: AudioNode = dest;
  let panner: StereoPannerNode | null = null;
  if (pan !== 0 && typeof ctx.createStereoPanner === 'function') {
    panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    panner.connect(dest);
    out = panner;
  }
  // The panner is let go once every layer through it has ended.
  let left = layers.length;
  for (const l of layers) {
    const src = ctx.createBufferSource();
    src.buffer = buffers[l.voice];
    src.playbackRate.value = l.rate;
    const gain = ctx.createGain();
    gain.gain.value = l.gain * level;
    src.connect(gain).connect(out);
    src.onended = () => {
      gain.disconnect();
      if (--left === 0) panner?.disconnect();
    };
    src.start(Math.max(0, t0 + l.delayS));
  }
}

export class HitVoicePlayer {
  private _ctx: BaseAudioContext | null = null;
  private _buffers: HitBuffers | null = null;
  private readonly _gate: HitGate;

  constructor(maxVoices?: number) {
    this._gate = new HitGate(maxVoices, hitSoundOn() ? HIT_GATE.busyS : undefined);
  }

  /** Draws the voices now if sound is up, so the first hit does not pay for them. */
  prime(): void {
    const ctx = audioBus.context;
    if (ctx) this._buffersFor(ctx);
  }

  /** Plays a hit's layers now at `pan` (-1 left to 1 right), by default on the hits' bus (`via`: another node and a level, for a far hit). False when muted, before sound may start, or dropped by the cap. */
  play(
    layers: readonly HitLayer[],
    pan: number,
    via?: { readonly dest: AudioNode; readonly level: number },
  ): boolean {
    if (!audioBus.ready || layers.length === 0) return false;
    const ctx = audioBus.context;
    const dest = audioBus.bus(HIT_BUS);
    if (!ctx || !dest || ctx.state !== 'running') return false;
    const t0 = ctx.currentTime + HIT_LEAD_S;
    const gain = this._gate.admit(t0, hitLength(layers));
    if (gain === null) return false;
    scheduleHit(
      ctx,
      via?.dest ?? dest,
      this._buffersFor(ctx),
      layers,
      pan,
      t0,
      HIT_LEVEL * gain * (via?.level ?? 1),
    );
    return true;
  }

  private _buffersFor(ctx: BaseAudioContext): HitBuffers {
    if (ctx !== this._ctx || !this._buffers) {
      this._ctx = ctx;
      this._buffers = makeHitBuffers(ctx);
      this._gate.reset();
    }
    return this._buffers;
  }
}
