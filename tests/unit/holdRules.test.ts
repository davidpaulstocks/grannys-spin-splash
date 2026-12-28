import { afterEach, describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));

import { gentleFor, keepsLastHeart } from '../../src/scenes/carnival/jeopardy/jeopardyRules';
import { KEEP_LAST_HEART_UP_TO, KNOCK_OUT } from '../../src/scenes/carnival/jeopardy/jeopardy.data';
import { autoRetryMs, koStart, koTick } from '../../src/scenes/carnival/jeopardy/knockoutRules';
import {
  HOLD_ALIVE_MARKS_S,
  HOLD_TIERS,
  KO_RETRY_MS,
  MIN_WARNING_S,
  PACE,
  type HoldTier,
} from '../../src/scenes/carnival/hold/hold.data';
import { holdArm } from '../../src/scenes/carnival/hold/holdArm';
import {
  HOLD_EVENTS,
  holdAlive,
  holdEvent,
  resetHoldFunnel,
} from '../../src/scenes/carnival/hold/holdFunnel';
import {
  canDive,
  dealHold,
  diveWarning,
  divesAllowed,
  holdTier,
  mayDive,
  resolveHoldArm,
  simulateHold,
  stepPace,
  type HoldView,
} from '../../src/scenes/carnival/hold/holdRules';
import { holdOn, resetHoldState, setHoldArm } from '../../src/scenes/carnival/hold/holdState';
import { seeded } from '../../src/scenes/carnival/shooters/shooterRules';
import { COMPETENT } from '../../src/scenes/carnival/shooters/shooters.data';
import type { TargetKind } from '../../src/scenes/carnival/targets.data';
import { deviceClass, EnvMarks, SOUND_AFTER_PRESS_MS } from '../../src/systems/funnelEnv';

afterEach(() => {
  resetHoldState();
  resetHoldFunnel();
  measure.mockClear();
  window.history.replaceState({}, '', '/');
});

const plain = { kind: 'plain' as TargetKind, boss: false, hosted: false, setPiece: false };
const view: HoldView = {
  world: 1,
  wave: 2,
  newcomer: true,
  sessionS: 20,
  placeS: 20,
  inWaves: true,
  bossNear: false,
  stageHeld: false,
  held: false,
  playing: true,
};

describe('who may dive', () => {
  it('only the ordinary kinds', () => {
    const kinds: TargetKind[] = ['plain', 'baddie', 'thief', 'treat', 'blocker', 'giant', 'singer'];
    expect(kinds.filter((kind) => canDive({ ...plain, kind }))).toEqual([
      'plain',
      'baddie',
      'thief',
    ]);
  });
  it('never a boss, one riding an instrument, or a set piece', () => {
    expect(canDive({ ...plain, boss: true })).toBe(false);
    expect(canDive({ ...plain, hosted: true })).toBe(false);
    expect(canDive({ ...plain, setPiece: true })).toBe(false);
  });
});

describe('when dives may begin', () => {
  const garden = holdTier(1);
  it('not before 16 s of the session in the Garden, nor in a newcomer first wave', () => {
    expect(divesAllowed(view, garden)).toBe(true);
    expect(divesAllowed({ ...view, sessionS: 15.9 }, garden)).toBe(false);
    expect(divesAllowed({ ...view, wave: 1 }, garden)).toBe(false);
    expect(divesAllowed({ ...view, wave: 1, newcomer: false }, garden)).toBe(true);
  });
  it('not in the first 4 s of a later place', () => {
    const v = { ...view, world: 2, wave: 1 };
    expect(divesAllowed({ ...v, placeS: 3.9 }, holdTier(2))).toBe(false);
    expect(divesAllowed({ ...v, placeS: 4 }, holdTier(2))).toBe(true);
  });
  it('never near a boss, on a held stage, while held, outside the waves or out of play', () => {
    for (const off of [
      { bossNear: true },
      { stageHeld: true },
      { held: true },
      { inWaves: false },
      { playing: false },
    ])
      expect(divesAllowed({ ...view, ...off }, garden)).toBe(false);
  });
});

describe('the budget', () => {
  const t = holdTier(2);
  const sure = () => 0;
  it('holds the number in the air, the gap and the share', () => {
    expect(mayDive({ inAir: t.maxInAir, lastS: -1e9 }, 0, t, 1, sure)).toBe(false);
    expect(mayDive({ inAir: 0, lastS: 0 }, t.gapS - 0.01, t, 1, sure)).toBe(false);
    expect(mayDive({ inAir: 0, lastS: 0 }, t.gapS, t, 1, sure)).toBe(true);
    expect(mayDive({ inAir: 0, lastS: -1e9 }, 0, t, 1, () => t.share + 0.01)).toBe(false);
  });
  it('a faster pace shortens the gap and raises the share, to one at most', () => {
    expect(mayDive({ inAir: 0, lastS: 0 }, t.gapS / 1.5, t, 1.6, sure)).toBe(true);
    expect(mayDive({ inAir: 0, lastS: -1e9 }, 0, t, 1.6, () => 0.99)).toBe(true);
  });
  it('gets harder along the journey', () => {
    for (let i = 1; i < HOLD_TIERS.length; i++) {
      const a = HOLD_TIERS[i - 1] as HoldTier;
      const b = HOLD_TIERS[i] as HoldTier;
      expect(b.maxInAir).toBeGreaterThanOrEqual(a.maxInAir);
      expect(b.gapS).toBeLessThanOrEqual(a.gapS);
      expect(b.flightS).toBeLessThanOrEqual(a.flightS);
      expect(b.share).toBeGreaterThanOrEqual(a.share);
    }
  });
});

