import { beforeEach, describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));

import {
  CHAIN_MARKS,
  PRIZES_NAMED,
  chainMade,
  newChainMarks,
  prizeBucket,
  prizeWon,
  resetVerbFunnel,
  worldStarted,
} from '../../src/systems/funnelVerb';

const names = (): string[] => (measure.mock.calls as string[][]).map((c) => c.join('/'));

describe("the verb's funnel", () => {
  beforeEach(() => {
    measure.mockClear();
    resetVerbFunnel();
  });

  it('reports a chain mark the first time a chain reaches it, and never again', () => {
    expect(newChainMarks(2, new Set())).toEqual([]);
    expect(newChainMarks(5, new Set([3]))).toEqual([5]);
    chainMade(2);
    chainMade(4);
    chainMade(4);
    chainMade(9);
    expect(names()).toEqual(['chain/5/start']);
    expect(CHAIN_MARKS).toEqual([5]);
  });

  it('names the launchers won one by one, the last name standing for "that many or more"', () => {
    expect(prizeBucket(1)).toBe('1');
    expect(prizeBucket(PRIZES_NAMED + 5)).toBe(String(PRIZES_NAMED));
    for (let i = 0; i < PRIZES_NAMED + 2; i++) prizeWon();
    expect(new Set(names()).size).toBe(PRIZES_NAMED);
    expect(names()[0]).toBe('prize/1/complete');
  });

  it('names no world by its first shot any more: `place/<bucket>/start` says it (the name budget)', () => {
    for (const w of [1, 2, 2, 3, 4, 4, 5]) worldStarted(w);
    expect(names()).toEqual([]);
  });
});
