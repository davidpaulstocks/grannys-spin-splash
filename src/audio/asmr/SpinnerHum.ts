/**
 * Spinners that sing: a quiet pitched hum for each spinner being hit (or hit
 * in the last 800 ms), four voices at most. It rises as the spinner speeds up
 * and settles exactly on a note of the chord sounding at full speed, where
 * its slow vibrato stops: the moment it locks in. Driven by one `update`
 * call a frame. Silent, and free, when the audio context is not running.
 */

import { audioBus } from '../AudioBus';
import { audioOrchestra } from '../AudioOrchestra';
import { hzOf, oscillator } from '../orchestra/synth/synthKit';
import { ASMR_LEVEL, HUM } from './asmr.data';
import { fallbackPitches, nearestChordTone } from './chordTones';
import { humPitchMidi, humVibratoCents, selectHummers, type HumCandidate } from './humRules';

/** A spinner that water is landing on right now. */
export interface HumHit {
  /** Which spinner (its seat on the wall). */
  readonly id: number;
  /** Where it is across the stage, -1 (left) to 1 (right). */
  readonly pan: number;
  /** Its speed as a fraction of full speed, 0..1. */
  readonly charge: number;
}

interface Seen extends HumCandidate {
  pan: number;
  charge: number;
}

interface Voice {
  readonly gain: GainNode;
  readonly panner: StereoPannerNode;
  readonly sine: OscillatorNode;
  readonly upper: OscillatorNode;
  readonly depth: GainNode;
  readonly lfo: OscillatorNode;
}

/** A voice that has been released is stopped this long after, in release times. */
const STOP_AFTER_RELEASES = 3;
/** Setting a target with this time constant has settled by about three of them. */
const SETTLE_TIME_CONSTANTS = 3;

export class SpinnerHum {
  private readonly _seen = new Map<number, Seen>();
  private readonly _voices = new Map<number, Voice>();

  /**
   * Call once a frame with the spinners water is landing on (an empty list is
   * fine). `nowMs` is the wall clock; leave it out outside tests.
   */
  update(hits: readonly HumHit[], nowMs: number = performance.now()): void {
    const ctx = audioBus.context;
    const master = audioBus.master;
    if (!ctx || !master || !audioBus.ready || ctx.state !== 'running') {
      this.releaseAll();
      return;
    }
    for (const hit of hits) {
      this._seen.set(hit.id, { id: hit.id, lastHitMs: nowMs, pan: hit.pan, charge: hit.charge });
    }
    const wanted = selectHummers([...this._seen.values()], new Set(this._voices.keys()), nowMs);
    for (const [id, seen] of this._seen) {
      if (nowMs - seen.lastHitMs > HUM.hangMs) this._seen.delete(id);
    }
    for (const id of [...this._voices.keys()]) {
      if (!wanted.includes(id)) this._release(id, ctx);
    }
    if (wanted.length === 0) return;

    const pitches = audioOrchestra.currentChordPitches();
    const tone = nearestChordTone(pitches.length > 0 ? pitches : fallbackPitches(), HUM.homeMidi);
    for (const id of wanted) {
      const seen = this._seen.get(id);
      if (!seen) continue;
      const voice = this._voices.get(id) ?? this._start(ctx, master, id);
      this._follow(ctx, voice, seen, tone);
    }
  }

  /** Releases every hum (pause, an ad, the end of the scene). */
  releaseAll(): void {
    this._seen.clear();
    const ctx = audioBus.context;
    if (!ctx) return;
    for (const id of [...this._voices.keys()]) this._release(id, ctx);
  }

  /** Builds the voice for spinner `id`: a sine and a quieter triangle an octave up, panned, with a slow vibrato. */
  private _start(ctx: AudioContext, master: AudioNode, id: number): Voice {
    const now = ctx.currentTime;
    const never = Number.MAX_SAFE_INTEGER;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(HUM.level * ASMR_LEVEL, now + HUM.attackSeconds);
    const panner = ctx.createStereoPanner();
    gain.connect(panner);
    panner.connect(master);
    const sine = oscillator(ctx, 'sine', hzOf(HUM.homeMidi), now, never);
    sine.connect(gain);
    const upper = oscillator(ctx, 'triangle', hzOf(HUM.homeMidi) * 2, now, never);
    const upperGain = ctx.createGain();
    upperGain.gain.value = HUM.upperLevel;
    upper.connect(upperGain);
    upperGain.connect(gain);
    const lfo = oscillator(ctx, 'sine', HUM.vibratoHz, now, never);
    const depth = ctx.createGain();
    depth.gain.value = HUM.vibratoCents;
    lfo.connect(depth);
    depth.connect(sine.detune);
    depth.connect(upper.detune);
    const voice = { gain, panner, sine, upper, depth, lfo };
    this._voices.set(id, voice);
    return voice;
  }

  /** Moves a voice to where its spinner is: pitch, vibrato and place. */
  private _follow(ctx: AudioContext, voice: Voice, seen: Seen, tone: number): void {
    const now = ctx.currentTime;
    const step = HUM.glideSeconds / SETTLE_TIME_CONSTANTS;
    const hz = hzOf(humPitchMidi(tone, seen.charge));
    voice.sine.frequency.setTargetAtTime(hz, now, step);
    voice.upper.frequency.setTargetAtTime(hz * 2, now, step);
    voice.depth.gain.setTargetAtTime(humVibratoCents(seen.charge), now, step);
    voice.panner.pan.setTargetAtTime(Math.min(1, Math.max(-1, seen.pan)), now, step);
  }

  /** Fades a voice out and stops it. */
  private _release(id: number, ctx: AudioContext): void {
    const voice = this._voices.get(id);
    if (!voice) return;
    this._voices.delete(id);
    const now = ctx.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setTargetAtTime(0, now, HUM.releaseSeconds / SETTLE_TIME_CONSTANTS);
    const stopAt = now + HUM.releaseSeconds * STOP_AFTER_RELEASES;
    for (const osc of [voice.sine, voice.upper, voice.lfo]) {
      try {
        osc.stop(stopAt);
      } catch {
        // Already scheduled to stop: nothing to do.
      }
    }
  }
}

/** Shared instance — the one hum for the one wall. */
export const spinnerHum = new SpinnerHum();
