import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  HIT_FREEZE,
  askHitFreezeOn as askHitFreeze,
  hitFreezeMs,
  placeOf,
  shotPlace,
  slowMoAllowed,
  withShot,
  type FreezeAsk,
} from '../../src/scenes/carnival/impact/hitFreezeRules';
import { FX_FRAME_BUDGET, FrameBudget } from '../../src/scenes/carnival/fxBudget';
import { chunk, uniqueChars } from '../../src/scenes/carnival/warm/wordWarmRules';

const ask = (o: Partial<FreezeAsk>): FreezeAsk => ({
  ms: 70,
  place: 'last',
  low: false,
  sinceLastMs: 10_000,
  frozenMs: 0,
  ...o,
});

describe('hitFreezeMs: who may stop the world on a hit', () => {
  it('grants the last hit of a shot at most 40 ms', () => {
    expect(hitFreezeMs(ask({ ms: 110 }))).toBe(HIT_FREEZE.maxMs);
    expect(hitFreezeMs(ask({ ms: 30 }))).toBe(30);
    expect(HIT_FREEZE.maxMs).toBeLessThanOrEqual(40);
  });

  it('never stops a bomb that flies on, or a hit that is no bomb of the player', () => {
    expect(hitFreezeMs(ask({ place: 'on' }))).toBe(0);
    expect(hitFreezeMs(ask({ place: 'none' }))).toBe(0);
  });

  it('never freezes on a phone', () => {
    expect(hitFreezeMs(ask({ low: true }))).toBe(0);
  });

  it('never stacks: not while frozen, not within 400 ms of the last', () => {
    expect(hitFreezeMs(ask({ frozenMs: 5 }))).toBe(0);
    expect(hitFreezeMs(ask({ sinceLastMs: HIT_FREEZE.gapMs - 1 }))).toBe(0);
    expect(hitFreezeMs(ask({ sinceLastMs: HIT_FREEZE.gapMs }))).toBe(HIT_FREEZE.maxMs);
    expect(HIT_FREEZE.gapMs).toBeGreaterThanOrEqual(400);
  });

  it('asks for nothing gets nothing', () => {
    expect(hitFreezeMs(ask({ ms: 0 }))).toBe(0);
  });
});

describe('the shot context', () => {
  it('a bomb that can still pierce or ricochet flies on; else this hit is its last', () => {
    expect(placeOf({ pierce: 2, ricochets: 0 })).toBe('on');
    expect(placeOf({ pierce: 0, ricochets: 1 })).toBe('on');
    expect(placeOf({ pierce: 0, ricochets: 0 })).toBe('last');
  });

  it('is known only inside the hit being handled, and nests', () => {
    expect(shotPlace()).toBe('none');
    withShot('on', () => {
      expect(shotPlace()).toBe('on');
      expect(slowMoAllowed()).toBe(false);
      withShot('last', () => expect(shotPlace()).toBe('last'));
      expect(shotPlace()).toBe('on');
    });
    expect(shotPlace()).toBe('none');
    expect(slowMoAllowed()).toBe(true);
  });

  it('is put back when the hit throws', () => {
    expect(() =>
      withShot('last', () => {
        throw new Error('boom');
      }),
    ).toThrow();
    expect(shotPlace()).toBe('none');
  });
});

