import { describe, expect, it } from 'vitest';

import { GrannyHealth } from '../../src/scenes/carnival/jeopardy/GrannyHealth';
import { GENTLE, HEALTH, HEART, KNOCK_OUT } from '../../src/scenes/carnival/jeopardy/jeopardy.data';
import {
  arrivalHearts,
  balloonFor,
  coinsCanBeLost,
  gentleFor,
  heartDue,
  hurtsGranny,
  isPhew,
  lineSpeed,
  planBombs,
  tierFor,
  worldBucket,
  worldNumber,
} from '../../src/scenes/carnival/jeopardy/jeopardyRules';
import {
  adEligible,
  koAdResult,
  koCountdownLeft,
  koPressClapper,
  koPressRetry,
  koStart,
  koTick,
} from '../../src/scenes/carnival/jeopardy/knockoutRules';

describe('hearts and mercy: one rule', () => {
  it('starts with three hearts and loses one per hit, with 1.5 s of mercy', () => {
    const h = new GrannyHealth();
    expect(h.hit()).toBe('hit');
    expect(h.hearts).toBe(2);
    expect(h.hit()).toBe('mercy');
    expect(h.hearts).toBe(2);
    h.update(HEALTH.mercyMs);
    expect(h.hit()).toBe('hit');
    h.update(HEALTH.mercyMs);
    expect(h.hit()).toBe('ko');
    expect(h.hearts).toBe(0);
  });
  it('there is no shield: every hit outside mercy takes a heart', () => {
    const h = new GrannyHealth();
    expect('shield' in h).toBe(false);
    expect(h.hit()).toBe('hit');
    expect(h.hearts).toBe(2);
  });
  it('a heart restores one, and a full Granny gets nothing (no shield, no spare)', () => {
    const h = new GrannyHealth(2);
    expect(h.heal()).toBe('heart');
    expect(h.hearts).toBe(3);
    expect(h.heal()).toBe('none');
    expect(h.hearts).toBe(3);
  });
  it('a heart is the only thing ever lost: no coin leaves the counter while hearts are on', () => {
    expect(coinsCanBeLost(true)).toBe(false);
    expect(coinsCanBeLost(false)).toBe(true);
  });
  it('refill gives full hearts, and a gentle slot comes filled', () => {
    const h = new GrannyHealth(1);
    h.refill();
    expect(h.hearts).toBe(3);
    h.growSlot();
    expect([h.hearts, h.max]).toEqual([4, 4]);
    h.growSlot();
    expect(h.max).toBe(4);
  });
  it('a new world tops up to two hearts, never lowers', () => {
    expect(arrivalHearts(1, 3)).toBe(2);
    expect(arrivalHearts(3, 3)).toBe(3);
    expect(arrivalHearts(1, 1)).toBe(1);
  });
});

describe('bombs and the telegraph', () => {
  const launches = [
    { x: 300, y: 100, vx: 0, vy: 300, delayS: 0 },
    { x: 600, y: 100, vx: 0, vy: 300, delayS: 0 },
    { x: 900, y: 100, vx: 0, vy: 300, delayS: 0 },
  ];
  const base = { grannyX: 640, landY: 670, lineY: 430, rng: () => 0.5 };
  it('aims no bomb in world 1, and one in world 2 with at least 1.2 s of warning above the line', () => {
    // World 1's boss aimed nothing before GARDEN BALANCE 2026-12-29; now nothing in phase 0 and one from phase 1.
    expect(
      planBombs(launches, { ...base, tier: tierFor(1, false), phase: 0 }).some((l) => l.aimed),
    ).toBe(false);
    const out = planBombs(launches, { ...base, tier: tierFor(2, false), phase: 1 });
    expect(out.filter((l) => l.aimed)).toHaveLength(1);
    const aimed = out.find((l) => l.aimed) as (typeof out)[number];
    expect(aimed.vy).toBeGreaterThan(0);
    expect((base.lineY - aimed.y) / aimed.vy).toBeGreaterThanOrEqual(1.2 - 1e-6);
  });
  it('lands every unaimed bomb well clear of her', () => {
    const out = planBombs(launches, { ...base, tier: tierFor(1, false), phase: 1 });
    for (const l of out.filter((q) => !q.aimed)) {
      const x = l.x + l.vx * ((base.landY - l.y) / l.vy);
      expect(Math.abs(x - base.grannyX)).toBeGreaterThanOrEqual(190 - 1e-6);
    }
  });
  it('world 1 has no aimed bomb in the first phase; later worlds have two in the last', () => {
    expect(
      planBombs(launches, { ...base, tier: tierFor(1, false), phase: 0 }).some((l) => l.aimed),
    ).toBe(false);
    expect(
      planBombs(launches, { ...base, tier: tierFor(20, false), phase: 2 }).filter((l) => l.aimed),
    ).toHaveLength(2);
  });
  it('never warns for under 0.75 s whatever the world or gentle mode', () => {
    for (const w of [1, 3, 8, 16, 25])
      for (const g of [false, true]) expect(tierFor(w, g).telegraphS).toBeGreaterThanOrEqual(0.75);
  });
  it('gentle mode slows bombs and lengthens the warning', () => {
    expect(tierFor(5, true).speed).toBeLessThan(tierFor(5, false).speed);
    expect(tierFor(5, true).telegraphS).toBeGreaterThan(tierFor(5, false).telegraphS);
    expect(tierFor(5, true).telegraphS).toBeCloseTo(
      tierFor(5, false).telegraphS * GENTLE.telegraph,
    );
  });
  it('only an aimed bomb on her hurts, and it falls fast below the line', () => {
    expect(hurtsGranny(true, 650, 640, 70)).toBe(true);
    expect(hurtsGranny(true, 800, 640, 70)).toBe(false);
    expect(hurtsGranny(false, 640, 640, 70)).toBe(false);
    expect(lineSpeed(true, 500, 430)).toBe(3);
    expect(lineSpeed(true, 300, 430)).toBe(1);
    expect(lineSpeed(false, 500, 430)).toBe(1);
  });
  it('a last-moment save of an aimed bomb is a Phew', () => {
    expect(isPhew(true, 0.3)).toBe(true);
    expect(isPhew(true, 0.9)).toBe(false);
    expect(isPhew(false, 0.1)).toBe(false);
  });
  it('knows its worlds', () => {
    expect(worldNumber('garden')).toBe(1);
    expect(worldBucket(1)).toBe('w1');
    expect(worldBucket(4)).toBe('later');
    expect(worldBucket(20)).toBe('later');
  });
});

