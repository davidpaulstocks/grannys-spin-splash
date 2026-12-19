import { describe, expect, it } from 'vitest';

import { TEACH_DELAY_MS } from '../../src/scenes/concert/teach/teach.data';
import {
  advanceReady,
  earlyEnough,
  flightPoint,
  readyKinds,
  teachNow,
  withDone,
  type TeachInput,
} from '../../src/scenes/concert/teach/teachRules';

const NONE = { seat: 0, blaster: 0 } as const;
const base = (over: Partial<TeachInput> = {}): TeachInput => ({
  done: [],
  ready: { seat: true, blaster: true },
  blocked: false,
  ...over,
});

describe('teachNow', () => {
  it('waits for the delay, then names the blaster (the chair has its own guide)', () => {
    expect(teachNow(base(), { ...NONE, seat: TEACH_DELAY_MS - 1 })).toBeNull();
    const all = { seat: TEACH_DELAY_MS, blaster: TEACH_DELAY_MS };
    expect(teachNow(base(), all)).toBe('blaster');
  });

  it('moves on to the next kind once one is done', () => {
    const all = { seat: TEACH_DELAY_MS, blaster: TEACH_DELAY_MS };
    expect(teachNow(base({ done: ['seat'] }), all)).toBe('blaster');
    expect(teachNow(base({ done: ['seat', 'blaster'] }), all)).toBeNull();
  });

  it('never teaches while blocked, or a kind that is not ready', () => {
    const all = { seat: TEACH_DELAY_MS, blaster: TEACH_DELAY_MS };
    expect(teachNow(base({ blocked: true }), all)).toBeNull();
    expect(teachNow(base({ ready: { seat: false, blaster: true } }), all)).toBe('blaster');
  });
});

describe('advanceReady', () => {
  it('counts a ready kind up and resets one that is not ready or done', () => {
    const next = advanceReady(
      { seat: 500, blaster: 500 },
      base({ done: ['seat'], ready: { seat: true, blaster: false } }),
      100,
    );
    expect(next).toEqual({ seat: 0, blaster: 0 });
  });
});

describe('earlyEnough', () => {
  it('teaches only early purchases', () => {
    expect(earlyEnough('seat', { seated: 3, blasterRung: 1 })).toBe(true);
    expect(earlyEnough('seat', { seated: 9, blasterRung: 1 })).toBe(false);
    expect(earlyEnough('blaster', { seated: 3, blasterRung: 12 })).toBe(false);
    expect(earlyEnough('blaster', { seated: 3, blasterRung: null })).toBe(false);
  });
});

describe('withDone and flightPoint', () => {
  it('adds a kind once', () => {
    expect(withDone(['seat'], 'seat')).toEqual(['seat']);
    expect(withDone(['seat'], 'blaster')).toEqual(['seat', 'blaster']);
  });

  it('flies from start to end, bowing up in the middle', () => {
    const a = { x: 0, y: 100 };
    const b = { x: 100, y: 100 };
    expect(flightPoint(a, b, 0, 40)).toEqual({ x: 0, y: 100 });
    expect(flightPoint(a, b, 1, 40).x).toBe(100);
    expect(flightPoint(a, b, 0.5, 40).y).toBeCloseTo(60);
  });
});

describe('readyKinds', () => {
  const offers = { seat: 100, blaster: { gunId: 'x', rung: 1, price: 600 } };
  const shown = { musician: true, blaster: true };
  it('is ready only when shown, affordable, early and not busy', () => {
    const f = { offers, shown, coins: 700, busy: false, seated: 2 };
    expect(readyKinds(f)).toEqual({ seat: true, blaster: true });
    expect(readyKinds({ ...f, coins: 50 })).toEqual({ seat: false, blaster: false });
    expect(readyKinds({ ...f, busy: true }).seat).toBe(false);
    expect(readyKinds({ ...f, seated: 8 }).seat).toBe(false);
  });
});
