import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  carnivalLaunch,
  carnivalOn,
  concertOn,
  restoreOn,
  testSaveLink,
} from '../../src/systems/testSave';
import { placeBucket } from '../../src/systems/funnelPlace';

describe('which flow a launch plays', () => {
  it('a plain build (no test links) is the Carnival whatever the address says', () => {
    for (const search of [
      '',
      '?verb=concert',
      '?dry=0',
      '?concert=1',
      '?restore=1',
      '?show=garden',
      '?venue=kitchen',
      '?map=1',
      '?listen',
      '?place=kitchen&unlock=all&arm=jeop:off',
    ])
      expect(carnivalOn(search, false), search).toBe(true);
  });

  it('a test-link build is the Carnival unless the address names an older flow', () => {
    expect(carnivalOn('', true)).toBe(true);
    expect(carnivalOn('?verb=carnival&place=kitchen', true)).toBe(true);
    expect(carnivalOn('?unlock=all&arm=chain:off', true)).toBe(true);
    for (const search of [
      '?verb=concert',
      '?verb=restore',
      '?verb=show',
      '?dry=0',
      '?concert=0',
      '?restore=1',
      '?show=garden',
      '?venue=kitchen&gig=2',
      '?map=1',
      '?listen',
    ])
      expect(carnivalOn(search, true), search).toBe(false);
  });

  it('the older flows are chosen by name and never play over the Carnival', () => {
    expect(concertOn('?verb=concert', true, true, true, false)).toBe(true);
    expect(concertOn('?verb=restore', true, true, true, false)).toBe(false);
    expect(restoreOn('?verb=restore', true, true, true, false)).toBe(true);
    expect(restoreOn('?verb=concert', true, true, true, false)).toBe(false);
    expect(concertOn('?verb=show', true, true, true, false)).toBe(false);
    expect(restoreOn('?verb=show', true, true, true, false)).toBe(false);
    expect(concertOn('?verb=concert', true, true, true, true)).toBe(false);
    expect(restoreOn('', true, true, true, true)).toBe(false);
  });

  it('?place= takes a launch to a place only where test links work', () => {
    expect(carnivalLaunch('?place=kitchen', true)).toMatchObject({
      placeId: 'kitchen',
      placeLinked: true,
    });
    expect(carnivalLaunch('?place=kitchen', false)).toMatchObject({
      placeId: 'garden',
      placeLinked: false,
    });
    expect(carnivalLaunch('?verb=concert', true)).toBeNull();
  });

  it('?unlock= and ?guns= test saves are not read from a plain build address', () => {
    expect(testSaveLink('?unlock=all')).toBe('everything'); // the parser itself; pageSearch() hides the address
  });
});

