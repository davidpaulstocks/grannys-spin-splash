import { describe, expect, it } from 'vitest';

import { DUCKS, nextDuck } from '../../src/audio/duck/duckRules';
import { DEPTH_CLEAR } from '../../src/audio/garden/garden.data';
import { depthMix } from '../../src/audio/garden/gardenRules';
import { HitGate } from '../../src/audio/hits/HitGate';
import { hitSoundOn } from '../../src/audio/hits/hitSound.flag';
import { highPassed, mixLayers, peakOf, rmsOf, voiceSamples } from '../../src/audio/hits/hitSynth';
import { HIT_GATE, HIT_LEVEL } from '../../src/audio/hits/hitVoices.data';
import type { HitLayer } from '../../src/audio/hits/HitVoicePlayer';
import { isIos, needsSilentElement, silentWav } from '../../src/audio/ringer/ringerRules';
import type { HitAsk } from '../../src/scenes/carnival/hitsound/hitPlan';
import {
  HIT_MATERIALS,
  HIT_RATE_MAX,
  HIT_RATE_MIN,
  type HitMaterial,
} from '../../src/scenes/carnival/hitsound/hitPlan.data';
import { ducksBand } from '../../src/scenes/carnival/hitsound/hitSound';
import { planSmack } from '../../src/scenes/carnival/hitsound/smackPlan';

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
const MASTER = 0.65;
const MATERIALS = Object.keys(HIT_MATERIALS) as HitMaterial[];
const CREATURES: readonly HitMaterial[] = ['soft', 'hard', 'treasure', 'air', 'sneak', 'heavy'];
const atSpeaker = (layers: readonly HitLayer[], rate = 48000): Float32Array =>
  mixLayers(
    layers.map((l) => ({
      samples: voiceSamples(l.voice, rate),
      rate: l.rate,
      gain: l.gain * HIT_LEVEL * MASTER,
      delayS: l.delayS,
    })),
    rate,
    0.7,
  );
const burstRate = (chain: number): number =>
  planSmack(ask({ chain })).find((l) => l.voice === 'burst')?.rate ?? 0;

describe('the re-voiced hits', () => {
  it('gives a kill its own voice, louder and longer than a hit that does not finish', () => {
    for (const material of CREATURES) {
      const soak = planSmack(ask({ material, final: false }));
      const kill = planSmack(ask({ material }));
      expect(soak.some((l) => l.voice === 'burst')).toBe(false);
      expect(kill.some((l) => l.voice === 'burst')).toBe(true);
      const a = atSpeaker(soak);
      const b = atSpeaker(kill);
      expect(peakOf(b)).toBeGreaterThan(peakOf(a) * 1.25);
      expect(rmsOf(b)).toBeGreaterThan(rmsOf(a) * 1.2);
    }
  });

  it('peaks where it is set to at both common sample rates, never above 0.64 at the speaker', () => {
    for (const rate of [44100, 48000])
      for (const material of MATERIALS)
        for (const chain of [1, 9])
          for (const power of [0, 1]) {
            const layers = planSmack(ask({ material, chain, power, bullseye: true }), 0, rate);
            expect(peakOf(atSpeaker(layers, rate))).toBeLessThanOrEqual(0.64);
            for (const l of layers) {
              expect(l.rate).toBeGreaterThanOrEqual(HIT_RATE_MIN);
              expect(l.rate).toBeLessThanOrEqual(HIT_RATE_MAX);
            }
          }
    expect(peakOf(atSpeaker(planSmack(ask())))).toBeCloseTo(0.58, 2);
  });

  it("climbs a semitone a link in the kill's burst, and stops", () => {
    expect(burstRate(2) / burstRate(1)).toBeCloseTo(2 ** (1 / 12), 5);
    expect(burstRate(6)).toBeGreaterThan(burstRate(5));
    expect(burstRate(20)).toBe(burstRate(9));
  });

  it('has a wet tail far longer than the old 30 ms', () => {
    const hiss = highPassed(atSpeaker(planSmack(ask())), 48000, 2000);
    const at = (ms: number): number => Math.round(ms * 48);
    expect(rmsOf(hiss, at(80), at(100))).toBeGreaterThan(rmsOf(hiss, 0, at(20)) * 0.15);
  });

  it("keeps the pop on the tune's note and only the water's pitch moves at random", () => {
    const a = planSmack(ask({ note: 74 }), -1);
    const b = planSmack(ask({ note: 74 }), 1);
    a.forEach((l, i) => {
      const other = b[i]?.rate ?? 0;
      if (l.voice === 'wet') expect(other).toBeGreaterThan(l.rate);
      else expect(other).toBe(l.rate);
    });
    const pop = a.find((l) => l.voice === 'pop')?.rate ?? 0;
    expect(Math.round(72 + 12 * Math.log2(pop)) % 12).toBe(74 % 12);
  });

  it('never gives a shield or a guarded boss the kill voice', () => {
    for (const material of ['shield', 'boss-muted'] as const)
      expect(planSmack(ask({ material })).some((l) => l.voice === 'burst')).toBe(false);
  });

  it('lets a wet tail ring without keeping the next hit out', () => {
    const gate = new HitGate(3, HIT_GATE.busyS);
    let heard = 0;
    for (let i = 0; i < 8; i++) if (gate.admit(i * 0.1, 0.5) !== null) heard++;
    expect(heard).toBe(8);
  });

  it('keeps the click and the level of a far hit', () => {
    expect(depthMix(0.8, true).gain).toBeGreaterThan(depthMix(0.8).gain);
    expect(depthMix(1, true).lowpassHz).toBeCloseTo(DEPTH_CLEAR.farHz, 0);
  });

  it('switches off by the link only where test links work', () => {
    expect(hitSoundOn('', true)).toBe(true);
    expect(hitSoundOn('?hitsound=0', true)).toBe(false);
    expect(hitSoundOn('?hitsound=old', true)).toBe(false);
    expect(hitSoundOn('?hitsound=0', false)).toBe(true);
    expect(hitSoundOn('', true, false)).toBe(false);
  });
});

