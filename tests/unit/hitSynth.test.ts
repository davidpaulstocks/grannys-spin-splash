import { describe, expect, it } from 'vitest';

import {
  highPassed,
  mixLayers,
  peakOf,
  renderRecipe,
  rmsOf,
  seededRandom,
  strike,
} from '../../src/audio/hits/hitSynth';
import { HIT_RECIPES, HIT_VOICE_IDS, type HitVoiceId } from '../../src/audio/hits/hitVoices.data';

const SR = 48000;
const voices = Object.fromEntries(
  HIT_VOICE_IDS.map((id) => [id, renderRecipe(HIT_RECIPES[id], SR)]),
) as Record<HitVoiceId, Float32Array>;

/** The share of the first `seconds` that is above `hz`, by RMS (a phone's speaker keeps only that part). */
function brightShare(d: Float32Array, seconds: number, hz = 1500): number {
  const n = Math.round(seconds * SR);
  return rmsOf(highPassed(d, SR, hz), 0, n) / Math.max(1e-9, rmsOf(d, 0, n));
}

/** The frequency of a stretch, from its zero crossings. */
function crossingsHz(d: Float32Array, from: number, to: number): number {
  let n = 0;
  for (let i = Math.round(from * SR) + 1; i < Math.round(to * SR); i++)
    if ((d[i - 1] ?? 0) < 0 && (d[i] ?? 0) >= 0) n++;
  return n / (to - from);
}

describe('hit voices', () => {
  it('each voice peaks at 1, lasts its length and ends in silence', () => {
    for (const id of HIT_VOICE_IDS) {
      const d = voices[id];
      expect(peakOf(d)).toBeCloseTo(1, 5);
      expect(d.length).toBe(Math.ceil(HIT_RECIPES[id].lengthS * SR));
      expect(Math.abs(d[d.length - 1] ?? 1)).toBeLessThan(1e-3);
      expect(d.length / SR).toBeLessThanOrEqual(0.5);
    }
  });

  it('is drawn the same every time', () => {
    const a = renderRecipe(HIT_RECIPES.splat, SR);
    const b = renderRecipe(HIT_RECIPES.splat, SR);
    expect(Array.from(a.slice(0, 500))).toEqual(Array.from(b.slice(0, 500)));
    expect(seededRandom(3)()).toBe(seededRandom(3)());
  });

  it('puts the splat, the tock and the ting mostly above 1.5 kHz, so a phone carries them', () => {
    expect(brightShare(voices.splat, 0.05)).toBeGreaterThan(0.75);
    expect(brightShare(voices.tock, 0.05)).toBeGreaterThan(0.6);
    expect(brightShare(voices.ting, 0.05)).toBeGreaterThan(0.8);
  });

  it('strikes at once: the loudest moment is in the first 15 ms', () => {
    for (const id of HIT_VOICE_IDS) {
      const d = voices[id];
      const early = peakOf(d, 0, Math.round(0.015 * SR));
      expect(early).toBeGreaterThan(0.6);
    }
  });

  it('lands the pop on its note (C5) once its glide is over', () => {
    expect(crossingsHz(voices.pop, 0.04, 0.12)).toBeGreaterThan(480);
    expect(crossingsHz(voices.pop, 0.04, 0.12)).toBeLessThan(570);
  });

  it('keeps the thump low and the clang bright', () => {
    expect(brightShare(voices.thump, 0.05)).toBeLessThan(0.3);
    expect(brightShare(voices.clang, 0.05)).toBeGreaterThan(0.35);
  });

  it('rises and falls as a strike does', () => {
    expect(strike(-1, 0.01, 0.1)).toBe(0);
    expect(strike(0.005, 0.01, 0.1)).toBeCloseTo(0.5);
    expect(strike(0.11, 0.01, 0.1)).toBeCloseTo(Math.exp(-1));
  });

  it('mixes layers at their rate, gain and delay', () => {
    const one = mixLayers([{ samples: voices.tock, rate: 1, gain: 0.5, delayS: 0 }], SR, 0.2);
    expect(peakOf(one)).toBeCloseTo(0.5, 2);
    const late = mixLayers([{ samples: voices.tock, rate: 1, gain: 1, delayS: 0.05 }], SR, 0.2);
    expect(peakOf(late, 0, Math.round(0.049 * SR))).toBe(0);
    const fast = mixLayers([{ samples: voices.pop, rate: 2, gain: 1, delayS: 0 }], SR, 0.3);
    expect(crossingsHz(fast, 0.02, 0.06)).toBeGreaterThan(960);
  });
});
