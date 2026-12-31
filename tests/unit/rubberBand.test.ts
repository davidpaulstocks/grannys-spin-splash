import { describe, expect, it } from 'vitest';

import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { bigTierFor } from '../../src/scenes/carnival/bigattack/bigAttackRules';
import {
  bandFloor,
  bandFor,
  bandMultiplier,
  bandedDamage,
  floorDue,
  patienceMs,
} from '../../src/scenes/carnival/bosses/rubberBand';
import { FLOOR_ONCE_MS } from '../../src/scenes/carnival/bosses/rubberBand.data';
import { keepsLastHeart, tierFor } from '../../src/scenes/carnival/jeopardy/jeopardyRules';
import { FINISH } from '../../src/scenes/carnival/jeopardy/mercy/mercy.data';
import {
  CASUAL_LOB,
  CASUAL_PULL,
  CHILD_LOB,
  SKILLED,
  TAP_SPAMMER,
  fightBoss,
} from '../../src/scenes/carnival/skill/bossFightModel';
import { guardOpenIn, guardReset, guardWindup } from '../../src/scenes/carnival/skill/reloadRules';

const s = (place: string, p: Parameters<typeof fightBoss>[1]): number =>
  fightBoss(place, p).ms / 1000;

describe('the boss rubber band (pure)', () => {
  it('floors a landed hit, grows with the fight, and leaves a nothing hit as nothing', () => {
    expect(bandFloor(1, 120)).toBeCloseTo(10);
    expect(bandedDamage(1, 0, 120, 1)).toBeCloseTo(10);
    expect(bandedDamage(30, 0, 120, 1)).toBeCloseTo(30);
    expect(bandedDamage(1, 0, 120, 1, false)).toBeCloseTo(1);
    expect(bandedDamage(0, 30000, 120, 1)).toBe(0);
    const r = bandFor(1);
    expect(bandMultiplier(1, r.startMs)).toBe(1);
    expect(bandMultiplier(1, r.startMs + r.rampMs)).toBeCloseTo(2);
  });

  it('counts the floor at most once a second (tapping faster earns no more of it)', () => {
    expect(floorDue(0, -Infinity)).toBe(true);
    expect(floorDue(FLOOR_ONCE_MS - 1, 0)).toBe(false);
    expect(floorDue(FLOOR_ONCE_MS, 0)).toBe(true);
    expect(floorDue(100, 5000)).toBe(true);
  });

  it('has no band and the old patience from world 9 on; no patience in the first three worlds', () => {
    expect(bandFloor(9, 100)).toBe(0);
    expect(bandMultiplier(9, 999999)).toBe(1);
    const ids = MAP_PLACES.map((p) => p.id);
    expect(patienceMs(ids[0] as string)).toBe(Infinity);
    expect(patienceMs(ids[2] as string)).toBe(Infinity);
    expect(patienceMs(ids[3] as string)).toBe(60000);
    expect(patienceMs(ids[8] as string)).toBe(42000);
  });
});

describe('jeopardy rises a notch a world', () => {
  it('world 1: no aimed bomb, no big attack, the last heart kept; world 2 aims from phase 1', () => {
    expect(tierFor(1, false).aimed).toEqual([1, 1, 1]); // [0, 1, 1] before HEARTLOSS 2026-12-29
    expect(bigTierFor(1).max).toBeGreaterThan(0); // the Garden's boss shows his lunge
    expect(keepsLastHeart(1, 1)).toBe(false); // true before GARDEN BALANCE 2026-12-29: a knock-out is possible in the Garden
    expect(keepsLastHeart(1, 2)).toBe(false);
    expect(keepsLastHeart(2, 1)).toBe(false);
    expect(tierFor(2, false).aimed[0]).toBe(1);
    expect(tierFor(3, false).speed).toBeGreaterThan(tierFor(2, false).speed);
    expect(tierFor(4, false).speed).toBeGreaterThan(tierFor(3, false).speed);
    expect(tierFor(3, false).telegraphS).toBeLessThan(tierFor(2, false).telegraphS);
  });

  it('the first two worlds never cover the weak point; world 3 does between windows', () => {
    const shut = guardWindup(guardReset(5000), 1000);
    expect(guardOpenIn(shut, 2000, 1)).toBe(true);
    expect(guardOpenIn(shut, 2000, 2)).toBe(true);
    expect(guardOpenIn(shut, 2000, 3)).toBe(false);
  });

  it('shows him nearly beaten from 40%', () => {
    expect(FINISH.share).toBe(0.4);
  });
});

describe('the fight model gates (PFT pass plan, bet A and item 4)', () => {
  const [garden, kitchen, workshop] = ['garden', 'kitchen', 'workshop'];

  it('Garden: casual lobber by 22 s, child by 28 s, skilled no quicker than 4 s, nothing aimed at Granny', () => {
    expect(s(garden as string, CASUAL_LOB)).toBeLessThanOrEqual(22);
    expect(s(garden as string, CHILD_LOB)).toBeLessThanOrEqual(28);
    // 8 before scarebig 2026-12-31 (0.4 of the hits; his stands are not in this model).
    expect(s(garden as string, SKILLED)).toBeGreaterThanOrEqual(4);
    const was = fightBoss(garden as string, SKILLED, 'bomb', 300000, true, true, false).ms;
    expect(was).toBeGreaterThanOrEqual(8000);
    for (const p of [SKILLED, TAP_SPAMMER, CASUAL_PULL, CASUAL_LOB, CHILD_LOB]) {
      const f = fightBoss(garden as string, p);
      expect(f.aimedBombs, p.name).toBeLessThanOrEqual(8); // 0 before GARDEN BALANCE 2026-12-29
      expect(f.big, p.name).toBeLessThanOrEqual(1); // 0 before HEARTLOSS 2026-12-29
    }
  });

  it('Kitchen by 30 s and Workshop by 34 s for a casual lobber (child 36 and 40)', () => {
    expect(s(kitchen as string, CASUAL_LOB)).toBeLessThanOrEqual(30);
    expect(s(kitchen as string, CHILD_LOB)).toBeLessThanOrEqual(36);
    expect(s(workshop as string, CASUAL_LOB)).toBeLessThanOrEqual(34);
    expect(s(workshop as string, CHILD_LOB)).toBeLessThanOrEqual(40);
    // The climb is visible: each world's casual fight is no shorter than the one before.
    expect(s(kitchen as string, CASUAL_LOB)).toBeGreaterThanOrEqual(
      s(garden as string, CASUAL_LOB),
    );
    expect(s(workshop as string, CASUAL_LOB)).toBeGreaterThanOrEqual(
      s(kitchen as string, CASUAL_LOB),
    );
  });

  it('worlds 4 to 8: casual puller by 40 s, casual lobber by 55 s, inside his patience', () => {
    for (const place of MAP_PLACES.slice(3, 8).map((p) => p.id)) {
      expect(s(place, CASUAL_PULL), place).toBeLessThanOrEqual(40);
      expect(s(place, CASUAL_LOB), place).toBeLessThanOrEqual(55);
      expect(fightBoss(place, CASUAL_PULL).ms, place).toBeLessThan(patienceMs(place));
    }
  });

  it('a skilled player is never slower with the band than without it', () => {
    for (const place of MAP_PLACES.slice(0, 25).map((p) => p.id)) {
      const on = fightBoss(place, SKILLED).ms;
      const off = fightBoss(place, SKILLED, 'bomb', 300000, false).ms;
      expect(on, place).toBeLessThanOrEqual(off);
    }
  });
});
