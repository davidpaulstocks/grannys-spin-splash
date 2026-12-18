import { describe, expect, it, vi } from 'vitest';

import {
  openingEvents,
  stepEvents,
  type EventInputs,
  type EventState,
} from '../../src/scenes/concert/concertEvents';
import { MENACE_GAP_MS, TREAT_FIRST_MS } from '../../src/scenes/concert/concertEvents.data';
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

const mid = (): number => 0.5;

function base(over: Partial<EventInputs> = {}): EventInputs {
  return {
    placeIndex: 0,
    seated: 4,
    lastPadlockDue: false,
    timeMs: 0,
    menaceOut: false,
    treatOut: false,
    ...over,
  };
}

/** Runs the schedule in 100 ms steps; menaces last `stay` ms. */
function simulate(
  placeIndex: number,
  seatedAt: (ms: number) => number,
  totalMs: number,
  padlocksAt: (ms: number) => boolean = () => false,
  random: () => number = mid,
): { at: number; kind: string }[] {
  let state: EventState = openingEvents(placeIndex, random);
  const sent: { at: number; kind: string }[] = [];
  let menaceUntil = -1;
  let treatUntil = -1;
  for (let ms = 0; ms <= totalMs; ms += 100) {
    const r = stepEvents(
      state,
      {
        placeIndex,
        seated: seatedAt(ms),
        lastPadlockDue: padlocksAt(ms),
        timeMs: ms,
        menaceOut: ms < menaceUntil,
        treatOut: ms < treatUntil,
      },
      random,
    );
    state = r.state;
    if (!r.event) continue;
    sent.push({ at: ms, kind: r.event });
    if (r.event === 'treat') treatUntil = ms + 6000;
    else menaceUntil = ms + 8000;
  }
  return sent;
}

describe('the Concert schedule', () => {
  it('sends the first treat 20 s into the Garden and sooner elsewhere', () => {
    const garden = simulate(0, () => 4, 60_000).filter((e) => e.kind === 'treat');
    expect(garden[0]?.at).toBe(TREAT_FIRST_MS.garden);
    const kitchen = simulate(1, () => 9, 60_000).filter((e) => e.kind === 'treat');
    expect(kitchen[0]?.at).toBe(TREAT_FIRST_MS.other);
  });

  it('sends no thief in the Garden before six musicians, then one', () => {
    const few = simulate(0, () => 5, 120_000);
    expect(few.some((e) => e.kind !== 'treat')).toBe(false);
    const six = simulate(0, (ms) => (ms < 50_000 ? 5 : 6), 120_000);
    const first = six.find((e) => e.kind !== 'treat');
    expect(first?.kind).toBe('thief');
    expect(first?.at).toBeGreaterThanOrEqual(50_000);
  });

  it('never sends a Dry-ling in the Garden, but does from the Kitchen', () => {
    const garden = simulate(0, () => 8, 600_000);
    expect(garden.some((e) => e.kind === 'small' || e.kind === 'boss')).toBe(false);
    const kitchen = simulate(
      1,
      () => 9,
      600_000,
      undefined,
      () => 0.2,
    );
    expect(kitchen.some((e) => e.kind === 'small')).toBe(true);
  });

  it('sends Sir Blowdry only when the last padlock is due, only from the Kitchen, once', () => {
    expect(
      simulate(
        0,
        () => 8,
        300_000,
        () => true,
      ).some((e) => e.kind === 'boss'),
    ).toBe(false);
    const none = simulate(1, () => 9, 300_000);
    expect(none.some((e) => e.kind === 'boss')).toBe(false);
    const due = simulate(
      1,
      () => 9,
      300_000,
      (ms) => ms > 100_000,
    );
    const bosses = due.filter((e) => e.kind === 'boss');
    expect(bosses).toHaveLength(1);
    expect(bosses[0]?.at).toBeGreaterThanOrEqual(100_000);
  });

  it('never sends a menace while one is out', () => {
    const r = stepEvents(
      { ...openingEvents(1, mid), nextMenaceMs: 0, nextTreatMs: Infinity },
      base({ placeIndex: 1, timeMs: 90_000, menaceOut: true, lastPadlockDue: true }),
      mid,
    );
    expect(r.event).toBeNull();
  });

  it('keeps menaces 25 to 40 s apart', () => {
    for (const place of [0, 1, 5]) {
      const menaces = simulate(place, () => 12, 900_000).filter((e) => e.kind !== 'treat');
      expect(menaces.length).toBeGreaterThan(3);
      for (let i = 1; i < menaces.length; i++) {
        const gap = (menaces[i]?.at ?? 0) - (menaces[i - 1]?.at ?? 0);
        expect(gap).toBeGreaterThanOrEqual(MENACE_GAP_MS.min);
      }
    }
  });

  it('sends one treat at a time', () => {
    const treats = simulate(0, () => 8, 300_000).filter((e) => e.kind === 'treat');
    for (let i = 1; i < treats.length; i++) {
      expect((treats[i]?.at ?? 0) - (treats[i - 1]?.at ?? 0)).toBeGreaterThanOrEqual(6000);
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
