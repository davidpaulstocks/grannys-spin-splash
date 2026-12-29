import { describe, expect, it } from 'vitest';

import {
  bandFade,
  birdGapS,
  birdPhrase,
  chainPipHz,
  chargeFor,
  creakFor,
  duckCurve,
  layerOn,
  snapFor,
  vocalFor,
} from '../../src/audio/garden/ambience/ambienceRules';
import { BED_UNDER_BAND } from '../../src/audio/garden/ambience/ambience.data';
import { seededRandom } from '../../src/audio/hits/hitSynth';

describe('garden ambience rules', () => {
  it('switches layers off by address', () => {
    expect(layerOn('birds', '')).toBe(true);
    expect(layerOn('birds', '?gardenaudio=0')).toBe(false);
    expect(layerOn('birds', '?gardenoff=pull,birds')).toBe(false);
    expect(layerOn('pull', '?gardenoff=birds')).toBe(true);
  });
  it('never repeats a bird kind twice running and varies phrases', () => {
    const r = seededRandom(1);
    let last = null as ReturnType<typeof birdPhrase>['kind'] | null;
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const p = birdPhrase(r, last);
      expect(p.kind).not.toBe(last);
      expect(p.notes.length).toBeGreaterThan(0);
      seen.add(p.notes.map((n) => Math.round(n.hz0)).join());
      last = p.kind;
    }
    expect(seen.size).toBeGreaterThan(30);
  });
  it('thins birds when busy', () => {
    expect(birdGapS(() => 0.5, 10)).toBeGreaterThan(birdGapS(() => 0.5, 0) * 2);
  });
  it('creak rises with the pull and is silent under the floor', () => {
    expect(creakFor(0.01).gain).toBe(0);
    expect(creakFor(1).toneHz).toBeGreaterThan(creakFor(0.3).toneHz);
    expect(creakFor(1).gain).toBeGreaterThan(creakFor(0.3).gain);
    expect(creakFor(1).slipHz).toBeGreaterThan(creakFor(0.3).slipHz);
  });
  it('snap needs a real pull and is stronger with more', () => {
    expect(snapFor(0.05)).toBeNull();
    expect(snapFor(1)?.gain ?? 0).toBeGreaterThan(snapFor(0.2)?.gain ?? 1);
  });
  it('charge hum rises with the share', () => {
    expect(chargeFor(0).gain).toBe(0);
    expect(chargeFor(1).hz).toBeGreaterThan(chargeFor(0.5).hz);
  });
  it('chain pips climb the scale, none for the first link', () => {
    expect(chainPipHz(1)).toBeNull();
    let prev = 0;
    for (let c = 2; c <= 9; c++) {
      const hz = chainPipHz(c) ?? 0;
      expect(hz).toBeGreaterThan(prev);
      prev = hz;
    }
  });
  it('a creature always has the same voice', () => {
    expect(vocalFor('gnome')).toEqual(vocalFor('gnome'));
    const kinds = new Set(
      ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'rubber_duck'].map((i) => vocalFor(i).kind),
    );
    expect(kinds.size).toBeGreaterThan(1);
  });
  it('the bed thins as the band fills, never to nothing', () => {
    expect(bandFade(0)).toBe(1);
    expect(bandFade(1)).toBeCloseTo(BED_UNDER_BAND);
    expect(bandFade(5)).toBeCloseTo(BED_UNDER_BAND);
    expect(bandFade(0.5)).toBeLessThan(1);
  });
  it('duck curve dips fast and returns slowly', () => {
    expect(duckCurve(-1, 0.35, 0.05, 1, 1)).toBe(1);
    expect(duckCurve(0.5, 0.35, 0.05, 1, 1)).toBe(0.35);
    expect(duckCurve(1.55, 0.35, 0.05, 1, 1)).toBeGreaterThan(0.35);
    expect(duckCurve(5, 0.35, 0.05, 1, 1)).toBe(1);
  });
});