describe('the band under a hit', () => {
  it('steps back for a kill and a weak point only', () => {
    expect(ducksBand({ material: 'soft', final: true })).toBe(true);
    expect(ducksBand({ material: 'soft', final: false })).toBe(false);
    expect(ducksBand({ material: 'boss-weak', final: false })).toBe(true);
    for (const material of ['shield', 'boss-body', 'boss-muted'] as const)
      expect(ducksBand({ material, final: true })).toBe(false);
  });

  it('is 3 dB, and ducks never add up', () => {
    expect(20 * Math.log10(DUCKS.kill.to)).toBeCloseTo(-3, 5);
    const one = nextDuck(null, DUCKS.kill, 1);
    const two = nextDuck(one, DUCKS.kill, 1.1);
    expect(two).toEqual({ to: DUCKS.kill.to, until: 1.1 + DUCKS.kill.holdS });
    const deep = nextDuck(two, DUCKS.last, 1.12);
    expect(nextDuck(deep, DUCKS.kill, 1.15).to).toBe(DUCKS.last.to);
    expect(nextDuck(deep, DUCKS.kill, 3).to).toBe(DUCKS.kill.to);
  });
});

describe('the iPhone ringer switch', () => {
  const phone = { userAgent: 'Mozilla/5.0 (iPhone; CPU)', platform: 'iPhone', touchPoints: 5 };
  it('is only ever asked about on iOS', () => {
    expect(isIos(phone)).toBe(true);
    expect(isIos({ userAgent: 'Macintosh', platform: 'MacIntel', touchPoints: 5 })).toBe(true);
    expect(isIos({ userAgent: 'Macintosh', platform: 'MacIntel', touchPoints: 0 })).toBe(false);
    expect(isIos({ userAgent: 'Android', platform: 'Linux', touchPoints: 5 })).toBe(false);
  });

  it('needs the silent element in a frame, or where the session did not take', () => {
    expect(needsSilentElement({ ...phone, framed: false, sessionType: 'playback' })).toBe(false);
    expect(needsSilentElement({ ...phone, framed: true, sessionType: 'playback' })).toBe(true);
    expect(needsSilentElement({ ...phone, framed: false, sessionType: null })).toBe(true);
  });

  it('is a WAV of nothing but zeros', () => {
    const wav = silentWav(4000, 8000);
    expect(String.fromCharCode(...wav.slice(0, 4))).toBe('RIFF');
    expect(wav.slice(44).every((b) => b === 0)).toBe(true);
    expect(wav.length).toBe(44 + 8000);
  });
});