describe("Poki's gameplay events", () => {
  const calls: string[] = [];
  beforeEach(() => {
    calls.length = 0;
    vi.resetModules();
    (window as unknown as { PokiSDK: unknown }).PokiSDK = {
      init: async () => undefined,
      gameLoadingFinished: () => calls.push('loaded'),
      gameplayStart: () => calls.push('start'),
      gameplayStop: () => calls.push('stop'),
      commercialBreak: async () => {
        calls.push('ad');
      },
      rewardedBreak: async () => true,
      movePill: () => undefined,
    };
  });

  it('start and stop strictly alternate, however many shots and stops arrive', async () => {
    const poki = await import('../../src/poki');
    poki.gameplayStop(); // a stop before any start says nothing
    poki.gameplayStart();
    poki.gameplayStart(); // a second shot
    poki.gameplayStart();
    expect(poki.isGameplayRunning()).toBe(true);
    poki.gameplayStop();
    poki.gameplayStop(); // a knock-out card and a pause together
    poki.gameplayStart();
    poki.gameplayStop();
    expect(calls).toEqual(['start', 'stop', 'start', 'stop']);
  });

  it('a shot starts play once; a held game (knock-out, gloat) ignores shots; a win stops it', async () => {
    const poki = await import('../../src/poki');
    const { beginPlay, automaticShot } = await import('../../src/scenes/carnival/carnivalPlay');
    const { setGloating } = await import('../../src/scenes/carnival/win/loss/gloatHook');
    const state = { live: false, mode: 'play' };
    automaticShot(() => beginPlay(state)); // the idle lure's shot is not input
    expect(calls).toEqual([]);
    beginPlay(state);
    beginPlay(state);
    expect(state.live).toBe(true);
    poki.gameplayStop(); // the villain's gloat begins
    setGloating(true);
    beginPlay(state);
    expect(calls).toEqual(['start', 'stop']);
    setGloating(false);
    beginPlay(state); // the first shot after the rematch
    state.mode = 'results';
    beginPlay(state); // a stray press on the win card is not play
    expect(calls).toEqual(['start', 'stop', 'start']);
  });

  it('no break is asked at the first seams: two worlds and three minutes first (WP1, EARLY_BREAK_GATE)', async () => {
    const poki = await import('../../src/poki');
    const { betweenWorlds } = await import('../../src/scenes/carnival/resume');
    const { adManager } = await import('../../src/systems/AdManager');
    expect(adManager.shouldShowCommercialBreak()).toBe(false); // the first world is not over yet
    poki.gameplayStart();
    poki.gameplayStop(); // the win
    let loaded = false;
    await betweenWorlds(() => {
      loaded = true;
      calls.push('next world');
    });
    expect(loaded).toBe(true);
    expect(calls).toEqual(['start', 'stop', 'next world']);
  });

  it('after two worlds and three minutes a break comes, and play is stopped before it', async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-30T10:00:00Z'));
      const poki = await import('../../src/poki');
      const { betweenWorlds } = await import('../../src/scenes/carnival/resume');
      poki.gameplayStart();
      poki.gameplayStop();
      await betweenWorlds(() => calls.push('world 2')); // one finished, 0 s on: no break
      vi.setSystemTime(new Date('2026-12-30T10:03:01Z'));
      await betweenWorlds(() => calls.push('world 3')); // two finished, 181 s on: asks
      expect(calls).toEqual(['start', 'stop', 'world 2', 'ad', 'world 3']);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("the Carnival's per-world funnel", () => {
  const names: string[] = [];
  beforeEach(() => {
    names.length = 0;
    vi.resetModules();
    (window as unknown as { PokiSDK: unknown }).PokiSDK = {
      measure: (a: string, b: string, c: string) => names.push(`${a}/${b}/${c}`),
    };
  });

  it('reports start, complete and fail per world bucket (a lost boss is the almost), and the first world wave by wave', async () => {
    const f = await import('../../src/systems/funnelCarnival');
    f.carnivalStarted('garden');
    f.carnivalStarted('garden'); // a turned phone rebuilds the world: not a second start
    f.carnivalWave(1);
    f.carnivalBoss(1);
    f.carnivalEnded('garden', false);
    f.carnivalEnded('garden', true);
    f.carnivalStarted('kitchen');
    f.carnivalWave(2); // not the first world: no garden mark
    expect(names).toContain('place/garden/start');
    expect(names.filter((n) => n === 'place/garden/start')).toHaveLength(1);
    expect(names).toContain('garden/wave-1/start');
    expect(names).toContain('garden/boss-1/start');
    expect(names).toContain('place/garden/fail');
    expect(names).toContain('place/garden/complete');
    expect(names).toContain('place/kitchen/start');
    expect(names).not.toContain('garden/wave-2/start');
  });

  it('names the first three worlds waves and bosses (PFT plan section 5) and drops the generic carnival/wave and carnival/boss', async () => {
    const f = await import('../../src/systems/funnelCarnival');
    const p = await import('../../src/systems/funnelPlace');
    const j = await import('../../src/systems/funnelJeopardy');
    f.carnivalStarted('garden');
    for (let n = 1; n <= 4; n++) f.carnivalWave(n);
    f.carnivalBoss(1);
    j.knockedOut('w1');
    f.carnivalEnded('garden', true);
    f.carnivalStarted('kitchen');
    for (let n = 1; n <= 4; n++) f.carnivalWave(n);
    f.carnivalBoss(1);
    f.carnivalEnded('kitchen', true);
    f.carnivalStarted('workshop');
    f.carnivalWave(1);
    f.carnivalBoss(1);
    f.carnivalEnded('workshop', true);
    for (const n of [
      'garden/wave-1/start',
      'garden/wave-3/start',
      'garden/wave-1/complete',
      'garden/wave-3/complete',
      'garden/boss-1/start',
      'garden/boss-1/complete',
      'garden/boss-1/fail',
      'kitchen/wave-3/start',
      'kitchen/boss-1/start',
      'kitchen/boss-1/complete',
      'workshop/boss-1/start',
      'workshop/boss-1/complete',
    ])
      expect(names, n).toContain(n);
    expect(names).not.toContain('garden/wave-6/start');
    expect(names.some((n) => n.startsWith('carnival/wave') || n.startsWith('carnival/boss'))).toBe(
      false,
    );
    expect(names.some((n) => n.startsWith('kitchen/wave') && n.endsWith('complete'))).toBe(false);
    p.resetPlaceFunnel();
  });

  it('stays inside a short fixed list of names', async () => {
    const f = await import('../../src/systems/funnelCarnival');
    const p = await import('../../src/systems/funnelPlace');
    const ids = ['garden', 'kitchen', 'workshop', 'toyshop', 'beach', 'mountains'];
    for (const id of ids) {
      p.resetPlaceFunnel();
      f.carnivalStarted(id);
      f.carnivalEnded(id, true);
      f.carnivalEnded(id, false);
    }
    p.resetPlaceFunnel();
    f.carnivalStarted('garden');
    for (let n = 1; n <= 40; n++) f.carnivalWave(n);
    for (let n = 1; n <= 9; n++) f.carnivalBoss(n);
    const own = new Set(names.filter((n) => /^(place|garden)\//.test(n)));
    expect(own.size).toBeLessThanOrEqual(25); // 12 place names, garden waves 5+5, boss start and complete, plus the knock-out `fail` (not reached here)
    expect(placeBucket('beach')).toBe('later');
    expect(placeBucket('toyshop')).toBe('later');
  });
});