describe('the heart rubber band', () => {
  const ask = {
    hearts: 2,
    max: 3,
    sinceSpawnMs: 0,
    sinceLowMs: Infinity,
    spawnedSinceLow: false,
    gentle: false,
    jitter: 0,
  };
  it('none at full health', () => {
    expect(heartDue({ ...ask, hearts: 3, sinceSpawnMs: 1e6 })).toBe(false);
  });
  it('about 35 s at two hearts', () => {
    expect(heartDue({ ...ask, sinceSpawnMs: HEART.midLowMs - 1 })).toBe(false);
    expect(heartDue({ ...ask, sinceSpawnMs: HEART.midLowMs })).toBe(true);
    expect(heartDue({ ...ask, jitter: 1, sinceSpawnMs: HEART.midHighMs - 1 })).toBe(false);
  });
  it('soon after dropping to one, then about every 15 s', () => {
    const low = { ...ask, hearts: 1 };
    expect(heartDue({ ...low, sinceLowMs: HEART.lowFirstMs - 1 })).toBe(false);
    expect(heartDue({ ...low, sinceLowMs: HEART.lowFirstMs })).toBe(true);
    expect(
      heartDue({
        ...low,
        sinceLowMs: 9e4,
        spawnedSinceLow: true,
        sinceSpawnMs: HEART.lowEveryMs - 1,
      }),
    ).toBe(false);
    expect(
      heartDue({ ...low, sinceLowMs: 9e4, spawnedSinceLow: true, sinceSpawnMs: HEART.lowEveryMs }),
    ).toBe(true);
  });
  it('gentle mode brings them sooner', () => {
    expect(
      heartDue({ ...ask, gentle: true, sinceSpawnMs: HEART.midLowMs * GENTLE.intervals }),
    ).toBe(true);
  });
  it('the low-heart balloon is bigger, slower and stays longer', () => {
    const a = balloonFor(2);
    const b = balloonFor(1);
    expect(b.size).toBeGreaterThan(a.size);
    expect(b.speed).toBeLessThan(a.speed);
    expect(b.stay).toBeGreaterThan(a.stay);
  });
});

describe('gentle mode', () => {
  it('comes on after two knock-outs in a world, or one in the first', () => {
    expect(gentleFor({ world: 4, koInWorld: 1, hitTimes: [] }, 0)).toBe(false);
    expect(gentleFor({ world: 4, koInWorld: 2, hitTimes: [] }, 0)).toBe(true);
    expect(gentleFor({ world: 1, koInWorld: 1, hitTimes: [] }, 0)).toBe(true);
  });
  it('comes on after three hits inside twenty seconds', () => {
    expect(gentleFor({ world: 4, koInWorld: 0, hitTimes: [0, 5000, 10000] }, 12000)).toBe(true);
    expect(gentleFor({ world: 4, koInWorld: 0, hitTimes: [0, 5000, 30000] }, 31000)).toBe(false);
  });
});

describe('the knock-out flow', () => {
  it('a splat, then the card, then a retry by itself after five seconds', () => {
    const s = koStart();
    expect(koTick(s, KNOCK_OUT.splatMs)).toBeNull();
    expect(s.phase).toBe('card');
    expect(koTick(s, KNOCK_OUT.autoRetryMs - 1)).toBeNull();
    expect(koCountdownLeft(s)).toBeLessThan(0.01);
    expect(koTick(s, 1)).toBe('retry');
  });
  it('a retry can only be pressed while the card is up', () => {
    const s = koStart();
    expect(koPressRetry(s)).toBe(false);
    koTick(s, KNOCK_OUT.splatMs);
    expect(koPressRetry(s)).toBe(true);
  });
  it('the clapperboard revives only when a video was shown', () => {
    const s = koStart();
    koTick(s, KNOCK_OUT.splatMs);
    expect(koPressClapper(s, true)).toBe(true);
    expect(koTick(s, 99999)).toBeNull();
    expect(koAdResult(s, false)).toBeNull();
    expect(s.phase).toBe('card');
    expect(s.touched).toBe(true);
    expect(koTick(s, 99999)).toBeNull();
    koPressClapper(s, true);
    expect(koAdResult(s, true)).toBe('revive');
    expect(s.phase).toBe('none');
  });
  it('the revive is once a world and waits for a first minute of play', () => {
    expect(adEligible(30_000, false)).toBe(false);
    expect(adEligible(KNOCK_OUT.adAfterRunMs, false)).toBe(true);
    expect(adEligible(KNOCK_OUT.adAfterRunMs, true)).toBe(false);
    const s = koStart();
    koTick(s, KNOCK_OUT.splatMs);
    expect(koPressClapper(s, false)).toBe(false);
  });
  it('costs nothing but the phase: no coin spill is left in the numbers', () => {
    expect('spillShare' in KNOCK_OUT).toBe(false);
  });
});
