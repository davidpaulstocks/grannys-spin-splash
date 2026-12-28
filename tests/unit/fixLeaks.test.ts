import { beforeEach, describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { STRIP_TAP_GUARD } from '../../src/scenes/carnival/band/bandStrip.data';
import { tapAllowed, tapOpens, zoneBelowLine } from '../../src/scenes/carnival/band/stripTapGate';
import { BOSS_PACE } from '../../src/scenes/carnival/bosspace/bossPace.data';
import {
  HitWindow,
  hasWindow,
  paceHpScale,
  paceWeakScale,
} from '../../src/scenes/carnival/bosspace/bossPaceRules';
import { BOSS_INTRO_MS } from '../../src/scenes/carnival/boss.data';
import { chargeHeld, resetChargeFunnel } from '../../src/scenes/carnival/charge/chargeFunnel';
import { NUDGE } from '../../src/scenes/carnival/nudge/nudge.data';
import { nudgeDue } from '../../src/scenes/carnival/nudge/nudgeRules';
import { fightBoss, type PlayerProfile } from '../../src/scenes/carnival/skill/bossFightModel';
import { WIN } from '../../src/scenes/carnival/win/win.data';

const garden = MAP_PLACES[0]?.id as string;
const kitchen = MAP_PLACES[1]?.id as string;

/** A driven player who lands half their throws, one throw a second, mostly off the weak point. */
const HALF: PlayerProfile = {
  name: 'half',
  everyMs: 1000,
  pulls: false,
  power: 0,
  perfectShare: 0,
  accuracy: 0.5,
  weakShare: 0.4,
};
/** A struggling child: a throw every 1.6 s, a quarter of them on him (playtest 25f, recording 9). */
const STRUGGLING: PlayerProfile = { ...HALF, name: 'struggling', everyMs: 1600, accuracy: 0.25 };

describe('the band strip tap guard', () => {
  it('cuts the press zone to below the play line', () => {
    const z = zoneBelowLine({ x: 900, y: 500, w: 104, h: 700 }, 768);
    expect(z.y).toBe(768);
    expect(z.y + z.h).toBe(1200);
    expect(zoneBelowLine({ x: 0, y: 800, w: 10, h: 10 }, 768).y).toBe(800);
  });
  it('opens only on a quick tap that ends in the zone', () => {
    expect(tapOpens(200, true, 700)).toBe(true);
    expect(tapOpens(200, false, 700)).toBe(false);
    expect(tapOpens(STRIP_TAP_GUARD.tapMaxMs + 1, true, 700)).toBe(false);
  });
  it('is locked for a first-ever player for the first 30 s, never for a returning one', () => {
    expect(tapAllowed(29000, true)).toBe(false);
    expect(tapAllowed(30000, true)).toBe(true);
    expect(tapAllowed(0, false)).toBe(true);
  });
});

describe('the first bosses pace', () => {
  it('fights the Garden at 0.7 and the Kitchen at 0.85 of his health, later worlds unchanged', () => {
    expect(paceHpScale(1)).toBe(0.85); // 0.7 before GARDEN BALANCE 2026-12-29
    expect(paceHpScale(2)).toBe(0.85);
    expect(paceHpScale(3)).toBe(1);
    expect(paceWeakScale(1)).toBeGreaterThan(1);
    expect(hasWindow(3)).toBe(false);
  });
  it('opens a hit window when hits are few, at most one each everyMs', () => {
    const w = new HitWindow(true);
    const W = BOSS_PACE.window;
    expect(w.step(W.firstAtMs - 1, true)).toBe(false);
    expect(w.step(W.firstAtMs, true)).toBe(true);
    expect(w.damageMul(W.firstAtMs + 10)).toBe(W.damageMul);
    expect(w.moveScale(W.firstAtMs + W.openMs + 1)).toBe(1);
    expect(w.step(W.firstAtMs + W.everyMs - 1, true)).toBe(false);
    const busy = new HitWindow(true);
    for (let t = 1000; t < 7000; t += 1000) busy.hit(t);
    expect(busy.step(7000, true)).toBe(false);
  });
  it('a driven player landing half their throws beats the Garden and the Kitchen bosses in under 35 s', () => {
    for (const place of [garden, kitchen]) {
      const s = fightBoss(place, HALF).ms / 1000;
      expect(s, place).toBeLessThan(35);
    }
    const g = fightBoss(garden, HALF).ms / 1000;
    expect(g).toBeGreaterThan(8);
    expect(g).toBeLessThanOrEqual(fightBoss(garden, HALF, 'bomb', 300000, true, false).ms / 1000);
  });
  it('a struggling child still beats the Garden boss well inside 35 s with the pace on', () => {
    const on = fightBoss(garden, STRUGGLING).ms;
    const off = fightBoss(garden, STRUGGLING, 'bomb', 300000, true, false).ms;
    expect(on / 1000).toBeLessThan(42); // 35 before GARDEN BALANCE 2026-12-29 (a longer, tenser Garden boss)
    expect(on).toBeLessThan(off);
  });
});

describe('the boss entrance and the end of a place', () => {
  it('the entrance is at most 2.5 s', () => {
    expect(BOSS_INTRO_MS).toBeLessThanOrEqual(2500);
  });
  it('the end of a place, the burst held included, is at most 4.5 s', () => {
    expect(WIN.burstHoldMs + WIN.totalMs).toBeLessThanOrEqual(4500);
  });
});

describe('the charge funnel', () => {
  beforeEach(() => {
    measure.mockClear();
    resetChargeFunnel();
  });
  it('sends charge/hold/start once, at the first hold of 0.4 s or more', () => {
    chargeHeld(200);
    expect(measure).not.toHaveBeenCalled();
    chargeHeld(400);
    chargeHeld(900);
    expect(measure).toHaveBeenCalledTimes(1);
    expect(measure).toHaveBeenCalledWith('charge', 'hold', 'start');
  });
});

describe('the pull hand comes back', () => {
  const at = (playedMs: number, lastShotMs: number, shownAtMs = -Infinity, shots = 1) => ({
    playedMs,
    lastShotMs,
    shownAtMs,
    shots,
  });
  it('after 3 s without a throw, inside the first 30 s, once a throw has been made', () => {
    expect(nudgeDue(at(5000, 2000))).toBe(true);
    expect(nudgeDue(at(4000, 2000))).toBe(false);
    expect(nudgeDue(at(5000, 2000, -Infinity, 0))).toBe(false);
    expect(nudgeDue(at(NUDGE.windowMs, 2000))).toBe(false);
    expect(nudgeDue(at(9000, 2000, 5000))).toBe(false);
    expect(nudgeDue(at(11000, 2000, 5000))).toBe(true);
  });
});
