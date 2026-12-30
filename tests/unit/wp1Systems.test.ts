import { beforeEach, describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));

import {
  ARM_MARK_SPECS,
  FIRST_FIFTEEN,
  GARDENLEN_MARKS,
  TAPFIRST_MARKS,
} from '../../src/systems/armMarks.data';
import {
  armAlive,
  armMarkNames,
  armMarkTicker,
  crossedMarks,
  resetArmMarks,
} from '../../src/systems/armMarks';
import {
  firstFifteenFrame,
  hit15Bucket,
  noteOwnHit,
  noteThrow,
  resetFirstFifteen,
  throwKindOf,
} from '../../src/systems/firstFifteen';
import { earlyBreakBlocked } from '../../src/systems/breakGate';
import { BREAK_FROM_MS, BREAK_FROM_WORLDS_DONE } from '../../src/systems/breakGate.data';

const sent = (): string[] => (measure.mock.calls as string[][]).map((c) => c.join('/'));

beforeEach(() => {
  measure.mockClear();
  resetArmMarks();
  resetFirstFifteen();
});

describe('the dealt arms marks', () => {
  it('quick has 6 names and tapfirst 8: the 14 tonight needs', () => {
    expect(armMarkNames(GARDENLEN_MARKS)).toHaveLength(6);
    expect(armMarkNames(TAPFIRST_MARKS)).toHaveLength(8);
    expect(armMarkNames(GARDENLEN_MARKS)).toContain('gardenlen-quick/alive-30/start');
    expect(armMarkNames(TAPFIRST_MARKS)).toContain('tapfirst-off/alive-15/start');
  });
  it('names the marks a frame crossed, each once, in order', () => {
    expect(crossedMarks([15, 30, 60], 14_000, 31_000)).toEqual([15, 30]);
    const tick = armMarkTicker(TAPFIRST_MARKS, 'on');
    tick(16_000);
    tick(16_500);
    tick(70_000);
    tick(70_100);
    expect(sent()).toEqual([
      'tapfirst-on/alive-15/start',
      'tapfirst-on/alive-30/start',
      'tapfirst-on/alive-60/start',
    ]);
  });
  it('cannot send a name outside its spec (the budget is safe from a typo)', () => {
    armAlive(GARDENLEN_MARKS, 'medium', 30);
    armAlive(GARDENLEN_MARKS, 'quick', 45);
    expect(sent()).toEqual([]);
  });
  it('lists exactly the specs the funnel-name test counts', () => {
    expect(ARM_MARK_SPECS).toHaveLength(2);
  });
});

describe('the first fifteen seconds', () => {
  it('is low under three own hits and ok from three', () => {
    expect(hit15Bucket(FIRST_FIFTEEN.okFrom - 1)).toBe('low');
    expect(hit15Bucket(FIRST_FIFTEEN.okFrom)).toBe('ok');
  });
  it('reports once, at 15 s of live play, with the hits counted until then', () => {
    noteOwnHit();
    noteOwnHit();
    firstFifteenFrame(14_999);
    expect(sent()).toEqual([]);
    noteOwnHit();
    firstFifteenFrame(15_000);
    noteOwnHit();
    firstFifteenFrame(30_000);
    expect(sent()).toEqual(['hit15/ok/start']);
  });
  it('names the first throw once: a pull or perfect shot is pull, a lob or none is tap', () => {
    expect(throwKindOf({ kind: 'pull' })).toBe('pull');
    expect(throwKindOf({ kind: 'perfect' })).toBe('pull');
    expect(throwKindOf({ kind: 'lob' })).toBe('tap');
    expect(throwKindOf(undefined)).toBe('tap');
    noteThrow({ kind: 'pull' });
    noteThrow({ kind: 'lob' });
    expect(sent()).toEqual(['first/throw/pull']);
  });
});

describe('the early break gate', () => {
  it('blocks until two worlds are done and three minutes have passed, both', () => {
    expect(earlyBreakBlocked(1, 400_000, true)).toBe(true);
    expect(earlyBreakBlocked(BREAK_FROM_WORLDS_DONE, BREAK_FROM_MS - 1, true)).toBe(true);
    expect(earlyBreakBlocked(BREAK_FROM_WORLDS_DONE, null, true)).toBe(true);
    expect(earlyBreakBlocked(BREAK_FROM_WORLDS_DONE, BREAK_FROM_MS, true)).toBe(false);
  });
  it('is off when the switch is off', () => {
    expect(earlyBreakBlocked(0, 0, false)).toBe(false);
  });
});
