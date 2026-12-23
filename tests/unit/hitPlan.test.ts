import { describe, expect, it } from 'vitest';

import { HitGate } from '../../src/audio/hits/HitGate';
import { highPassed, mixLayers, peakOf, renderRecipe, rmsOf } from '../../src/audio/hits/hitSynth';
import {
  HIT_GATE,
  HIT_LEVEL,
  HIT_RECIPES,
  HIT_VOICE_IDS,
  type HitVoiceId,
} from '../../src/audio/hits/hitVoices.data';
import type { HitLayer } from '../../src/audio/hits/HitVoicePlayer';
import { hitLength } from '../../src/audio/hits/HitVoicePlayer';
import {
  capPeak,
  chainTone,
  inRegister,
  planHit,
  toneLadder,
  type HitAsk,
} from '../../src/scenes/carnival/hitsound/hitPlan';
import {
  HIT_PEAK_CAP,
  HIT_MATERIALS,
  HIT_RATE_MAX,
  HIT_RATE_MIN,
  type HitMaterial,
} from '../../src/scenes/carnival/hitsound/hitPlan.data';

/** G major across the keyboard, as the orchestra reports a chord. */
const G = [43, 47, 50, 55, 59, 62, 67, 71, 74, 79, 83, 86, 91, 95];
const ask = (o: Partial<HitAsk> = {}): HitAsk => ({
  material: 'soft',
  size: 140,
  chain: 1,
  final: true,
  bullseye: false,
  chord: G,
  ...o,
});
const MATERIALS = Object.keys(HIT_MATERIALS) as HitMaterial[];
const popOf = (layers: readonly HitLayer[]): HitLayer | undefined =>
  layers.find((l) => l.voice === 'pop');
const midiOf = (rate: number, ref = 72): number => ref + 12 * Math.log2(rate);

const SR = 48000;
/** The master gain every sound passes (AudioBus BASE_VOLUME). */
const MASTER = 0.65;
/** The Garden band's loudest sample at the master, read live on 23 December (24 hits, 22 s). */
const BAND_LOUDEST = 0.56;
const buffers = Object.fromEntries(
  HIT_VOICE_IDS.map((id) => [id, renderRecipe(HIT_RECIPES[id], SR)]),
) as Record<HitVoiceId, Float32Array>;
const atMaster = (layers: readonly HitLayer[]): Float32Array =>
  mixLayers(
    layers.map((l) => ({
      samples: buffers[l.voice],
      rate: l.rate,
      gain: l.gain * HIT_LEVEL * MASTER,
      delayS: l.delayS,
    })),
    SR,
    0.6,
  );

