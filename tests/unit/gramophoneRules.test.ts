import { describe, expect, it } from 'vitest';

import {
  AD_ITEM_COOLDOWN_MS,
  DOUBLE_COINS_MS,
  GRAMOPHONE_EVERY_MS,
  GRAMOPHONE_FIRST_MS,
  GRAMOPHONE_FLOAT_MS,
} from '../../src/scenes/concert/gramophone.data';
import {
  chipItem,
  DoubleCoins,
  floatX,
  GramophoneClock,
  ItemAdCooldown,
} from '../../src/scenes/concert/gramophoneRules';

function run(clock: GramophoneClock, totalMs: number, step = 100): string[] {
  const events: string[] = [];
  for (let t = 0; t < totalMs; t += step) {
    const e = clock.advance(step, true);
    if (e) events.push(`${e}@${clock.playMs}`);
  }
  return events;
}

describe('GramophoneClock', () => {
  it('first appears at 120 s of play, leaves after 10 s, comes again 150 s after the first start', () => {
    const events = run(new GramophoneClock(), 300_000);
    expect(events).toEqual([
      `appeared@${GRAMOPHONE_FIRST_MS}`,
      `left@${GRAMOPHONE_FIRST_MS + GRAMOPHONE_FLOAT_MS}`,
      `appeared@${GRAMOPHONE_FIRST_MS + GRAMOPHONE_EVERY_MS}`,
      `left@${GRAMOPHONE_FIRST_MS + GRAMOPHONE_EVERY_MS + GRAMOPHONE_FLOAT_MS}`,
    ]);
  });

  it('does not advance while not playing', () => {
    const c = new GramophoneClock();
    for (let i = 0; i < 5000; i++) c.advance(100, false);
    expect(c.playMs).toBe(0);
    expect(c.floatMs).toBeNull();
  });

  it('a tap dismisses it and the next visit still keeps its time', () => {
    const c = new GramophoneClock();
    run(c, GRAMOPHONE_FIRST_MS + 2000);
    expect(c.floatMs).not.toBeNull();
    c.dismiss();
    expect(c.floatMs).toBeNull();
    expect(c.nextAtMs).toBe(GRAMOPHONE_FIRST_MS + GRAMOPHONE_EVERY_MS);
  });

  it('a visit that falls while coins are doubled is skipped', () => {
    const c = new GramophoneClock();
    let appeared = false;
    for (let t = 0; t < GRAMOPHONE_FIRST_MS + 1000; t += 100) {
      if (c.advance(100, true, true) === 'appeared') appeared = true;
    }
    expect(appeared).toBe(false);
    expect(c.nextAtMs).toBe(GRAMOPHONE_FIRST_MS + GRAMOPHONE_EVERY_MS);
  });

  it('floats from the right edge to the left', () => {
    expect(floatX(0, 0, 1000, 100)).toBe(1100);
    expect(floatX(1, 0, 1000, 100)).toBe(-100);
    expect(floatX(0.5, 0, 1000, 100)).toBe(500);
  });
});

describe('DoubleCoins', () => {
  it('doubles for exactly a minute of play, then stops', () => {
    const d = new DoubleCoins();
    expect(d.multiplier).toBe(1);
    expect(d.extra(10)).toBe(0);
    d.start();
    expect(d.multiplier).toBe(2);
    expect(d.extra(10)).toBe(10);
    d.advance(DOUBLE_COINS_MS - 1, true);
    expect(d.active).toBe(true);
    d.advance(1, true);
    expect(d.active).toBe(false);
    expect(d.extra(10)).toBe(0);
  });

  it('holds while paused, does not stack, and ignores coins that fell', () => {
    const d = new DoubleCoins();
    d.start();
    d.advance(30_000, false);
    expect(d.remainingMs).toBe(DOUBLE_COINS_MS);
    d.advance(30_000, true);
    d.start();
    expect(d.remainingMs).toBe(DOUBLE_COINS_MS);
    expect(d.extra(-5)).toBe(0);
  });
});

describe('ItemAdCooldown and chipItem', () => {
  it('is ready at first, rests 180 s after a video, counting play time only', () => {
    const c = new ItemAdCooldown();
    expect(c.ready).toBe(true);
    c.mark();
    expect(c.ready).toBe(false);
    c.advance(AD_ITEM_COOLDOWN_MS, false);
    expect(c.ready).toBe(false);
    c.advance(AD_ITEM_COOLDOWN_MS - 1, true);
    expect(c.ready).toBe(false);
    c.advance(1, true);
    expect(c.ready).toBe(true);
  });

  it('offers the chip only for a short item with at least half held', () => {
    const items = [
      { kind: 'seat', price: 100 },
      { kind: 'blaster', price: 1000 },
    ] as const;
    expect(chipItem(items, 60, true)?.kind).toBe('seat');
    expect(chipItem(items, 49, true)).toBeNull();
    expect(chipItem(items, 100, true)?.kind).not.toBe('seat');
    expect(chipItem(items, 600, true)?.kind).toBe('blaster');
    expect(chipItem(items, 60, false)).toBeNull();
  });

  it('picks the item nearest to afforded when two qualify', () => {
    const items = [
      { kind: 'seat', price: 100 },
      { kind: 'helper', price: 80 },
    ] as const;
    expect(chipItem(items, 60, true)?.kind).toBe('helper');
  });
});
