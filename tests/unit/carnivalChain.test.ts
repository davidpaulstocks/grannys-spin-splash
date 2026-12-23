import { describe, expect, it } from 'vitest';

import { CHAIN } from '../../src/scenes/carnival/chain/chain.data';
import {
  ChainBook,
  linkGold,
  maxLinksFor,
  reachOf,
  soaked,
  type Spot,
} from '../../src/scenes/carnival/chain/chainRules';

const spot = (id: number, x: number, y = 0, r = 34): Spot => ({ id, x, y, r });

/** Plays a chain out on `spots` after creature `first` bursts: every soaked creature bursts (one-hit). */
function playOut(spots: Spot[], first: number, reach: number): { order: number[]; ms: number } {
  const book = new ChainBook();
  const live = new Map(spots.map((s) => [s.id, s]));
  const order: number[] = [];
  const burst = (id: number, now: number): void => {
    const s = live.get(id);
    if (!s) return;
    live.delete(id);
    order.push(id);
    book.burst(id, s.x, s.y, reach, now);
  };
  burst(first, 0);
  let now = 0;
  for (; now < 5000; now += 16) {
    for (const r of book.due(now)) {
      const hit = soaked(r.x, r.y, r.reach, [...live.values()]);
      book.soakedBy(
        r.chain,
        hit.map((h) => h.id),
        now,
      );
      for (const h of hit) burst(h.id, now);
    }
    if (book.ended(now).length > 0) break;
  }
  return { order, ms: now };
}

describe('chain splash: what a splash reaches', () => {
  it('reaches further from a bigger creature, and a little less upright', () => {
    expect(reachOf(160, false)).toBeGreaterThan(reachOf(80, false));
    expect(reachOf(94, true)).toBeLessThan(reachOf(94, false));
  });

  it('soaks every creature its ring touches, nearest first, and none beyond', () => {
    const spots = [spot(1, 300), spot(2, 90), spot(3, 130), spot(4, 0, 120)];
    const hit = soaked(0, 0, 100, spots);
    expect(hit.map((s) => s.id)).toEqual([2, 4, 3]);
  });

  it('pays nothing extra for the shot itself and more for every link after', () => {
    expect(linkGold(1)).toBe(0);
    expect(linkGold(2)).toBeGreaterThan(0);
    expect(linkGold(5)).toBeGreaterThan(linkGold(4));
  });
});

describe('chain splash: the book', () => {
  it('a tight row goes off one after another, a beat apart: one shot, five pops', () => {
    const row = [1, 2, 3, 4, 5].map((i) => spot(i, i * 100));
    const { order, ms } = playOut(row, 1, 80);
    expect(order).toEqual([1, 2, 3, 4, 5]);
    expect(ms).toBeGreaterThanOrEqual(4 * CHAIN.linkDelayMs);
    expect(ms).toBeLessThan(4 * CHAIN.linkDelayMs + 400);
  });

  it('a creature standing apart is left alone: the chain is only as long as the bunch', () => {
    const { order } = playOut([spot(1, 0), spot(2, 100), spot(3, 600)], 1, 80);
    expect(order).toEqual([1, 2]);
  });

  it('numbers the links of one chain and starts again for the next shot', () => {
    const book = new ChainBook();
    const a = book.burst(1, 0, 0, 80, 0);
    expect(a.link).toBe(1);
    book.due(CHAIN.linkDelayMs);
    book.soakedBy(a.chain, [2], CHAIN.linkDelayMs);
    expect(book.burst(2, 100, 0, 80, CHAIN.linkDelayMs)).toEqual({ chain: a.chain, link: 2 });
    const other = book.burst(9, 900, 0, 80, CHAIN.linkDelayMs);
    expect(other.link).toBe(1);
    expect(other.chain).not.toBe(a.chain);
  });

  it('ends each chain once, with its length, when nothing is left to burst', () => {
    const book = new ChainBook();
    const { chain } = book.burst(1, 0, 0, 80, 0);
    expect(book.ended(10)).toEqual([]);
    book.due(CHAIN.linkDelayMs);
    // A tough creature was soaked and never burst: the chain still closes after the settle time.
    book.soakedBy(chain, [2], CHAIN.linkDelayMs);
    expect(book.ended(CHAIN.linkDelayMs + 20)).toEqual([]);
    const end = book.ended(CHAIN.linkDelayMs + CHAIN.settleMs + 20);
    expect(end).toEqual([{ links: 1, x: 0, y: 0 }]);
    expect(book.ended(9999)).toEqual([]);
    expect(book.open).toBe(0);
  });

  it('never runs past its cap, however big the crowd', () => {
    const crowd = Array.from({ length: 40 }, (_, i) =>
      spot(i + 1, (i % 8) * 60, Math.floor(i / 8) * 60),
    );
    const { order } = playOut(crowd, 1, 80);
    expect(order.length).toBeLessThanOrEqual(CHAIN.maxLinks.landscape + 8);
    expect(order.length).toBeLessThan(crowd.length);
  });

  it('caps a chain at seven sideways and five upright, and a row of that many pops whole', () => {
    expect(maxLinksFor(false)).toBe(7);
    expect(maxLinksFor(true)).toBe(5);
    expect(maxLinksFor(true)).toBeLessThan(maxLinksFor(false));
    for (const portrait of [true, false]) {
      const cap = maxLinksFor(portrait);
      const book = new ChainBook(cap);
      // A row twice the cap long, each neighbour in reach of the last.
      const row = Array.from({ length: cap * 2 }, (_, i) => spot(i + 1, i * 100));
      const alive = new Map(row.map((s) => [s.id, s]));
      const order: number[] = [];
      const pop = (id: number, now: number): void => {
        const s = alive.get(id);
        if (!s) return;
        alive.delete(id);
        order.push(id);
        book.burst(id, s.x, s.y, 80, now);
      };
      pop(1, 0);
      for (let now = 0; now < 5000; now += 16) {
        for (const r of book.due(now)) {
          const hit = soaked(r.x, r.y, r.reach, [...alive.values()]);
          book.soakedBy(
            r.chain,
            hit.map((h) => h.id),
            now,
          );
          for (const h of hit) pop(h.id, now);
        }
      }
      expect(order.length).toBe(cap);
    }
  });
});
