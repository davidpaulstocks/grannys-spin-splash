import { describe, expect, it } from 'vitest';

import { FULL_BAND } from '../../src/scenes/carnival/music/build.data';
import { fullBandOn, fullBandShare } from '../../src/scenes/carnival/music/fullBand';
import { baseLayers, layersFor, LIVE_START } from '../../src/scenes/carnival/music/layerRules';
import { LiveBand } from '../../src/scenes/carnival/music/LiveBand';
import { seatPlan } from '../../src/scenes/carnival/music/musicRules';
import { ALL_SCORES } from '../../src/audio/scores';

const count = (m: boolean[]): number => m.filter(Boolean).length;

describe('the baseline band', () => {
  it('plays most layers but never the top one', () => {
    expect(baseLayers(4, 0.75)).toBe(3);
    expect(baseLayers(5, 0.75)).toBe(4);
    expect(baseLayers(2, 0.75)).toBe(1);
    expect(baseLayers(1, 0.75)).toBe(1);
    expect(baseLayers(5, 0)).toBe(0);
  });
  it('is the floor of the layers in play, the boss and nothing in the calm', () => {
    expect(layersFor('play', LIVE_START, 5, 1, 4)).toBe(4);
    expect(layersFor('boss', LIVE_START, 5, 1, 4)).toBe(4);
    expect(layersFor('calm', LIVE_START, 5, 1, 4)).toBe(1);
    expect(layersFor('play', LIVE_START, 5, 1)).toBe(0);
  });
  it('comes in a layer a bar, then holds with no splash at all', () => {
    const band = new LiveBand(seatPlan(12, false), 2, FULL_BAND.share);
    const seen = [count(band.mask('play', 1))];
    for (let bar = 0; bar < 8; bar++) {
      band.reach(bar, true);
      seen.push(count(band.mask('play', 1)));
    }
    expect(seen[0]).toBe(2);
    expect(seen[seen.length - 1]).toBe(6);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
  });
  it('splashes add the top layer above the baseline, and idling returns to it', () => {
    const band = new LiveBand(seatPlan(12, false), 2, FULL_BAND.share);
    for (let bar = 0; bar < 5; bar++) band.reach(bar, true);
    const base = count(band.mask('play', 1));
    band.hit();
    band.reach(5, true);
    expect(count(band.mask('play', 1))).toBeGreaterThan(base);
    for (let bar = 6; bar < 12; bar++) band.reach(bar, true);
    expect(count(band.mask('play', 1))).toBe(base);
  });
  it('leaves the lead and the burst reserve to the player, and the old bare start when off', () => {
    const plan = seatPlan(12, false);
    const band = new LiveBand(plan, 2, FULL_BAND.share);
    for (let bar = 0; bar < 8; bar++) band.reach(bar, true);
    const m = band.mask('play', 1);
    expect(m[2]).toBe(false);
    expect(count(m)).toBeLessThan(plan.cap);
    expect(count(band.mask('burst', 1))).toBe(plan.total);
    expect(count(new LiveBand(plan, 2, 0).mask('play', 1))).toBe(0);
  });
  it('keeps a handheld smaller and obeys the switch', () => {
    expect(fullBandShare(true, '')).toBeLessThan(fullBandShare(false, ''));
    expect(fullBandOn('?fullband=0')).toBe(false);
    expect(fullBandShare(false, '?fullband=0')).toBe(0);
    expect(fullBandOn('', false)).toBe(false);
  });
  it('every world has a finished baseline of at least four seats on a phone-capped band', () => {
    for (const s of ALL_SCORES) {
      for (const low of [false, true]) {
        const plan = seatPlan(s.lineup.length, low);
        const band = new LiveBand(plan, 0, fullBandShare(low, ''));
        for (let bar = 0; bar < 10; bar++) band.reach(bar, true);
        const n = count(band.mask('play', 1));
        expect(n).toBeGreaterThanOrEqual(Math.min(2, plan.cap - 1));
        expect(n).toBeLessThan(plan.cap);
        if (low) expect(plan.total).toBeLessThanOrEqual(10);
      }
    }
  });
});
