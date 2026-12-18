import { describe, expect, it, vi } from 'vitest';

import { openingEvents, stepEvents, type EventState } from '../../src/scenes/concert/concertEvents';
import { TREAT_FIRST_MS } from '../../src/scenes/concert/concertEvents.data';
import {
  helperIntervalFor,
  helperSpots,
  helpersNow,
  rescuedElsewhere,
} from '../../src/scenes/concert/concertHelpers';
import { PassiveIncome, passiveLabel, passiveRate } from '../../src/scenes/concert/passiveIncome';
import {
  helperIntervalMs as throwIntervalMs,
  passiveIncome,
} from '../../src/scenes/concert/concertEconomy';
import { HELPER_CAP } from '../../src/scenes/show/helpers/helperRules';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import type { SaveData } from '../../src/types/save';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

function simulate(placeIndex: number, totalMs: number): number[] {
  let state: EventState = openingEvents(placeIndex);
  const at: number[] = [];
  let outUntil = -1;
  for (let ms = 0; ms <= totalMs; ms += 100) {
    const r = stepEvents(state, { timeMs: ms, treatOut: ms < outUntil }, () => 0.5);
    state = r.state;
    if (!r.event) continue;
    at.push(ms);
    outUntil = ms + 6000;
  }
  return at;
}

describe('the Concert treat schedule', () => {
  it('sends the first treat 20 s into the Garden and sooner elsewhere', () => {
    expect(simulate(0, 60_000)[0]).toBe(TREAT_FIRST_MS.garden);
    expect(simulate(1, 60_000)[0]).toBe(TREAT_FIRST_MS.other);
  });

  it('sends one treat at a time', () => {
    const treats = simulate(0, 300_000);
    for (let i = 1; i < treats.length; i++) {
      expect((treats[i] ?? 0) - (treats[i - 1] ?? 0)).toBeGreaterThanOrEqual(6000);
    }
  });
});

function saveWith(done: string[], level = 0): SaveData {
  const concert: Record<string, { seats: number; padlocks: number }> = {};
  for (const id of done) concert[id] = { seats: 8, padlocks: 3 };
  return { concert, concertHelperLevel: level } as unknown as SaveData;
}

describe('helpers and passive income', () => {
  const ids = MAP_PLACES.map((p) => p.id);

  it('helps from the moment a leader is freed, in every place, capped', () => {
    expect(helpersNow(saveWith([]))).toBe(0);
    expect(helpersNow(saveWith([ids[0] ?? '']))).toBe(1);
    expect(helpersNow(saveWith([ids[1] ?? '']))).toBe(1);
    expect(helperSpots(saveWith([]), ids[0] ?? '')).toBe(1);
    expect(rescuedElsewhere(saveWith(ids.slice(0, 3)), ids[2] ?? '')).toBe(2);
    expect(helpersNow(saveWith(ids.slice(0, 20)))).toBe(HELPER_CAP);
  });

  it('shortens the throw from 1,200 ms toward 400 ms by level', () => {
    expect(throwIntervalMs(0)).toBe(1200);
    expect(throwIntervalMs(10)).toBe(400);
    expect(throwIntervalMs(5)).toBe(800);
    expect(helperIntervalFor(saveWith([], 10))).toBe(400);
  });

  it('pays passive income for restored places other than this one, with the economy functions', () => {
    expect(passiveRate(saveWith([]), ids[0] ?? '')).toBe(0);
    const rate = passiveRate(saveWith([ids[0] ?? '', ids[1] ?? '']), ids[2] ?? '');
    expect(rate).toBeCloseTo(passiveIncome(0) + passiveIncome(1));
    expect(passiveRate(saveWith([ids[0] ?? '']), ids[0] ?? '')).toBe(0);
  });

  it('labels the rate and pays whole coins once a second', () => {
    expect(passiveLabel(0.4)).toBe('');
    expect(passiveLabel(12.9)).toBe('+12/s');
    const p = new PassiveIncome(2);
    let coins = 0;
    for (let i = 0; i < 40; i++) coins += p.tick(100);
    expect(coins).toBe(8);
  });
});
