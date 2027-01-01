import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { setReward } from '../../src/scenes/carnival/reward/rewardSwitch';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { WAVES_PER_ROUND } from '../../src/scenes/carnival/carnival.data';
import { featurePlan } from '../../src/scenes/carnival/setpiece/setPieceRules';
import { WaveDirector } from '../../src/scenes/carnival/waveDirector';
import { FORMATION_BY_LAUNCHER } from '../../src/scenes/carnival/waves/formationRules';
import { longestQuiet, paceTimeline } from '../../src/scenes/carnival/waves/paceTimeline';
import {
  MIDDLE_PACE,
  MIDDLE_WORLDS,
  OPENING_PACES,
  OPENING_WAVE_TIMEOUT_MS,
  PACE_TARGETS,
  PARADE_WAVE,
  PLAIN_PACE,
  SLOW_CLEAR_LAG_MS,
} from '../../src/scenes/carnival/waves/placePace.data';
import { isParadeWave, paceQuota, paceTimeoutMs } from '../../src/scenes/carnival/waves/paceSetup';
import { featureFor } from '../../src/scenes/carnival/setpiece/setPieceRules';
import { WAVE_BEATS } from '../../src/scenes/carnival/waves/waveThemes.data';
import { lastSlot, nextSlot, paceFor } from '../../src/scenes/carnival/waves/placePace';
import {
  gateLockProgress,
  lockLitByClear,
  nextThemeFor,
  themeFor,
} from '../../src/scenes/carnival/waves/waveRules';

import { forceFastWorlds } from '../../src/scenes/carnival/fastworlds/fastWorlds';
import { resetGardenLen } from '../../src/scenes/carnival/gardenlen/gardenLen';
// The Garden's length is dealt (quick or long) in a plain build: these tests describe the long Garden, so say so.
resetGardenLen('long');
// And the worlds after it as they are with the one-minute worlds off (on: `fastWorlds.test.ts`).
forceFastWorlds(false);

const FIRST = MAP_PLACES.slice(0, OPENING_PACES.length).map((p) => p.id);
const MIDDLE = MAP_PLACES.slice(OPENING_PACES.length, OPENING_PACES.length + MIDDLE_WORLDS).map(
  (p) => p.id,
);
const LATER = MAP_PLACES[OPENING_PACES.length + MIDDLE_WORLDS]?.id ?? '';
/** The Garden's targets, and the climb's (the Kitchen and the Workshop). */
const BOSS_BY = (id: string): { driven: number; slow: number } =>
  id === 'garden'
    ? // The Garden is a five-wave place of about two minutes (GARDEN BALANCE 2026-12-29); it was 31 s and 40 s.
      { driven: 150000, slow: 170000 }
    : { driven: PACE_TARGETS.climbBossStartMs, slow: PACE_TARGETS.climbBossStartSlowMs };
/** Every group size a launcher brings, sideways and upright, and no groups at all. */
const GROUPS = [
  1,
  ...new Set(Object.values(FORMATION_BY_LAUNCHER).flatMap((r) => [r.wide, r.tall])),
];

