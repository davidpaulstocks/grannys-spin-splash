import { describe, expect, it } from 'vitest';

import { MapBand, type BandPlayer, type MusicPlace } from '../../src/scenes/map/MapBand';
import {
  BAND_FADE_MS,
  PLACE_GIVES_BACK_BELOW,
  PLACE_TAKES_OVER_AT,
  placeIsHeard,
  TRAVEL_HUSHED,
  travellingChanged,
  travellingLevel,
} from '../../src/scenes/map/mapMusic';
import { PEEK_SIZE, peekSpot } from '../../src/scenes/map/mapMarks';
import { buildMapModel } from '../../src/scenes/map/mapModel';

/** A band player that only writes down what it is asked. */
function fakePlayer(): BandPlayer & { log: string[]; levels: number[] } {
  const log: string[] = [];
  const levels: number[] = [];
  return {
    log,
    levels,
    start: (id, pans) => log.push(`start ${id} ${pans.length}`),
    stop: () => log.push('stop'),
    mix: () => undefined,
    setFullness: (v) => log.push(`fullness ${v}`),
    setResolved: (r) => log.push(`resolved ${r}`),
    setLevel: (level) => levels.push(level),
    restoreLevel: () => log.push('restore'),
  };
}

const place = (id: string, x: number, stars: number, open = true): MusicPlace => ({
  id,
  x,
  y: 0,
  stars,
  open,
  firstLocked: false,
  lineup: 12,
});

describe('the map band', () => {
  it('starts the nearest place band, one at a time, at once when nothing is playing', () => {
    const player = fakePlayer();
    const band = new MapBand(player);
    const places = [place('garden', 0, 3), place('kitchen', 500, 3)];
    band.update(16, { x: 50, y: 0 }, places, true);
    expect(band.playing).toBe('garden');
    expect(player.log.filter((l) => l.startsWith('start'))).toEqual(['start garden 12']);
  });

  it('fades the old band for 400 ms before the new one starts', () => {
    const player = fakePlayer();
    const band = new MapBand(player);
    const places = [place('garden', 0, 3), place('kitchen', 500, 3)];
    band.update(16, { x: 50, y: 0 }, places, true);
    band.update(16, { x: 450, y: 0 }, places, true);
    expect(band.playing).toBe('garden');
    expect(player.levels).toContain(0);
    band.update(BAND_FADE_MS, { x: 450, y: 0 }, places, true);
    expect(band.playing).toBe('kitchen');
  });

  it('gives an unrestored next place the muffled promise (unresolved, filter nearly shut)', () => {
    const player = fakePlayer();
    new MapBand(player).update(16, { x: 0, y: 0 }, [place('garden', 0, 0)], true);
    expect(player.log).toContain('resolved false');
    expect(player.log).toContain('fullness 0.15');
  });

  it('plays nothing during the after-show sequence, and stops and gives the volume back when told', () => {
    const player = fakePlayer();
    const band = new MapBand(player);
    const places = [place('garden', 0, 3)];
    band.update(16, { x: 0, y: 0 }, places, true);
    band.update(16, { x: 0, y: 0 }, places, false);
    band.update(BAND_FADE_MS, { x: 0, y: 0 }, places, false);
    expect(band.playing).toBeNull();
    band.stop();
    expect(player.log.at(-1)).toBe('restore');
  });

  it('hears nothing from a place beyond earshot', () => {
    const player = fakePlayer();
    const band = new MapBand(player);
    band.update(16, { x: 1000, y: 0 }, [place('garden', 0, 3)], true);
    expect(band.playing).toBeNull();
  });
});

describe('the peek window', () => {
  it('opens above a landmark and below one near the top of the map, kept inside it', () => {
    const wide = buildMapModel(true, { width: 1280, height: 720 });
    const low = peekSpot(wide, { x: 900, y: 470 });
    expect(low.y).toBeLessThan(470);
    const high = peekSpot(wide, { x: 900, y: 170 });
    expect(high.y).toBeGreaterThan(170);
    expect(peekSpot(wide, { x: 20, y: 470 }).x).toBe(PEEK_SIZE / 2);
    const tall = buildMapModel(false, { width: 720, height: 1558 });
    expect(peekSpot(tall, { x: 700, y: 3000 }).x).toBe(tall.thickness - PEEK_SIZE / 2);
  });
});

describe('the travelling theme on the map', () => {
  it('plays at full where no place band is the music, is gone while one is, and is hushed when the scene is busy', () => {
    expect(travellingLevel(false, true)).toBe(1);
    expect(travellingLevel(true, true)).toBe(0);
    expect(travellingLevel(false, false)).toBe(TRAVEL_HUSHED);
  });

  it('hands over to a place band at a level and keeps it down to a lower one', () => {
    expect(placeIsHeard(false, null)).toBe(false);
    expect(placeIsHeard(false, { level: PLACE_TAKES_OVER_AT - 0.01 })).toBe(false);
    expect(placeIsHeard(false, { level: PLACE_TAKES_OVER_AT })).toBe(true);
    expect(placeIsHeard(true, { level: PLACE_GIVES_BACK_BELOW + 0.01 })).toBe(true);
    expect(placeIsHeard(true, { level: PLACE_GIVES_BACK_BELOW - 0.01 })).toBe(false);
  });

  it('only re-sends a level that has moved', () => {
    expect(travellingChanged(null, 1)).toBe(true);
    expect(travellingChanged(1, 0.99)).toBe(false);
    expect(travellingChanged(1, 0.5)).toBe(true);
  });

  it('asks for the theme on the very first frame (away from any place) and fades it as Granny walks toward one', () => {
    const asked: number[] = [];
    const player = { ...fakePlayer(), setTravelling: (level: number) => asked.push(level) };
    const band = new MapBand(player);
    const places = [place('garden', 0, 3)];
    band.update(16, { x: 2000, y: 0 }, places, true);
    expect(asked).toEqual([1]);
    band.update(16, { x: 2000, y: 0 }, places, true);
    expect(asked).toEqual([1]);
    band.update(16, { x: 0, y: 0 }, places, true);
    expect(asked[asked.length - 1]).toBe(0);
  });

  it('leaves the theme playing when the map stops its place bands', () => {
    const asked: number[] = [];
    const player = { ...fakePlayer(), setTravelling: (level: number) => asked.push(level) };
    const band = new MapBand(player);
    band.update(16, { x: 2000, y: 0 }, [place('garden', 0, 3)], true);
    band.stop();
    expect(asked).toEqual([1]);
  });
});
