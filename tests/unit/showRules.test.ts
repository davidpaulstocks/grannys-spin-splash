import { describe, expect, it } from 'vitest';

import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { ShowMemory } from '../../src/scenes/show/showMemory';
import {
  ACT_BONUS_TICKS,
  ACT_WETNESS_BONUS,
  DRAIN,
  EASED_DRAIN_SCALE,
  FIRST_SHOW_FLOOR,
  GAIN,
  COOL_START_S,
  HEAT_RAMP_S,
  WETNESS_MAX,
  actBonus,
  actSizes,
  completeAct,
  drainScaleFor,
  floorFor,
  fullBand,
  ACT_DECAY_SCALE,
  ACT_HOLD_MS,
  CROWD_MIN_FACTOR,
  crowdFactor,
  gigForBand,
  heat,
  meanCharge,
  nextDryStreak,
  nextPlaceId,
  starsForActs,
  stepWetness,
  wetnessRate,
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
    expect(gigForBand(garden, 12, 2).holdMs).toBe(1000);
    expect(gigForBand(garden, 7, 1).decayScale).toBe(ACT_DECAY_SCALE[1]);
    expect(gigForBand(garden, 12, 2).decayScale).toBeCloseTo(
      (ACT_DECAY_SCALE[2] ?? 1) * crowdFactor(12),
    );
    expect(crowdFactor(4)).toBe(1);
    expect(crowdFactor(14)).toBe(0.5);
    expect(crowdFactor(100)).toBe(CROWD_MIN_FACTOR);
  });
});

describe('wetness', () => {
  it('rises above half charge and falls below it, as the plan gives', () => {
    expect(wetnessRate(1, COOL_START_S)).toBeCloseTo(GAIN * 0.5);
    expect(wetnessRate(0.5, COOL_START_S)).toBe(0);
    expect(wetnessRate(0, COOL_START_S)).toBeCloseTo(-DRAIN * 0.5);
  });

  it('the sun is hotter the longer an act takes', () => {
    expect(heat(0)).toBe(0);
    expect(heat(COOL_START_S / 2)).toBeCloseTo(0.5);
    expect(heat(COOL_START_S)).toBe(1);
    expect(heat(COOL_START_S + HEAT_RAMP_S)).toBe(2);
    expect(wetnessRate(0, COOL_START_S + HEAT_RAMP_S)).toBeCloseTo(-DRAIN * 0.5 * 2);
  });

  it('a gentler drain scales only the loss', () => {
    expect(wetnessRate(0, COOL_START_S, EASED_DRAIN_SCALE)).toBeCloseTo(
      -DRAIN * 0.5 * EASED_DRAIN_SCALE,
    );
    expect(wetnessRate(1, COOL_START_S, EASED_DRAIN_SCALE)).toBeCloseTo(GAIN * 0.5);
  });

  it('steps with time, capped at the top and held at the floor', () => {
    expect(
      stepWetness({ wetness: 0.5, mean: 1, actSeconds: COOL_START_S, dtSeconds: 1 }),
    ).toBeCloseTo(0.5 + GAIN * 0.5);
    expect(stepWetness({ wetness: 0.99, mean: 1, actSeconds: COOL_START_S, dtSeconds: 10 })).toBe(
      WETNESS_MAX,
    );
    expect(stepWetness({ wetness: 0.05, mean: 0, actSeconds: COOL_START_S, dtSeconds: 10 })).toBe(
      0,
    );
    expect(
      stepWetness({
        wetness: 0.05,
        mean: 0,
        actSeconds: COOL_START_S,
        dtSeconds: 10,
        floor: FIRST_SHOW_FLOOR,
      }),
    ).toBe(FIRST_SHOW_FLOOR);
  });

  it('a silent band dries out from a start of one half, but not before the player has had a chance', () => {
    let wetness = 0.5;
    let seconds = 0;
    while (wetness > 0 && seconds < 60) {
      wetness = stepWetness({ wetness, mean: 0, actSeconds: seconds, dtSeconds: 0.1 });
      seconds += 0.1;
    }
    expect(wetness).toBe(0);
    expect(seconds).toBeGreaterThan(6);
    expect(seconds).toBeLessThan(12);
  });

  it('the mean charge is a plain average, clamped', () => {
    expect(meanCharge([])).toBe(0);
    expect(meanCharge([1, 0, 0.5, 2])).toBeCloseTo((1 + 0 + 0.5 + 1) / 4);
  });
});

describe('the gentle floor and the easing', () => {
  it('a first show cannot dry below the floor during acts 1 and 2 only', () => {
    expect(floorFor(true, 0)).toBe(FIRST_SHOW_FLOOR);
    expect(floorFor(true, 1)).toBe(FIRST_SHOW_FLOOR);
    expect(floorFor(true, 2)).toBe(0);
    expect(floorFor(false, 0)).toBe(0);
  });

  it('drying out twice running eases the drain; a finish resets it', () => {
    expect(drainScaleFor(0)).toBe(1);
    expect(drainScaleFor(1)).toBe(1);
    expect(drainScaleFor(2)).toBe(EASED_DRAIN_SCALE);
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
  it('adds a quarter and walks the next act on', () => {
    const outcome = completeAct(0, 0.5);
    expect(outcome.wetness).toBeCloseTo(0.5 + ACT_WETNESS_BONUS);
    expect(outcome.actsCompleted).toBe(1);
    expect(outcome.finale).toBe(false);
    expect(outcome.nextActIndex).toBe(1);
  });

  it('the third act is the finale, and wetness never passes the top', () => {
    const outcome = completeAct(2, 0.9);
    expect(outcome.finale).toBe(true);
    expect(outcome.nextActIndex).toBeNull();
    expect(outcome.actsCompleted).toBe(3);
    expect(outcome.wetness).toBe(WETNESS_MAX);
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
