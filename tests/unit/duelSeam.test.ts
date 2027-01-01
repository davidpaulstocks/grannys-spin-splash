/** The duel's seam and switch: nothing is played until it is built, and every part hears the same fight. */
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: { Scale: {} } }));
vi.mock('../../src/poki', () => ({ measure: vi.fn() }));

import { resetExpress } from '../../src/scenes/carnival/gardenlen/express';
import { BEAT, DUEL_ARM, DUEL_DEALT, DUEL_ON } from '../../src/scenes/carnival/duel/duel.data';
import { DuelFight, type DuelWorld } from '../../src/scenes/carnival/duel/DuelFight';
import type { DuelEvent, DuelHost } from '../../src/scenes/carnival/duel/duel.types';
import { startDuel } from '../../src/scenes/carnival/duel/duelBoss';
import { duelArmFor, duelOn, setDuelArm } from '../../src/scenes/carnival/duel/duelOn';
import {
  activeDuel,
  builtKinds,
  duelBuilt,
  duelSeam,
  setActiveDuel,
} from '../../src/scenes/carnival/duel/duelSeam';
import { FORCEABLE_EXPERIMENTS, LIVE_EXPERIMENTS } from '../../src/systems/experiments.data';

const before = { ...duelSeam };
afterEach(() => {
  Object.assign(duelSeam, before);
  setDuelArm(null);
  setActiveDuel(null);
});

/** A boss with just what a duel reads. */
function host(): { host: DuelHost; boss: { hp: number; maxHp: number; state: string } } {
  const boss = { hp: 18, maxHp: 18, state: 'fight' };
  const h = { rng: () => 0, scene: { events: { once: vi.fn(), off: vi.fn() } } };
  return { host: { h, boss, pool: {}, moves: {}, placeId: 'garden' } as unknown as DuelHost, boss };
}

describe('the switch', () => {
  const base = { search: '', links: true, on: true, dealt: () => null };
  it('is on for everyone, and off by the kill switch or a test link', () => {
    expect([DUEL_ON, DUEL_DEALT, DUEL_ARM]).toEqual([true, false, 'on']);
    expect(duelArmFor(base)).toBe('on');
    expect(duelArmFor({ ...base, on: false })).toBe('off');
    expect(duelArmFor({ ...base, search: '?duel=0' })).toBe('off');
    expect(duelArmFor({ ...base, search: '?arm=duel:off' })).toBe('off');
    expect(duelArmFor({ ...base, search: '?duel=0&arm=duel:off', links: false })).toBe('on');
    expect(duelArmFor({ ...base, dealt: () => 'off' })).toBe('off');
    expect(duelArmFor({ ...base, search: '?arm=duel:on', dealt: () => 'off' })).toBe('on');
  });
  it('is off outside a browser, can be forced, and is never reported', () => {
    expect(duelOn()).toBe(false);
    setDuelArm('on');
    expect(duelOn()).toBe(true);
    expect(FORCEABLE_EXPERIMENTS.map((e) => e.name)).toContain('duel');
    expect(LIVE_EXPERIMENTS.map((e) => e.name)).not.toContain('duel');
  });
});

describe('the seam', () => {
  beforeEach(() => resetExpress(false));
  afterAll(() => resetExpress());
  it('plays the old fight until the return and the open window are both built', () => {
    setDuelArm('on');
    // This host is only a stub: the packages' own parts have their own tests.
    Object.assign(duelSeam, { returns: null, window: null, lunge: null, shield: null });
    Object.assign(duelSeam, { juice: null, dressing: null });
    expect(startDuel(host().host, vi.fn())).toBeNull();
    duelSeam.returns = () => ({});
    expect(duelBuilt()).toBe(false);
    expect(startDuel(host().host, vi.fn())).toBeNull();
    expect(activeDuel()).toBeNull();
    duelSeam.window = () => ({});
    expect(startDuel(host().host, vi.fn())).not.toBeNull();
    setDuelArm('off');
    expect(startDuel(host().host, vi.fn())).toBeNull();
    expect(builtKinds()).toEqual(['throw']);
    duelSeam.lunge = () => ({});
    expect(builtKinds()).toEqual(['throw', 'lunge']);
  });

  it('runs with the boss: his hits, his end, and the live fight', () => {
    setDuelArm('on');
    const seen: string[] = [];
    // This host is only a stub: the packages' own parts have their own tests.
    Object.assign(duelSeam, { shield: null, lunge: null, juice: null, dressing: null });
    duelSeam.returns = () => ({ on: (e) => void seen.push(e.type) });
    duelSeam.window = () => ({});
    const { host: real, boss } = host();
    const duel = startDuel(real, (hp) => void (boss.hp = hp));
    expect(activeDuel()).toBe(duel?.fight);
    duel?.hit(true);
    expect(boss.hp).toBeCloseTo(17.5, 6);
    duel?.update(BEAT.firstRestMs / 1000);
    boss.state = 'defeat';
    duel?.update(0.016);
    duel?.update(0.016);
    expect(seen).toEqual(['hit', 'windup', 'over']);
    duel?.destroy();
    expect(activeDuel()).toBeNull();
  });
});

describe('the fight', () => {
  const world = (more: Partial<DuelWorld> = {}): DuelWorld => ({
    stage: 1,
    maxHp: 18,
    kinds: ['throw'],
    hp: () => 18,
    knockOuts: () => 0,
    slow: () => false,
    rng: () => 0,
    ...more,
  });

  it('tells every part, and a part may report from inside an event', () => {
    const f = new DuelFight(world());
    const seen: DuelEvent['type'][] = [];
    f.setParts([
      { on: (e) => void (e.type === 'flight' && f.answer(1000)) },
      { on: (e) => void seen.push(e.type) },
    ]);
    f.step((BEAT.firstRestMs + 800) / 1000);
    expect(f.state.beat).toBe('returned');
    expect(seen).toEqual(['windup', 'flight', 'returned']);
    f.step(BEAT.returnMs / 1000);
    expect(f.open).toBe(true);
  });

  it('reads the ladder between rounds only', () => {
    let kos = 0;
    const f = new DuelFight(world({ knockOuts: () => kos }));
    f.step(BEAT.firstRestMs / 1000);
    kos = 2;
    f.step(0.1);
    expect(f.plan.warnMs).toBe(1400);
    expect(f.circlePx(true)).toBe(60);
    f.cancel(500);
    expect(f.plan.warnMs).toBe(2380);
    expect(f.circlePx(true)).toBeCloseTo(72, 6);
  });
});