describe('the sound of a splash', () => {
  it('climbs the chord with the chain: each link a tone higher, held at the top', () => {
    const midis = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((chain) =>
      midiOf(popOf(planHit(ask({ chain })))?.rate ?? 0),
    );
    for (let i = 1; i < midis.length; i++)
      expect(midis[i]).toBeGreaterThanOrEqual((midis[i - 1] ?? 0) - 1e-9);
    expect(midis[3]).toBeGreaterThan((midis[0] ?? 0) + 6);
    for (const m of midis) expect(G).toContain(Math.round(m));
  });

  it("sounds the tune's note when the band gives one: one hit, one note, the chain no longer moving it", () => {
    for (const note of [71, 74, 79, 83, 76]) {
      for (const chain of [1, 4, 9]) {
        const pop = popOf(planHit(ask({ note, chain })));
        const midi = Math.round(midiOf(pop?.rate ?? 0));
        expect((((midi - note) % 12) + 12) % 12).toBe(0);
        expect(midi).toBeGreaterThanOrEqual(HIT_MATERIALS.soft.popFloor - 12);
      }
    }
    const ting = planHit(ask({ note: 74, bullseye: true })).find((l) => l.voice === 'ting');
    expect(Math.round(midiOf(ting?.rate ?? 0, 96)) % 12).toBe(74 % 12);
    // Its strength is the plan's own: the note changes the pitch, never the level.
    const sum = (ls: readonly HitLayer[]) => ls.reduce((a, l) => a + l.gain, 0);
    expect(sum(planHit(ask({ note: 74 })))).toBeCloseTo(sum(planHit(ask())), 6);
  });
  it("puts a note's pitch class in a register: at or above the floor, an octave down past the top", () => {
    expect(inRegister(74, 64, 88)).toBe(74);
    expect(inRegister(50, 64, 88)).toBe(74);
    expect(inRegister(88 + 3, 80, 88)).toBe(79);
  });
  it('sounds a big thing lower with a thump, a small one higher', () => {
    const big = planHit(ask({ size: 260 }));
    const mid = planHit(ask({ size: 140 }));
    const small = planHit(ask({ size: 80 }));
    expect(big.some((l) => l.voice === 'thump')).toBe(true);
    expect(mid.some((l) => l.voice === 'thump')).toBe(false);
    expect(popOf(big)?.rate ?? 0).toBeLessThan(popOf(mid)?.rate ?? 0);
    expect(popOf(small)?.rate ?? 0).toBeGreaterThan(popOf(mid)?.rate ?? 0);
  });

  it('rings a ting on a treasure and on a bullseye', () => {
    expect(planHit(ask({ material: 'treasure' })).some((l) => l.voice === 'ting')).toBe(true);
    expect(planHit(ask({ bullseye: true })).some((l) => l.voice === 'ting')).toBe(true);
    expect(planHit(ask()).some((l) => l.voice === 'ting')).toBe(false);
  });

  it('is softer for a splash that does not finish, and stronger with a stronger launcher', () => {
    const sum = (ls: readonly HitLayer[]): number => ls.reduce((s, l) => s + l.gain, 0);
    expect(sum(planHit(ask({ final: false })))).toBeLessThan(sum(planHit(ask())));
    const strong = planHit(ask({ power: 1 }));
    expect(sum(strong)).toBeGreaterThan(sum(planHit(ask())));
    expect(strong.some((l) => l.voice === 'thump')).toBe(true);
  });

  it('keeps every rate in range, for every material', () => {
    for (const material of MATERIALS)
      for (const chain of [1, 4, 12])
        for (const size of [60, 150, 520])
          for (const power of [0, 1]) {
            const layers = planHit(ask({ material, chain, size, power, bullseye: true }));
            expect(layers.length).toBeGreaterThan(0);
            for (const l of layers) {
              expect(l.rate).toBeGreaterThanOrEqual(HIT_RATE_MIN);
              expect(l.rate).toBeLessThanOrEqual(HIT_RATE_MAX);
            }
          }
  });

  it('tunes to C major when no band is playing', () => {
    const ladder = toneLadder([], 64, 8, 88);
    expect(ladder[0]).toBe(64);
    for (const m of ladder) expect([0, 4, 7]).toContain(m % 12);
    expect(chainTone(ladder, 99)).toBe(ladder[ladder.length - 1]);
    expect(toneLadder(G, 90, 4, 88)).toEqual([86]);
  });

  it('scales a pile of layers down together until, mixed, they peak at the cap', () => {
    const pile: HitLayer[] = ['splat', 'tock', 'pop', 'clang'].map((voice) => ({
      voice: voice as HitVoiceId,
      gain: 1,
      rate: 1,
      delayS: 0,
    }));
    const capped = capPeak(pile, HIT_PEAK_CAP);
    const k = (capped[0]?.gain ?? 0) / 1;
    expect(k).toBeLessThan(1);
    for (const l of capped) expect(l.gain).toBeCloseTo(k);
    const mixed = mixLayers(
      capped.map((l) => ({ samples: buffers[l.voice], rate: 1, gain: l.gain, delayS: 0 })),
      SR,
      0.4,
    );
    expect(peakOf(mixed)).toBeLessThanOrEqual(HIT_PEAK_CAP * 1.02);
    const quiet: HitLayer[] = [{ voice: 'pop', gain: 0.5, rate: 1, delayS: 0 }];
    expect(capPeak(quiet, HIT_PEAK_CAP)[0]?.gain).toBe(0.5);
  });
});

describe('the level of a splash (the offline check)', () => {
  it('lands within 6 dB of the band at its loudest and never above 0.5 at the master', () => {
    for (const material of MATERIALS)
      for (const chain of [1, 5, 8])
        for (const size of [80, 140, 260])
          for (const power of [0, 1])
            for (const bullseye of [false, true]) {
              const peak = peakOf(
                atMaster(planHit(ask({ material, chain, size, power, bullseye }))),
              );
              expect(peak).toBeLessThanOrEqual(0.5);
              // A boss who cannot be hurt is a dull clang on purpose.
              if (material !== 'boss-muted') expect(peak).toBeGreaterThan(BAND_LOUDEST / 2);
            }
  });

  it('puts most of a creature hit above 1.5 kHz in its first 20 ms (a phone speaker loses the rest)', () => {
    for (const material of ['soft', 'hard', 'treasure', 'air', 'sneak', 'plain'] as const) {
      const d = atMaster(planHit(ask({ material })));
      const n = Math.round(0.02 * SR);
      expect(rmsOf(highPassed(d, SR, 1500), 0, n) / rmsOf(d, 0, n)).toBeGreaterThan(0.5);
    }
  });
});

describe('the hits voice cap', () => {
  it('drops a hit too soon after the last and stops at the most voices', () => {
    const gate = new HitGate(3);
    expect(gate.admit(0, 0.3)).toBe(1);
    expect(gate.admit(0.01, 0.3)).toBeNull();
    const second = gate.admit(0.05, 0.3) ?? 0;
    const third = gate.admit(0.1, 0.3) ?? 0;
    expect(second).toBeLessThan(1);
    expect(third).toBeLessThan(second);
    expect(gate.admit(0.15, 0.3)).toBeNull();
    expect(gate.sounding(0.15)).toBe(3);
    expect(gate.admit(0.5, 0.3)).toBe(1);
  });

  it('lets a burst of a formation through as a patter', () => {
    const gate = new HitGate(HIT_GATE.maxVoices);
    let heard = 0;
    for (let i = 0; i < 12; i++) if (gate.admit(i * 0.012, 0.25) !== null) heard++;
    expect(heard).toBeGreaterThan(1);
    expect(heard).toBeLessThan(12);
  });

  it('knows how long a hit lasts', () => {
    const len = hitLength([{ voice: 'pop', rate: 2, gain: 1, delayS: 0.01 }]);
    expect(len).toBeCloseTo(HIT_RECIPES.pop.lengthS / 2 + 0.01);
  });
});