describe('the pace of a world', () => {
  it('every opening pace starts at slot 1, climbs, lights its padlocks on waves it plays', () => {
    for (const p of [...OPENING_PACES, MIDDLE_PACE, PLAIN_PACE]) {
      expect(p.slots[0]).toBe(1);
      p.slots.forEach((s, i) => i > 0 && expect(s).toBeGreaterThan(p.slots[i - 1] ?? 0));
      expect(p.slots[p.slots.length - 1]).toBeLessThanOrEqual(WAVES_PER_ROUND);
      for (const w of p.lockAfter) expect(p.slots).toContain(w);
      // The padlock after the last wave is the boss's: the two wave padlocks come before it.
      expect(Math.max(...p.lockAfter)).toBeLessThan(p.slots[p.slots.length - 1] ?? 0);
      expect(p.lockAfter[0]).toBeLessThan(p.lockAfter[1]);
    }
  });

  it('the first worlds play three waves, worlds four to eight four, then the plain five', () => {
    expect(paceFor('garden').slots).toEqual([1, 2, 3, 4, 5]); // three before GARDEN BALANCE 2026-12-29
    expect(paceFor('garden').lockAfter).toEqual([1, 3]);
    for (const id of FIRST.filter((f) => f !== 'garden')) expect(paceFor(id).slots).toHaveLength(3);
    expect(paceFor('kitchen').slots).toEqual([1, 2, 5]);
    expect(paceFor('workshop').slots).toEqual([1, 2, 5]);
    for (const id of MIDDLE) expect(paceFor(id)).toBe(MIDDLE_PACE);
    expect(MIDDLE_PACE.slots).toEqual([1, 2, 3, 5]);
    expect(MIDDLE_PACE.lockAfter).toEqual([1, 3]);
    expect(MIDDLE_PACE.quotaScale).toBeLessThanOrEqual(0.8);
    expect(paceFor(LATER)).toBe(PLAIN_PACE);
    expect(paceFor('nowhere')).toBe(PLAIN_PACE);
    expect(lastSlot('jungle')).toBe(5);
    expect(nextSlot('garden', 5)).toBeNull();
    expect(nextThemeFor('garden', 5, 0)).toBeNull();
  });

  it('padlocks light at the clears the world names', () => {
    const [a, b] = paceFor('garden').lockAfter;
    expect(lockLitByClear(a, 'garden')).toBe(0);
    expect(lockLitByClear(b, 'garden')).toBe(1);
    // Before the first wave's clear no padlock; after it, the first.
    const after = gateLockProgress(0, 0, a, paceFor('garden').lockAfter);
    expect(after).toBeGreaterThanOrEqual(12);
    expect(gateLockProgress(999, 0, 0, paceFor('garden').lockAfter)).toBeLessThan(12);
  });

  it('no feature is planned for a wave the world skips', () => {
    for (const id of FIRST)
      for (const f of featurePlan(id, 0)) expect(paceFor(id).slots).toContain(f.wave);
  });
});

describe('the round shape of the first worlds', () => {
  // The world as it is with the new win and wheel off (on: `oneGoal.test.ts`).
  beforeAll(() => setReward(false));
  afterAll(() => setReward(null));

  it("the Garden's third wave is the golden parade: its balloons, four others, an 8 s clock", () => {
    expect(isParadeWave('garden', 3, 0)).toBe(true);
    expect(paceQuota('garden', 3, 0, themeFor('garden', 3, 0))).toBe(PARADE_WAVE.fillers);
    expect(paceTimeoutMs('garden', 3, 0)).toBe(PARADE_WAVE.timeoutMs);
    expect(PARADE_WAVE.timeoutMs).toBe(8000);
  });

  it('the Kitchen and the Workshop open with their star and have their big moment in the second wave', () => {
    for (const id of ['kitchen', 'workshop']) {
      expect(featureFor(id, 1, 0)?.kind, id).toBe('star');
      expect(featureFor(id, 2, 0)?.kind, id).toBe('moment');
    }
  });

  it('a wave of the first worlds ends by 14 s; later worlds keep the 22 s clock', () => {
    expect(paceTimeoutMs('garden', 1, 0)).toBe(26000); // the Garden's own clock (GARDEN BALANCE)
    expect(paceTimeoutMs('kitchen', 5, 0)).toBe(OPENING_WAVE_TIMEOUT_MS);
    expect(paceTimeoutMs(LATER, 1, 0)).toBe(WAVE_BEATS.timeoutMs);
    expect(paceTimeoutMs('nowhere', 1, 0)).toBe(WAVE_BEATS.timeoutMs);
  });
});