describe('askHitFreeze: a bomb through a column of six never stands still', () => {
  /** A bomb pierces five creatures and ends on the sixth, every one a kill asking for 70 to 110 ms. */
  function column(low: boolean): { total: number; holds: number } {
    const s = { freezeMs: 0, lastFreezeAt: -Infinity };
    let total = 0;
    let holds = 0;
    let now = 1000;
    for (let i = 0; i < 6; i++) {
      const bolt = { pierce: 5 - i, ricochets: 0 };
      const before = s.freezeMs;
      withShot(placeOf(bolt), () => askHitFreeze(s, i === 5 ? 110 : 70, now, low));
      if (s.freezeMs > before) {
        holds++;
        total += s.freezeMs;
      }
      now += 40;
      s.freezeMs = Math.max(0, s.freezeMs - 40);
    }
    return { total, holds };
  }

  it('desk: only the last kill holds, once, for at most 40 ms', () => {
    expect(column(false)).toEqual({ total: HIT_FREEZE.maxMs, holds: 1 });
  });

  it('phone: nothing holds at all', () => {
    expect(column(true)).toEqual({ total: 0, holds: 0 });
  });

  it('a Chain Splash or a knock (no bomb) never holds', () => {
    const s = { freezeMs: 0, lastFreezeAt: -Infinity };
    for (let i = 0; i < 6; i++) askHitFreeze(s, 70, 1000 + i * 140, false);
    expect(s.freezeMs).toBe(0);
  });

  it('two shots ending 200 ms apart: the second does not freeze again', () => {
    const s = { freezeMs: 0, lastFreezeAt: -Infinity };
    withShot('last', () => askHitFreeze(s, 70, 1000, false));
    s.freezeMs = 0;
    withShot('last', () => askHitFreeze(s, 70, 1200, false));
    expect(s.freezeMs).toBe(0);
    withShot('last', () => askHitFreeze(s, 70, 1500, false));
    expect(s.freezeMs).toBe(HIT_FREEZE.maxMs);
  });
});

describe('regression: the hit path never writes the world clock itself', () => {
  const root = join(__dirname, '../../src/scenes/carnival');
  const HIT_PATH = [
    'CarnivalHits.ts',
    'SingerHit.ts',
    'impact/MultiHit.ts',
    'impact/showImpact.ts',
    'rails/swoopSendOff.ts',
    'chain/ChainSplash.ts',
    'CarnivalFire.ts',
  ];
  for (const f of HIT_PATH)
    it(`${f} asks the hit-freeze gate instead of setting freezeMs`, () => {
      const src = readFileSync(join(root, f), 'utf8');
      expect(src).not.toMatch(/\.freezeMs\s*=/);
      expect(src).not.toMatch(/lastFreezeAt\s*=/);
    });

  it('every bomb hit is handled inside its shot context', () => {
    const src = readFileSync(join(root, 'CarnivalFire.ts'), 'utf8');
    expect(src).toMatch(/withShot\(placeOf\(b\), \(\) => this\._host\.onHit\(/);
  });
});

describe('FrameBudget: many hits in one frame share their effects', () => {
  it('gives what is asked while the frame has room, then less, then none', () => {
    const b = new FrameBudget({ drops: 10, rings: 2, coins: 5 });
    expect(b.take('drops', 6)).toBe(6);
    expect(b.take('drops', 6)).toBe(4);
    expect(b.take('drops', 6)).toBe(0);
    expect(b.take('rings', 1)).toBe(1);
    expect(b.take('rings', 1)).toBe(1);
    expect(b.take('rings', 1)).toBe(0);
    expect(b.take('coins', 2.7)).toBe(2);
  });

  it('a new frame has the whole budget again', () => {
    const b = new FrameBudget();
    b.take('coins', 1000);
    expect(b.take('coins', 1)).toBe(0);
    b.reset();
    expect(b.take('coins', 1000)).toBe(FX_FRAME_BUDGET.coins);
  });

  it('a six-kill frame still shows more than one kill of spray', () => {
    const b = new FrameBudget();
    let shown = 0;
    for (let i = 0; i < 6; i++) shown += b.take('drops', 8);
    expect(shown).toBe(FX_FRAME_BUDGET.drops);
    expect(FX_FRAME_BUDGET.drops).toBeGreaterThan(8);
  });
});

describe('the words warm-up', () => {
  it('bakes each character once, a few a job', () => {
    expect(uniqueChars('Pop!Pop!')).toBe('Pop!');
    expect(chunk('abcdefgh', 3)).toEqual(['abc', 'def', 'gh']);
    expect(chunk('', 3)).toEqual([]);
  });
});
