/**
 * The sound of water landing on a thing: a short struck resonance (a few
 * decaying sine partials, ratios and decay times set per material in
 * `asmr.data.ts`) with a very short filtered noise burst on the front. It
 * knows nothing about the game or the audio bus: given a context and a
 * destination it schedules one impact, and it throttles each material and
 * caps the voices sounding at once, refusing a new impact rather than cutting
 * an old one.
 */

import { hzOf, filterTo, gainTo, noiseTo, oscillator } from '../orchestra/synth/synthKit';
import { SILENCE, TAIL_SECONDS } from '../orchestra/synth/synthKit.data';
import {
  ASMR_LEVEL,
  IMPACT_ATTACK_SECONDS,
  IMPACT_LEVEL,
  IMPACT_MAX_HZ,
  IMPACT_MAX_VOICES,
  IMPACT_MIN_INTERVAL_MS,
  IMPACT_MIN_STRENGTH,
  MATERIAL_TUNING,
} from './asmr.data';
import type { Material } from './materials';

/** The level of an impact of `strength` (0..1): never below `IMPACT_MIN_STRENGTH` of full. */
export function impactPeak(strength: number): number {
  const clamped = Math.min(1, Math.max(0, strength));
  return IMPACT_LEVEL * ASMR_LEVEL * (IMPACT_MIN_STRENGTH + (1 - IMPACT_MIN_STRENGTH) * clamped);
}

export class ImpactPlayer {
  private readonly _lastAtMs = new Map<Material, number>();
  /** Audio times at which the impacts now sounding end. */
  private _ends: number[] = [];

  /**
   * Schedules one impact of `material` at `midi`, panned to `pan` (-1..1), at
   * `strength` 0..1. Returns false when the material sounded too recently
   * (`nowMs` is the wall clock in ms) or too many impacts are already sounding.
   */
  play(
    ctx: BaseAudioContext,
    dest: AudioNode,
    material: Material,
    pan: number,
    strength: number,
    midi: number,
    nowMs: number,
  ): boolean {
    const last = this._lastAtMs.get(material);
    if (last !== undefined && nowMs - last < IMPACT_MIN_INTERVAL_MS) return false;
    const now = ctx.currentTime;
    this._ends = this._ends.filter((end) => end > now);
    if (this._ends.length >= IMPACT_MAX_VOICES) return false;
    this._lastAtMs.set(material, nowMs);

    const tuning = MATERIAL_TUNING[material];
    const peak = impactPeak(strength);
    const longest = Math.max(...tuning.partials.map((p) => p.decay));
    const end = now + longest + TAIL_SECONDS;
    this._ends.push(end);

    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.min(1, Math.max(-1, pan));
    panner.connect(dest);
    const total = tuning.partials.reduce((sum, p) => sum + p.level, 0);
    const base = hzOf(midi);
    for (const partial of tuning.partials) {
      const hz = base * partial.ratio;
      if (hz > IMPACT_MAX_HZ) continue;
      const voice = ctx.createGain();
      voice.connect(panner);
      voice.gain.setValueAtTime(SILENCE, now);
      voice.gain.linearRampToValueAtTime(
        (peak * partial.level) / total,
        now + IMPACT_ATTACK_SECONDS,
      );
      voice.gain.exponentialRampToValueAtTime(SILENCE, now + partial.decay);
      oscillator(ctx, 'sine', hz, now, end).connect(voice);
    }
    const burst = gainTo(ctx, panner, 0);
    burst.gain.setValueAtTime(peak * tuning.noiseLevel, now);
    burst.gain.exponentialRampToValueAtTime(SILENCE, now + tuning.noiseSeconds);
    noiseTo(ctx, filterTo(ctx, burst, 'bandpass', tuning.noiseHz, 1), now, end);
    return true;
  }
}
