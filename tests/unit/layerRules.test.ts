import { describe, expect, it } from 'vitest';

import type { Metre } from '../../src/audio/orchestra/metre';
import type { CueAt, Live } from '../../src/audio/orchestra/OrchestraCore';
import { BarClock } from '../../src/scenes/carnival/music/BarClock';
import { LAYERS } from '../../src/scenes/carnival/music/build.data';
import {
  LIVE_START,
  accompaniment,
  barLine,
  bossLayers,
  floorCap,
  keepAtLeast,
  layerEnds,
  layerMask,
  layersFor,
} from '../../src/scenes/carnival/music/layerRules';
import { LiveBand } from '../../src/scenes/carnival/music/LiveBand';
import { seatPlan } from '../../src/scenes/carnival/music/musicRules';
import type { OrchestraPort } from '../../src/scenes/carnival/music/orchestraPort';

describe('the band in layers', () => {
  it('groups the accompaniment two, two, two, then three and four, folding a lone straggler in', () => {
    expect(layerEnds(9)).toEqual([2, 4, 6, 9]);
    expect(layerEnds(13)).toEqual([2, 4, 6, 9, 13]);
    expect(layerEnds(7)).toEqual([2, 4, 7]);
    expect(layerEnds(16)).toEqual([2, 4, 6, 9, 12, 16]);
    expect(layerEnds(1)).toEqual([1]);
  });
  it('the lead (the instrument the player is playing) is not in the accompaniment', () => {
    expect(accompaniment(10, 2)).toEqual([0, 1, 3, 4, 5, 6, 7, 8, 9]);
    expect(accompaniment(4, -1)).toEqual([0, 1, 2, 3]);
  });
});

describe('the band plays while the player plays', () => {
  it('every bar with a splash brings one more layer in on the next bar line, two after a rush', () => {
    let s = LIVE_START;
    const counts: number[] = [];
    for (let bar = 0; bar < 6; bar++) {
      s = barLine(s, 1, 4);
      counts.push(s.live);
    }
    expect(counts).toEqual([1, 2, 3, 4, 4, 4]);
    expect(barLine(LIVE_START, LAYERS.rushHits, 4).live).toBe(2);
  });
  it('when the splashing stops, the extra layers leave within two bars, down to the layers kept', () => {
    let s = keepAtLeast(LIVE_START, 1, 4);
    for (let bar = 0; bar < 4; bar++) s = barLine(s, 2, 4);
    expect(s.live).toBe(4);
    s = barLine(s, 0, 4);
    expect(s.live).toBe(2);
    s = barLine(s, 0, 4);
    expect(s.live).toBe(1);
    s = barLine(s, 0, 4);
    expect(s.live).toBe(1);
    expect(barLine(s, 1, 4).live).toBe(2);
  });
  it('each wave cleared keeps one more layer for the world, never the top two', () => {
    let s = LIVE_START;
    for (let w = 1; w <= 5; w++) s = keepAtLeast(s, s.floor + 1, 5);
    expect(s.floor).toBe(floorCap(5));
    expect(floorCap(5)).toBe(5 - LAYERS.liveOnly);
    expect(floorCap(2)).toBe(1);
    for (let bar = 0; bar < 4; bar++) s = barLine(s, 0, 5);
    expect(s.live).toBe(s.floor);
  });
  it('the calm plays the first layer, the boss two layers, then more, then all, the burst everyone', () => {
    const s = { floor: 1, live: 3, idleBars: 0 };
    expect(layersFor('play', s, 5, 1)).toBe(3);
    expect(layersFor('calm', s, 5, 1)).toBe(1);
    expect(bossLayers(0.9, 5)).toBe(2);
    expect(bossLayers(0.5, 5)).toBe(3);
    expect(bossLayers(0.2, 5)).toBe(5);
    expect(bossLayers(0.5, 3)).toBe(3);
    const order = accompaniment(10, 2);
    const ends = layerEnds(order.length);
    expect(layerMask(12, order, ends, 1, new Set(), false)).toEqual([
      true,
      true,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
    ]);
    expect(layerMask(12, order, ends, 0, new Set([7]), false).filter(Boolean)).toHaveLength(1);
    expect(layerMask(12, order, ends, 4, new Set(), true).every(Boolean)).toBe(true);
    expect(layerMask(12, order, ends, 4, new Set(), false)[2]).toBe(false);
  });
});

describe('the live band', () => {
  const plan = seatPlan(12, false);
  it('opens bare, grows a layer for each bar with a splash, and is back to what it kept two or three bars after the last splash', () => {
    const band = new LiveBand(plan, 2);
    band.reach(0);
    expect(band.mask('play', 1).filter(Boolean)).toHaveLength(0);
    for (let bar = 1; bar <= 4; bar++) {
      band.hit();
      band.reach(bar);
    }
    expect(band.live).toBe(4);
    expect(band.mask('play', 1).filter(Boolean)).toHaveLength(9);
    band.cleared();
    expect(band.floor).toBe(1);
    // The last splash was in bar 4: back to the kept layer by bar 6 (two bar lines with no splash).
    band.reach(5);
    band.reach(6);
    expect(band.live).toBe(1);
    expect(band.mask('play', 1).filter(Boolean)).toHaveLength(2);
  });
  it('holds its layers between waves, where there is nothing to splash', () => {
    const band = new LiveBand(plan, 2);
    band.reach(0);
    for (let bar = 1; bar <= 3; bar++) {
      band.hit();
      band.reach(bar);
    }
    expect(band.live).toBe(3);
    band.reach(4, false);
    band.reach(5, false);
    expect(band.live).toBe(3);
    band.reach(6);
    expect(band.live).toBe(1);
  });
  it('a stalled clock counts the bars it skipped as quiet, and a new clock is taken over without a jump', () => {
    const band = new LiveBand(plan, 2);
    band.reach(10);
    band.hit();
    band.reach(11);
    expect(band.live).toBe(1);
    band.rebase(0);
    band.hit();
    expect(band.reach(1)?.after).toBe(2);
    expect(band.reach(50)?.after).toBe(0);
  });
  it('an instrument that was hit plays for keeps; a band that restarts takes over what it kept', () => {
    const band = new LiveBand(plan, 2);
    expect(band.instrument(11)).toBe(true);
    expect(band.instrument(11)).toBe(false);
    band.cleared();
    const again = new LiveBand(plan, 2);
    again.restore(band.save());
    expect(again.floor).toBe(1);
    expect(again.mask('play', 1)[11]).toBe(true);
    expect(again.joinOrder().at(-1)).toBe(11);
  });
});

describe('the bar clock', () => {
  const metre = { stepsPerBar: 16, stepSeconds: 0.156 } as Metre;
  const at = (step: number): CueAt => ({ step, time: 0, prevTime: 0, origin: 0, earliest: 0 });
  const live = { conductor: { stepSeconds: 0.156, metre } } as unknown as Live;
  it("reads the band's own steps when it plays, a bar reached a moment before its downbeat", () => {
    let step: number | null = null;
    const port = {
      cue: (play: (l: Live, a: CueAt) => void) => {
        if (step === null) return false;
        play(live, at(step));
        return true;
      },
    } as unknown as OrchestraPort;
    const clock = new BarClock(port);
    clock.start(metre, 0);
    expect(clock.now(1000)).toEqual({ bar: 0, switched: false });
    step = 13;
    expect(clock.now(1100)).toEqual({ bar: 0, switched: true });
    step = 14;
    expect(clock.now(1150)).toEqual({ bar: 1, switched: false });
    expect(Math.ceil(LAYERS.barLeadS / 0.156)).toBe(2);
  });
});