describe('the pace and the warning', () => {
  it('rises for a clean wave, falls for a heart, stays in its limits and restarts lower', () => {
    expect(stepPace(1, 'clean')).toBeCloseTo(1.06);
    expect(stepPace(1, 'heart')).toBeCloseTo(PACE.min);
    let p = stepPace(1, 'clean');
    for (let i = 0; i < 40; i++) p = stepPace(p, 'clean');
    expect(p).toBe(PACE.max);
    for (let i = 0; i < 40; i++) p = stepPace(p, 'heart');
    expect(p).toBe(PACE.min);
    expect(stepPace(1.5, 'restart')).toBe(0.9);
  });
  it('never warns for less than the floor, at any tier and pace', () => {
    for (const t of HOLD_TIERS)
      for (const p of [PACE.min, 1, PACE.max])
        expect(diveWarning(t.flightS, p)).toBeGreaterThanOrEqual(MIN_WARNING_S);
  });
});

describe('the balance model', () => {
  it('a slack player loses more hearts than a competent one, and later worlds cost more', () => {
    const run = (world: number, hitRate: number): number =>
      simulateHold(holdTier(world), 1, { ...COMPETENT, hitRate }, 0.8, 600, seeded(7)).hearts;
    expect(run(1, 0.35)).toBeGreaterThan(run(1, 0.6));
    expect(run(2, 0.6)).toBeGreaterThan(run(1, 0.6));
  });
});

describe('the arm', () => {
  it('kill switch, then the link, then the deal', () => {
    const never = (): never => {
      throw new Error('dealt');
    };
    expect(resolveHoldArm(false, 'on', never)).toBe('off');
    expect(resolveHoldArm(true, 'on', never)).toBe('on');
    expect(resolveHoldArm(true, 'off', never)).toBe('off');
    expect(resolveHoldArm(true, undefined, () => 'on')).toBe('on');
  });
  it('deals half and half', () => {
    const rng = seeded(3);
    let on = 0;
    for (let i = 0; i < 10000; i++) if (dealHold(rng) === 'on') on++;
    expect(on / 10000).toBeGreaterThan(0.48);
    expect(on / 10000).toBeLessThan(0.52);
  });
  it('is forced by the link and kept for the session; holdOn is false until dealt', () => {
    expect(holdOn()).toBe(false);
    window.history.replaceState({}, '', '/?arm=hold:on');
    expect(holdArm()).toBe('on');
    window.history.replaceState({}, '', '/?arm=hold:off');
    expect(holdArm()).toBe('on');
    expect(holdOn()).toBe(true);
    resetHoldState();
    expect(holdArm()).toBe('off');
    expect(holdOn()).toBe(false);
  });
});

describe('what the arm changes in the jeopardy', () => {
  const history = { world: 1, koInWorld: 3, hitTimes: [0, 1, 2] };
  it('off: the first world keeps the last heart, gentle mode comes, the card waits five seconds', () => {
    setHoldArm('off');
    expect(keepsLastHeart(1, 1)).toBe(KEEP_LAST_HEART_UP_TO >= 1); // false since GARDEN BALANCE 2026-12-29
    expect(gentleFor(history, 10)).toBe(true);
    expect(autoRetryMs()).toBe(KNOCK_OUT.autoRetryMs);
  });
  it('on: neither, and the retry presses itself sooner', () => {
    setHoldArm('on');
    expect(keepsLastHeart(1, 1)).toBe(false);
    expect(gentleFor(history, 10)).toBe(false);
    const s = koStart();
    koTick(s, KNOCK_OUT.splatMs);
    expect(koTick(s, KO_RETRY_MS - 1)).toBeNull();
    expect(koTick(s, 1)).toBe('retry');
  });
});

describe('the events', () => {
  it('twelve names, each once', () => {
    for (let n = 0; n < 2; n++) {
      for (const arm of ['on', 'off'] as const)
        for (const s of HOLD_ALIVE_MARKS_S) holdAlive(arm, s);
      for (const e of HOLD_EVENTS) holdEvent(e);
    }
    expect(measure).toHaveBeenCalledTimes(12);
  });
  it('the session facts go once, the sound a second after the first press', () => {
    const env = new EnvMarks();
    const audio = (): string => 'running';
    env.frame(5000, audio);
    env.frame(5000, audio);
    const names = (): string[] => measure.mock.calls.map((c) => c.slice(0, 2).join('/'));
    expect(names()).toEqual(['env/orient', 'env/device']);
    env.press();
    env.frame(SOUND_AFTER_PRESS_MS - 1, audio);
    expect(names()).toHaveLength(2);
    env.frame(1, audio);
    env.frame(1000, audio);
    expect(measure.mock.calls[2]).toEqual(['env', 'sound', 'on']);
    expect(measure).toHaveBeenCalledTimes(3);
  });
  it('sorts phones, tablets and desktops', () => {
    expect(deviceClass({ touch: true, shortSidePx: 414 })).toBe('phone');
    expect(deviceClass({ touch: true, shortSidePx: 768 })).toBe('tablet');
    expect(deviceClass({ touch: false, shortSidePx: 720 })).toBe('desktop');
  });
});