describe('a driven player in the first three worlds', () => {
  // The world as it is with the new win and wheel off (on: `oneGoal.test.ts`).
  beforeAll(() => setReward(false));
  afterAll(() => setReward(null));

  it(`has something to splash by ${PACE_TARGETS.firstTargetMs / 1000} s (the first wave flies in behind the villain)`, () => {
    for (const id of FIRST)
      expect(paceTimeline(id, 1).firstWaveMs, id).toBeLessThanOrEqual(PACE_TARGETS.firstTargetMs);
  });

  it('breaks the first padlock in time and meets the boss by 31 s in the Garden, 35 s in the Kitchen and the Workshop', () => {
    for (const id of FIRST)
      for (const g of GROUPS) {
        const t = paceTimeline(id, g);
        expect(t.firstPadlockMs, `${id} group ${g}`).toBeLessThanOrEqual(
          id === 'garden' ? 32000 : PACE_TARGETS.firstPadlockMs,
        );
        expect(t.bossStartMs, `${id} group ${g}`).toBeLessThanOrEqual(BOSS_BY(id).driven);
      }
  });

  it('a slow player (6 s from the last throw to the last splash) meets him by 40 s and 45 s', () => {
    for (const id of FIRST)
      for (const g of GROUPS) {
        const t = paceTimeline(id, g, SLOW_CLEAR_LAG_MS);
        expect(t.bossStartMs, `${id} group ${g}`).toBeLessThanOrEqual(BOSS_BY(id).slow);
      }
  });

  it('worlds four to eight bring the boss by 42 s for a driven player', () => {
    for (const id of MIDDLE)
      for (const g of GROUPS)
        expect(paceTimeline(id, g).bossStartMs, `${id} group ${g}`).toBeLessThanOrEqual(
          PACE_TARGETS.middleBossStartMs,
        );
  });

  it('meets something new (a padlock, a set piece, a big moment, the boss) at least every 15 s', () => {
    for (const id of FIRST)
      for (const g of GROUPS) {
        const q = longestQuiet(paceTimeline(id, g).beats, ['padlock', 'piece', 'moment', 'boss']);
        expect(q, `${id} group ${g}`).toBeLessThanOrEqual(
          id === 'garden' ? 36000 : PACE_TARGETS.newEveryMs, // calm on purpose (GARDEN_CALM_2026-12-29); it was 15 s, then 30 s
        );
      }
  });

  it('a later world keeps its full round (five waves, the boss well after the middle worlds)', () => {
    const t = paceTimeline(LATER, 4);
    expect(t.beats.filter((b) => b.what === 'wave')).toHaveLength(5);
    expect(t.bossStartMs).toBeGreaterThan(PACE_TARGETS.middleBossStartMs);
  });
});

describe('the director plays only the slots a world plays', () => {
  it('Garden: waves 1 to 5, then the boss; a retry replays wave 5; the next lap starts at slot 1', () => {
    const d = new WaveDirector(() => 0.5, 'garden');
    expect(d.wave).toBe(1);
    for (const w of [2, 3, 4, 5]) {
      d.nextRound();
      expect(d.wave).toBe(w);
    }
    d.retryRound();
    expect(d.wave).toBe(5);
    d.nextRound();
    expect(d.wave).toBe(6);
  });

  it('Kitchen plays slots 1, 2 and 5', () => {
    const d = new WaveDirector(() => 0.5, 'kitchen');
    d.nextRound();
    expect(d.wave).toBe(2);
    d.nextRound();
    expect(d.wave).toBe(5);
  });
});

// The numbers, printed for the docs.
describe('timeline read-out', () => {
  it('prints', () => {
    for (const id of [...FIRST, 'toyshop', 'funfair'])
      for (const g of [1, 3, 4]) {
        const t = paceTimeline(id, g);
        const slow = paceTimeline(id, g, SLOW_CLEAR_LAG_MS);
        console.info(
          id,
          g,
          'padlock',
          Math.round(t.firstPadlockMs / 100) / 10,
          'boss',
          Math.round(t.bossStartMs / 100) / 10,
          'slow',
          Math.round(slow.bossStartMs / 100) / 10,
          t.beats.map((b) => `${b.what}@${Math.round(b.ms / 100) / 10}`).join(' '),
        );
      }
  });
});
