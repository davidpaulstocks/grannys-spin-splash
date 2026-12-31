/** The duel's gold thing: its flight to the millisecond, the aim that meets it, its way back, and one question at a time (docs/BOSS_DUEL_ASSESSMENT_2026-12-31.md, D1). */
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/scenes/carnival/ammo/ammoSound', () => ({
  playRecipe: () => undefined,
  playThrow: () => undefined,
}));

import type { FlightSpec } from '../../src/scenes/carnival/ammo/ammo.types';
import { flightAt } from '../../src/scenes/carnival/ammo/ammoRules';
import type { Missile, MissileDress } from '../../src/scenes/carnival/ammo/missileSlot';
import type { BossMissiles } from '../../src/scenes/carnival/BossMissiles';
import { boltSkips } from '../../src/scenes/carnival/controls/boltFilter';
import { prizeAt } from '../../src/scenes/carnival/controls/aimRules';
import { aimsAtStage, pressBeginsSling } from '../../src/scenes/carnival/controls/mouseRules';
import type { Hittable } from '../../src/scenes/carnival/controls/fire.types';
import { DuelFight } from '../../src/scenes/carnival/duel/DuelFight';
import type { DuelEvent } from '../../src/scenes/carnival/duel/duel.types';
import {
  goldThing,
  hitGold,
  isGoldThing,
  setGoldThing,
} from '../../src/scenes/carnival/duel/goldLive';
import type { GoldRim } from '../../src/scenes/carnival/duel/goldRim';
import { Returnable } from '../../src/scenes/carnival/duel/Returnable';
import {
  backAt,
  goldAfter,
  goldFlight,
  meetGold,
  rimBeat,
  wholeS,
} from '../../src/scenes/carnival/duel/returnRules';
import { forceFinger } from '../../src/scenes/carnival/touchfix/touchState';

const BOX = { left: 0, right: 720, top: 96, lineY: 800, bottom: 1280 };
const HAND = { x: 300, y: 320 };
const HANDS = { x: 360, y: 1160 };
const FRAME = 1 / 60;

afterEach(() => {
  setGoldThing(null);
  forceFinger(null);
});

describe('the flight', () => {
  it.each([900, 1000, 1100, 1400, 2100])('lands in exactly %i ms on her hands', (ms) => {
    const f = goldFlight(HAND, HANDS, ms, BOX);
    expect(wholeS(f)).toBeCloseTo(ms / 1000, 9);
    const end = flightAt(f, 'straight', wholeS(f));
    expect(end.done).toBe(true);
    expect(end).toMatchObject(HANDS);
    expect(flightAt(f, 'straight', wholeS(f) - 0.02).done).toBe(false);
  });

  it('stays above the play line until its last stretch, and is a straight line', () => {
    const f = goldFlight(HAND, HANDS, 1400, BOX);
    for (let t = 0; t < 1.1; t += 0.05) expect(goldAfter(f, t, 0).y).toBeLessThan(BOX.lineY);
    const p = goldAfter(f, 0.5, 0);
    expect((p.x - HAND.x) / (p.y - HAND.y)).toBeCloseTo((HANDS.x - HAND.x) / (HANDS.y - HAND.y), 6);
  });
});

describe('the aim', () => {
  it('meets it: the bomb and the thing are there together', () => {
    const f = goldFlight(HAND, HANDS, 1400, BOX);
    const origin = { x: 360, y: 1100 };
    const secs = (d: number): number => 0.25 + d / 2000;
    for (const t of [0, 0.3, 0.6]) {
      const at = meetGold(f, t, origin, secs);
      const then = goldAfter(f, t, secs(Math.hypot(at.x - origin.x, at.y - origin.y)));
      expect(Math.hypot(then.x - at.x, then.y - at.y)).toBeLessThan(6);
    }
  });
});

describe('the way back', () => {
  const face = { x: 420, y: 260 };
  it.each([0.3, 1.0, 1.35])('from where it was hit (%f s out) into his face', (t) => {
    const f = goldFlight(HAND, HANDS, 1400, BOX);
    const hit = goldAfter(f, t, 0);
    expect(backAt(f, t, 0, face)).toEqual(hit);
    expect(backAt(f, t, 1, face).x).toBeCloseTo(face.x, 6);
    expect(backAt(f, t, 1, face).y).toBeCloseTo(face.y, 6);
    let was = hit.y;
    for (let k = 0.1; k <= 1; k += 0.1) {
      const y = backAt(f, t, k, face).y;
      expect(y).toBeLessThan(was);
      was = y;
    }
  });
});

it('the rim beats faster as it nears', () => {
  const step = (left: number): number => rimBeat(0, left, 1400, 0.01).phase;
  expect(step(100)).toBeGreaterThan(step(700));
  expect(step(700)).toBeGreaterThan(step(1400));
});

