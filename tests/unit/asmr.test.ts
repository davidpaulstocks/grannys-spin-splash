import { describe, expect, it, vi } from 'vitest';

import { HUM, IMPACT_MAX_VOICES, MATERIAL_TUNING } from '../../src/audio/asmr/asmr.data';
import { chordPitches, fallbackPitches, nearestChordTone } from '../../src/audio/asmr/chordTones';
import { humPitchMidi, humVibratoCents, selectHummers } from '../../src/audio/asmr/humRules';
import { ImpactPlayer, impactPeak } from '../../src/audio/asmr/ImpactPlayer';
import { MATERIALS, materialOf } from '../../src/audio/asmr/materials';
import type { InstrumentFamily } from '../../src/audio/orchestra/families';
import { SYNTH_INSTRUMENT_IDS } from '../../src/audio/orchestra/synth/registry';
import { chord } from '../../src/audio/orchestra/theory';
import { SCORES } from '../../src/audio/scores';

const FAMILIES: readonly InstrumentFamily[] = [
  'strings',
  'bass',
  'woodwind',
  'brass',
  'plucked',
  'keys',
  'percussion',
];

describe('materials', () => {
  it('gives every instrument family a material', () => {
    for (const family of FAMILIES) expect(MATERIALS).toContain(materialOf(family));
  });

  it('gives every instrument any score or the synth plays a material', () => {
    const instruments = new Set([
      ...SCORES.flatMap((score) => score.seats.map((seat) => seat.instrument)),
      ...SYNTH_INSTRUMENT_IDS,
    ]);
    for (const id of instruments) expect(MATERIALS, id).toContain(materialOf(id));
  });

  it('puts the obvious ones where a listener would', () => {
    expect(materialOf('brass')).toBe('brass');
    expect(materialOf('trumpet_stac')).toBe('brass');
    expect(materialOf('timpani')).toBe('skin');
    expect(materialOf('glock')).toBe('glass');
    expect(materialOf('cymbal_crash')).toBe('metal');
    expect(materialOf('xylo')).toBe('wood');
    expect(materialOf('piano')).toBe('key');
    expect(materialOf('harp')).toBe('string');
    expect(materialOf('syn_bell_fm')).toBe('glass');
  });

  it('has tuning for every material', () => {
    for (const material of MATERIALS) {
      expect(MATERIAL_TUNING[material].partials.length).toBeGreaterThan(0);
    }
  });
});

describe('chord tones', () => {
  const cMajor = chord('C');

  it('lists the chord tones across the keyboard', () => {
    const pitches = chordPitches(cMajor);
    expect(pitches).toContain(60);
    expect(pitches).toContain(64);
    expect(pitches).toContain(67);
    expect(pitches).not.toContain(61);
    expect(pitches.every((p) => [0, 4, 7].includes(p % 12))).toBe(true);
  });

  it('picks the chord tone nearest a home register', () => {
    const pitches = chordPitches(cMajor);
    expect(nearestChordTone(pitches, 62)).toBe(60); // 60 and 64 are both 2 away: the lower wins
    expect(nearestChordTone(pitches, 66)).toBe(67);
    expect(nearestChordTone(pitches, 49)).toBe(48);
    expect(nearestChordTone([], 70)).toBe(70);
    expect(fallbackPitches().length).toBeGreaterThan(0);
  });

  it('follows the chord: a different chord gives different tones for the same home', () => {
    const am = chordPitches(chord('Am'));
    expect(nearestChordTone(am, 68)).toBe(69);
  });
});

describe('the hum', () => {
  const tone = 69;

  it('sits an octave below its chord tone at rest', () => {
    expect(humPitchMidi(tone, 0)).toBe(tone - 12);
  });

  it('is exactly the chord tone at full speed', () => {
    expect(humPitchMidi(tone, 1)).toBe(tone);
    expect(humPitchMidi(tone, HUM.fullCharge)).toBe(tone);
  });

  it('rises monotonically with speed', () => {
    let last = -Infinity;
    for (let charge = 0; charge <= 1.0001; charge += 0.05) {
      const pitch = humPitchMidi(tone, charge);
      expect(pitch).toBeGreaterThanOrEqual(last);
      last = pitch;
    }
  });

  it('wavers at rest and is still at full speed', () => {
    expect(humVibratoCents(0)).toBe(HUM.vibratoCents);
    expect(humVibratoCents(1)).toBe(0);
    expect(humVibratoCents(0.5)).toBeLessThan(humVibratoCents(0.25));
  });

  it('gives at most four voices, keeps the ones it has and drops the stale', () => {
    const now = 10000;
    const candidates = [0, 1, 2, 3, 4, 5].map((id) => ({ id, lastHitMs: now - id * 10 }));
    const chosen = selectHummers(candidates, new Set<number>(), now);
    expect(chosen).toEqual([0, 1, 2, 3]);
    // A spinner already humming keeps its voice over a newer one.
    expect(selectHummers(candidates, new Set([5]), now)).toContain(5);
    expect(selectHummers(candidates, new Set([5]), now)).toHaveLength(HUM.maxVoices);
    // Hit too long ago: silent.
    expect(selectHummers([{ id: 9, lastHitMs: now - HUM.hangMs - 1 }], new Set(), now)).toEqual([]);
  });
});

describe('impacts', () => {
  /** A context that counts what an impact builds. */
  function fakeContext() {
    const param = () => ({
      value: 0,
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    });
    const node = (extra: Record<string, unknown> = {}) => ({ connect: vi.fn(), ...extra });
    return {
      currentTime: 0,
      sampleRate: 8000,
      createGain: () => node({ gain: param() }),
      createStereoPanner: () => node({ pan: param() }),
      createOscillator: () =>
        node({ frequency: param(), detune: param(), start: vi.fn(), stop: vi.fn() }),
      createBiquadFilter: () => node({ frequency: param(), Q: param() }),
      createBufferSource: () => node({ start: vi.fn(), stop: vi.fn() }),
      createBuffer: (_c: number, length: number) => ({
        getChannelData: () => new Float32Array(length),
      }),
    } as unknown as BaseAudioContext;
  }

  const dest = {} as unknown as AudioNode;

  it('throttles one material but not another', () => {
    const player = new ImpactPlayer();
    const ctx = fakeContext();
    expect(player.play(ctx, dest, 'brass', 0, 1, 60, 1000)).toBe(true);
    expect(player.play(ctx, dest, 'brass', 0, 1, 60, 1010)).toBe(false);
    expect(player.play(ctx, dest, 'wood', 0, 1, 60, 1010)).toBe(true);
    expect(player.play(ctx, dest, 'brass', 0, 1, 60, 1500)).toBe(true);
  });

  it('caps the voices sounding at once', () => {
    const player = new ImpactPlayer();
    const ctx = fakeContext();
    let accepted = 0;
    // Spread over time so the throttle never refuses; all end after "now" (the clock is stopped at 0).
    for (let i = 0; i < IMPACT_MAX_VOICES + 5; i++) {
      if (player.play(ctx, dest, 'string', 0, 1, 60, i * 1000)) accepted++;
    }
    expect(accepted).toBe(IMPACT_MAX_VOICES);
  });

  it('makes a harder strike louder, and never silent', () => {
    expect(impactPeak(1)).toBeGreaterThan(impactPeak(0.5));
    expect(impactPeak(0.5)).toBeGreaterThan(impactPeak(0));
    expect(impactPeak(0)).toBeGreaterThan(0);
  });
});
