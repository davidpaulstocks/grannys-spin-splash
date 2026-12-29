import { describe, expect, it } from 'vitest';

import {
  AMBIENCE,
  CREATURE_LEVEL,
  CREATURE_VOICES,
  DEPTH_MIX,
  GARDEN_SOUND_ON,
  VOICE_CAP,
  WHOOSH,
} from '../../src/audio/garden/garden.data';
import {
  creatureVoiceOf,
  cricketShare,
  depthMix,
  LandingQueue,
  soundSwitchedOff,
  VoiceBudget,
  whooshFor,
} from '../../src/audio/garden/gardenRules';

describe('depthMix', () => {
  it('leaves a near hit alone and makes a far one softer, duller and wetter', () => {
    const near = depthMix(0);
    expect(near.far).toBe(false);
    expect(near.gain).toBe(1);
    expect(near.wet).toBe(0);
    const mid = depthMix(0.5);
    const far = depthMix(0.9);
    expect(mid.gain).toBeLessThan(near.gain);
    expect(far.gain).toBeLessThan(mid.gain);
    expect(far.lowpassHz).toBeLessThan(mid.lowpassHz);
    expect(far.wet).toBeGreaterThan(mid.wet);
    expect(far.thump).toBe(false);
  });
  it('gives the back line a thump and the big splash gain', () => {
    const back = depthMix(1);
    expect(back.thump).toBe(true);
    expect(back.gain).toBeCloseTo(DEPTH_MIX.farGain * DEPTH_MIX.backGain, 5);
    expect(back.lowpassHz).toBeCloseTo(DEPTH_MIX.farHz, 0);
    expect(depthMix(DEPTH_MIX.backFrom - 0.01).thump).toBe(false);
  });
  it('is monotone and clamped', () => {
    let last = 2;
    for (let u = 0; u < 0.96; u += 0.05) {
      const g = depthMix(u).gain;
      expect(g).toBeLessThanOrEqual(last);
      last = g;
    }
    expect(depthMix(-3)).toEqual(depthMix(0));
    expect(depthMix(9)).toEqual(depthMix(1));
  });
});

describe('whooshFor', () => {
  it('rises in pitch from lob to zinger and with the pull', () => {
    expect(whooshFor('zinger', 0.3, 1).f0).toBeGreaterThan(whooshFor('lob', 0.3, 1).f0);
    expect(whooshFor('throw', 0.3, 1).gain).toBeGreaterThan(whooshFor('throw', 0.3, 0).gain);
    expect(whooshFor('throw', 0.3, null).gain).toBeGreaterThan(WHOOSH.throw.gain);
  });
  it('follows the flight and is kept within bounds', () => {
    expect(whooshFor('lob', 0.45, 0.5).lenS).toBeCloseTo(0.45, 5);
    expect(whooshFor('lob', 0.01, 0.5).lenS).toBe(WHOOSH.minS);
    expect(whooshFor('lob', 5, 0.5).lenS).toBe(WHOOSH.maxS);
  });
});

describe('creature voices and the bed', () => {
  it('names a voice for the duck, balloon, bunny and gnome only', () => {
    expect(creatureVoiceOf('rubber_duck')).toBe('squeak');
    expect(creatureVoiceOf('balloons')).toBe('balloon');
    expect(creatureVoiceOf('dust_bunny')).toBe('poof');
    expect(creatureVoiceOf('gnome')).toBe('clonk');
    expect(creatureVoiceOf('bloomers')).toBeNull();
    for (const v of Object.values(CREATURE_VOICES)) expect(CREATURE_LEVEL[v]).toBeGreaterThan(0);
  });
  it('brings the crickets in with the splashes', () => {
    expect(cricketShare(0)).toBe(0);
    expect(cricketShare(AMBIENCE.cricketsFullAtHits / 2)).toBeCloseTo(0.5, 5);
    expect(cricketShare(10000)).toBe(1);
  });
  it('keeps the bed far under the music', () => {
    // Layers never all peak together; the offline render (docs/GARDEN_SOUND_2026-12-29.md) measures the real peak.
    const loudest = AMBIENCE.masterGain * Math.max(AMBIENCE.wind, AMBIENCE.birds);
    expect(20 * Math.log10(loudest)).toBeLessThan(-30);
    expect(AMBIENCE.masterGain).toBeLessThanOrEqual(0.05);
  });
  it('is on by default', () => {
    expect(GARDEN_SOUND_ON).toBe(true);
    expect(soundSwitchedOff('?sound=0')).toBe(true);
    expect(soundSwitchedOff('?a=1&sound=0&b=2')).toBe(true);
    expect(soundSwitchedOff('?sound=1')).toBe(false);
    expect(soundSwitchedOff('')).toBe(false);
  });
});

describe('VoiceBudget', () => {
  it('never lets more than the cap sound at once', () => {
    const b = new VoiceBudget(VOICE_CAP);
    let admitted = 0;
    for (let i = 0; i < VOICE_CAP * 3; i++) if (b.admit(0, 1, 1)) admitted++;
    expect(admitted).toBe(VOICE_CAP);
    expect(b.sounding(0.5)).toBe(VOICE_CAP);
    expect(b.sounding(2)).toBe(0);
  });
  it('lets a higher priority displace the quietest when full', () => {
    const b = new VoiceBudget(2);
    expect(b.admit(0, 1, 1)).toBe(true);
    expect(b.admit(0, 1, 2)).toBe(true);
    expect(b.admit(0, 1, 1)).toBe(false);
    expect(b.admit(0, 1, 3)).toBe(true);
    expect(b.sounding(0)).toBe(2);
  });
});

describe('LandingQueue', () => {
  it('hands a landing the depth it was thrown to, once', () => {
    const q = new LandingQueue();
    q.push(0.9, 1.3);
    expect(q.take(1.35)).toBeCloseTo(0.9, 5);
    expect(q.take(1.35)).toBeNull();
  });
  it('ignores a landing that is far from any throw and drops old ones', () => {
    const q = new LandingQueue();
    q.push(0.7, 1);
    expect(q.take(3)).toBeNull();
    q.push(0.2, 5);
    expect(q.take(5.1)).toBeCloseTo(0.2, 5);
  });
  it('picks the nearest in time', () => {
    const q = new LandingQueue();
    q.push(0.1, 1);
    q.push(0.8, 1.4);
    expect(q.take(1.35)).toBeCloseTo(0.8, 5);
  });
});