/** The real duel and the real thing over a pool with one missile in it. */
function rig(o: { finger?: boolean } = {}): {
  fight: DuelFight;
  thing: Returnable;
  seen: DuelEvent[];
  live: () => number;
  hearts: () => number;
  slide: (x: number) => void;
  landedX: () => number;
  frame: () => void;
} {
  forceFinger(o.finger ?? true);
  const seen: DuelEvent[] = [];
  const list: Missile[] = [];
  let hearts = 0;
  const pool = {
    launchDressed: (flight: FlightSpec, dress: MissileDress): Missile => {
      const m = {
        id: 100000 + list.length,
        on: true,
        ...flight.from,
        sizePx: 100,
        t: 0,
        flight,
        dress,
      } as unknown as Missile;
      list.push(m);
      return m;
    },
    remove: (m: Missile) => {
      m.on = false;
      const d = m.dress;
      m.dress = null;
      d?.gone();
    },
  };
  const rim = { start: () => 0, beat: () => 0, show: () => 0, hide: () => 0 };
  const fight = new DuelFight({
    stage: 1,
    maxHp: 18,
    kinds: ['throw'],
    hp: () => 18,
    knockOuts: () => 0,
    slow: () => false,
    rng: () => 0,
  });
  const at = { hands: HANDS, landedX: NaN };
  const thing = new Returnable(pool as unknown as BossMissiles, fight, rim as unknown as GoldRim);
  fight.setParts([
    {
      on: (e) => {
        seen.push(e);
        if (e.type === 'flight') thing.throwIt(HAND, () => at.hands, e.ms, BOX);
        else if (e.type === 'returned') thing.take(e.ms, e.perfect);
        else if (e.type === 'landed' || e.type === 'cancel') thing.drop();
      },
      update: (dt) => thing.on && thing.update(dt, fight.goldLeftMs),
    },
  ]);
  const frame = (): void => {
    fight.step(FRAME);
    fight.updateParts(FRAME);
    for (const m of list) {
      if (!m.on) continue;
      m.t += FRAME;
      Object.assign(m, goldAfter(m.flight, m.t, 0));
      if (!flightAt(m.flight, 'straight', m.t).done) continue;
      const d = m.dress;
      pool.remove(m);
      hearts++;
      at.landedX = m.x;
      d?.landed();
    }
  };
  return {
    fight,
    thing,
    seen,
    /** The launcher slides. */
    slide: (x: number) => (at.hands = { ...HANDS, x }),
    live: () => list.filter((m) => m.on).length,
    hearts: () => hearts,
    landedX: () => at.landedX,
    frame,
  };
}
const count = (seen: DuelEvent[], type: DuelEvent['type']): number =>
  seen.filter((e) => e.type === type).length;

describe('one gold thing', () => {
  it('unanswered: it lands on time, one landing and one heart a throw, never two in the air', () => {
    const r = rig();
    for (let i = 0; i < 60 * 60; i++) {
      r.frame();
      expect(r.live()).toBeLessThanOrEqual(1);
      expect(r.live() === 1).toBe(goldThing() !== null);
    }
    expect(count(r.seen, 'flight')).toBeGreaterThan(5);
    expect(Math.abs(count(r.seen, 'flight') - r.hearts())).toBeLessThanOrEqual(1);
    expect(count(r.seen, 'landed')).toBe(r.hearts());
    expect(r.seen.some((e) => e.type === 'landed' && e.stalled)).toBe(false);
  });

  const until = (r: ReturnType<typeof rig>, ok: () => boolean): void => {
    for (let i = 0; i < 1000 && !ok(); i++) r.frame();
    expect(ok()).toBe(true);
  };

  it('hit early it goes back plain; hit in the last 0.4 s, perfect; no heart either way', () => {
    for (const [left, perfect] of [
      [900, false],
      [300, true],
    ] as const) {
      const r = rig();
      until(r, () => r.thing.on && r.fight.goldLeftMs < left);
      expect(hitGold(r.thing.id)).toBe(true);
      expect(r.seen.at(-1)).toMatchObject({ type: 'returned', perfect });
      expect(goldThing()).toBeNull();
      expect(r.hearts()).toBe(0);
    }
  });

  it('is a 60 px circle for a finger and a prize for the aim; no bolt flies over it but one meant for the cage', () => {
    const r = rig();
    until(r, () => r.thing.on);
    r.frame();
    const e = r.thing.aim({ x: 360, y: 1100 }, () => 0.3);
    expect(e.t.r).toBe(60);
    expect(prizeAt(e.t.x, e.t.y, [e])).toBe(e);
    const h = { id: r.thing.id, kind: 'missile', x: 0, y: 0, r: 60, ref: null } as Hittable;
    expect(isGoldThing(h.id)).toBe(true);
    expect(boltSkips({ cageOnly: false, onlyId: 7, over: null, high: true, left: 900 }, h)).toBe(
      false,
    );
    expect(boltSkips({ cageOnly: true, onlyId: undefined, over: null }, h)).toBe(true);
    expect(
      boltSkips({ cageOnly: false, onlyId: undefined, over: null, high: true }, { ...h, id: 5 }),
    ).toBe(true);
  });

  it('comes down on her hands though the launcher has slid since it was thrown', () => {
    const r = rig();
    until(r, () => r.thing.on);
    r.slide(HANDS.x + 190);
    until(r, () => r.hearts() === 1);
    expect(Math.abs(r.landedX() - (HANDS.x + 190))).toBeLessThan(5);
  });

  it('a press on it is a throw at it, even over the launcher', () => {
    const r = rig({ finger: false });
    const muzzle = { x: 360, y: 700 };
    const near = { x: 330, y: 700 };
    expect(pressBeginsSling(false, near, muzzle)).toBe(true);
    expect(aimsAtStage(near, muzzle)).toBe(false);
    until(r, () => r.thing.on && Math.abs(r.thing.spot().y - 700) < 15);
    expect(pressBeginsSling(false, near, muzzle)).toBe(false);
    expect(aimsAtStage(near, muzzle)).toBe(true);
    expect(pressBeginsSling(true, near, muzzle)).toBe(true);
  });

  it('a retry clears it with nothing lost', () => {
    const r = rig();
    until(r, () => r.thing.on);
    r.fight.cancel(1000);
    expect(goldThing()).toBeNull();
    expect(r.live()).toBe(0);
    expect(r.hearts()).toBe(0);
  });
});
