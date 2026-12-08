import { describe, expect, it } from 'vitest';

import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { rampFor } from '../../src/scenes/show/journeyRamp';
import { ShowMemory } from '../../src/scenes/show/showMemory';
import {
  ACT_BONUS_TICKS,
  FIRST_SHOW_FLOOR,
  actBonus,
  actSizes,
  completeAct,
  floorFor,
  isEased,
  fullBand,
  ACT_DECAY_SCALE,
  ACT_HOLD_MS,
  CROWD_MIN_FACTOR,
  crowdFactor,
  gigForBand,
  meanCharge,
  nextDryStreak,
  nextPlaceId,
  starsForActs,
} from '../../src/scenes/show/showRules';

describe('act sizes', () => {
  it('follows [min(4, n), round(n * 0.6), n]: the Garden is 4, 7, 12', () => {
    expect(actSizes(12)).toEqual([4, 7, 12]);
    expect(actSizes(18)).toEqual([4, 11, 18]);
    expect(actSizes(21)).toEqual([4, 13, 21]);
  });

  it('never shrinks and never exceeds the band, even for a tiny one', () => {
    expect(actSizes(3)).toEqual([3, 3, 3]);
    const [a, b, c] = actSizes(5);
    expect(a).toBeLessThanOrEqual(b);
    expect(b).toBeLessThanOrEqual(c);
  });

  it('every place has a full band of at least a dozen', () => {
    for (const world of WORLD_DEFS) expect(fullBand(world)).toBeGreaterThanOrEqual(12);
  });

  it('an act has its own hold and wind-down, harder act by act, on a plain wall', () => {
    const garden = WORLD_DEFS[0];
    if (!garden) throw new Error('no worlds');
    const gig = gigForBand(garden, 7);
    expect(gig.band).toBe(7);
    expect(gig.feature).toBe(false);
    expect(gig.moving).toBe(0);
    expect(gig.roll).toBe(false);
    expect(gig.holdMs).toBe(ACT_HOLD_MS[0]);
    expect(gigForBand(garden, 12, 2).holdMs).toBe(ACT_HOLD_MS[2]);
    const ramp = rampFor(garden.id).decay;
    expect(gigForBand(garden, 7, 1).decayScale).toBeCloseTo((ACT_DECAY_SCALE[1] ?? 1) * ramp);
    expect(gigForBand(garden, 12, 2).decayScale).toBeCloseTo(
      (ACT_DECAY_SCALE[2] ?? 1) * crowdFactor(12) * ramp,
    );
    expect(crowdFactor(4)).toBe(1);
    expect(crowdFactor(14)).toBe(0.5);
    expect(crowdFactor(100)).toBe(CROWD_MIN_FACTOR);
  });
});

describe('the band', () => {
  it('the mean charge is a plain average, clamped', () => {
    expect(meanCharge([])).toBe(0);
    expect(meanCharge([1, 0, 0.5, 2])).toBeCloseTo((1 + 0 + 0.5 + 1) / 4);
  });
});

describe('the gentle floor and the easing', () => {
  it('a first show stops the bar at the floor during acts 1 and 2 only', () => {
    expect(floorFor(true, 0)).toBe(FIRST_SHOW_FLOOR);
    expect(floorFor(true, 1)).toBe(FIRST_SHOW_FLOOR);
    expect(floorFor(true, 2)).toBe(0);
    expect(floorFor(false, 0)).toBe(0);
  });

  it('running out of water twice running eases the limits; a finish resets it', () => {
    expect(isEased(0)).toBe(false);
    expect(isEased(1)).toBe(false);
    expect(isEased(2)).toBe(true);
    expect(nextDryStreak(1, true)).toBe(2);
    expect(nextDryStreak(2, false)).toBe(0);
  });

  it('the memory counts streaks per place and knows the first show', () => {
    const memory = new ShowMemory();
    expect(memory.firstShow).toBe(true);
    memory.markStarted();
    expect(memory.firstShow).toBe(false);
    memory.record('garden', true);
    memory.record('garden', true);
    memory.record('kitchen', true);
    expect(memory.dryStreak('garden')).toBe(2);
    expect(memory.dryStreak('kitchen')).toBe(1);
    memory.record('garden', false);
    expect(memory.dryStreak('garden')).toBe(0);
  });
});

describe('completing an act', () => {
  it('walks the next act on', () => {
    const outcome = completeAct(0);
    expect(outcome.actsCompleted).toBe(1);
    expect(outcome.finale).toBe(false);
    expect(outcome.nextActIndex).toBe(1);
  });

  it('the third act is the finale', () => {
    const outcome = completeAct(2);
    expect(outcome.finale).toBe(true);
    expect(outcome.nextActIndex).toBeNull();
    expect(outcome.actsCompleted).toBe(3);
  });

  it('pays ticks of a full-speed band times groove and blaster', () => {
    expect(actBonus(4, 4, 2, 3)).toBe(4 * 4 * ACT_BONUS_TICKS * 2 * 3);
  });
});

describe('stars and where play goes next', () => {
  it('stars are acts completed, 0 to 3', () => {
    expect(starsForActs(-1)).toBe(0);
    expect(starsForActs(2)).toBe(2);
    expect(starsForActs(9)).toBe(3);
  });

  it('under three stars replays the same place; three goes on, wrapping at the end', () => {
    const ids = ['garden', 'workshop', 'kitchen'];
    expect(nextPlaceId(ids, 'workshop', 0)).toBe('workshop');
    expect(nextPlaceId(ids, 'workshop', 2)).toBe('workshop');
    expect(nextPlaceId(ids, 'workshop', 3)).toBe('kitchen');
    expect(nextPlaceId(ids, 'kitchen', 3)).toBe('garden');
    expect(nextPlaceId(ids, 'nowhere', 3)).toBe('nowhere');
  });
});
