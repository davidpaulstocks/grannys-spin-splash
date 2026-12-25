import { describe, expect, it } from 'vitest';

import {
  aimReach,
  angerAllowed,
  attackRoom,
  firstWave,
  hash01,
  isAngry,
  nextGapMs,
  seeded,
  shooterTier,
  simulateAttacks,
  throwsIn,
  type ShooterView,
} from '../../src/scenes/carnival/shooters/shooterRules';
import {
  COMPETENT,
  MERCY_S,
  SHOOTER_TIERS,
  SHOOTERS_ON,
  TEACH,
  THREAT_CAP,
  THREAT_CAP_LIGHT,
  type ShooterTier,
} from '../../src/scenes/carnival/shooters/shooters.data';
import { HEALTH } from '../../src/scenes/carnival/jeopardy/jeopardy.data';

const OPEN: ShooterView = {
  world: 1,
  wave: 2,
  newcomer: false,
  inWaves: true,
  running: true,
  runMs: 5000,
  bossNear: false,
  stageHeld: false,
  held: false,
  playing: true,
};

const IGNORER = { reactionS: 0.6, shotEveryS: 1.1, hitRate: 0 };

describe('shooter schedule', () => {
  it('is switched on and covers the whole journey', () => {
    expect(SHOOTERS_ON).toBe(true);
    expect(SHOOTER_TIERS[SHOOTER_TIERS.length - 1]?.upTo).toBeGreaterThanOrEqual(25);
    expect(shooterTier(99)).toBe(SHOOTER_TIERS[SHOOTER_TIERS.length - 1]);
  });

  it('starts gentle and only gets harder along the journey', () => {
    for (let i = 1; i < SHOOTER_TIERS.length; i++) {
      const a = SHOOTER_TIERS[i - 1] as ShooterTier;
      const b = SHOOTER_TIERS[i] as ShooterTier;
      expect(b.gapMinS).toBeLessThanOrEqual(a.gapMinS);
      expect(b.flightS).toBeLessThanOrEqual(a.flightS);
      expect(b.telegraphS).toBeLessThanOrEqual(a.telegraphS);
      expect(b.maxAttacking).toBeGreaterThanOrEqual(a.maxAttacking);
    }
    expect(shooterTier(1).maxAttacking).toBe(1);
  });

  it('gives a phone time to react: aim 1.0 to 1.4 s, flight 2.2 to 3.2 s', () => {
    for (const t of SHOOTER_TIERS) {
      expect(t.telegraphS).toBeGreaterThanOrEqual(1.0);
      expect(t.telegraphS).toBeLessThanOrEqual(1.4);
      expect(t.flightS).toBeGreaterThanOrEqual(2.2);
      expect(t.flightS).toBeLessThanOrEqual(3.2);
    }
    expect(TEACH.flightS).toBeGreaterThanOrEqual(shooterTier(1).flightS);
    expect(TEACH.telegraphS).toBeGreaterThan(shooterTier(1).telegraphS);
  });

  it('keeps the Garden wave one clear, and wave two for a first-ever player', () => {
    expect(firstWave(1, false)).toBe(2);
    expect(firstWave(1, true)).toBe(3);
    expect(firstWave(2, true)).toBe(1);
    expect(angerAllowed({ ...OPEN, wave: 1 })).toBe(false);
    expect(angerAllowed(OPEN)).toBe(true);
    expect(angerAllowed({ ...OPEN, newcomer: true })).toBe(false);
    expect(angerAllowed({ ...OPEN, newcomer: true, wave: 3 })).toBe(true);
  });

  it('never aims during the boss, the stage, a hold, a pause or between waves', () => {
    expect(angerAllowed({ ...OPEN, bossNear: true })).toBe(false);
    expect(angerAllowed({ ...OPEN, stageHeld: true })).toBe(false);
    expect(angerAllowed({ ...OPEN, held: true })).toBe(false);
    expect(angerAllowed({ ...OPEN, playing: false })).toBe(false);
    expect(angerAllowed({ ...OPEN, running: false })).toBe(false);
    expect(angerAllowed({ ...OPEN, inWaves: false })).toBe(false);
  });

  it('marks about the tier share of creatures, the same ones each time', () => {
    let n = 0;
    for (let id = 1; id <= 2000; id++) if (isAngry(id, 1)) n++;
    expect(n / 2000).toBeGreaterThan(0.2);
    expect(n / 2000).toBeLessThan(0.3);
    expect(isAngry(17, 3)).toBe(isAngry(17, 3));
    expect(hash01(5, 6)).toBe(hash01(5, 6));
    const a = seeded(9);
    const b = seeded(9);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('draws gaps inside the tier and longer under gentle mode', () => {
    const t = shooterTier(1);
    expect(nextGapMs(t, false, () => 0)).toBe(t.gapMinS * 1000);
    expect(nextGapMs(t, false, () => 1)).toBe(t.gapMaxS * 1000);
    expect(nextGapMs(t, true, () => 0)).toBeGreaterThan(t.gapMinS * 1000);
  });

  it('grows the aim line to full by the growth share', () => {
    expect(aimReach(0, 0.7)).toBe(0);
    expect(aimReach(0.7, 0.7)).toBe(1);
    expect(aimReach(1, 0.7)).toBe(1);
    expect(aimReach(0.35, 0.7)).toBeGreaterThan(0.5);
  });
});

describe('shooter caps', () => {
  const base = { attacking: 0, threats: 0, threatCap: THREAT_CAP, hitsInWorld: 0, runMs: 5000 };

  it('caps threats at 3, 2 on a slow phone', () => {
    expect(THREAT_CAP).toBe(3);
    expect(THREAT_CAP_LIGHT).toBe(2);
    const t = shooterTier(20);
    expect(attackRoom(t, { ...base, threats: 2 })).toBe(true);
    expect(attackRoom(t, { ...base, threats: 3 })).toBe(false);
    expect(attackRoom(t, { ...base, threats: 2, threatCap: THREAT_CAP_LIGHT })).toBe(false);
  });

  it('holds the tier attacking cap, the world hit cap and the wave settle', () => {
    const g = shooterTier(1);
    expect(attackRoom(g, { ...base, attacking: 1 })).toBe(false);
    expect(attackRoom(g, { ...base, hitsInWorld: g.maxHits })).toBe(false);
    expect(attackRoom(g, { ...base, runMs: 500 })).toBe(false);
    expect(attackRoom(g, base)).toBe(true);
  });
});

describe('shooter hearts and balance', () => {
  it('blinks longer than 1.2 s after a hit, so two hearts never go within 1.2 s', () => {
    expect(HEALTH.mercyMs / 1000).toBeGreaterThanOrEqual(1.2);
    expect(MERCY_S).toBe(HEALTH.mercyMs / 1000);
  });

  it('counts throws in a window from the reaction on', () => {
    expect(throwsIn(0.5, COMPETENT)).toBe(0);
    expect(throwsIn(0.6, COMPETENT)).toBe(1);
    expect(throwsIn(3.0, COMPETENT)).toBe(3);
    expect(throwsIn(3.0, IGNORER)).toBe(0);
  });

  it('a player who ignores every bomb loses at most one heart per attack cycle', () => {
    for (const t of SHOOTER_TIERS) {
      for (let seed = 1; seed <= 20; seed++) {
        const r = simulateAttacks(t, IGNORER, 300, seeded(seed));
        const cycles = r.attacks / t.maxAttacking;
        expect(r.hearts).toBeLessThanOrEqual(Math.ceil(cycles));
        for (let i = 1; i < r.lostAt.length; i++)
          expect((r.lostAt[i] ?? 0) - (r.lostAt[i - 1] ?? 0)).toBeGreaterThanOrEqual(MERCY_S);
      }
    }
  });

  it('in the Garden an ignoring player loses at most the world cap (two)', () => {
    for (let seed = 1; seed <= 20; seed++)
      expect(
        simulateAttacks(shooterTier(1), IGNORER, 300, seeded(seed)).hearts,
      ).toBeLessThanOrEqual(2);
  });

  it('a competent player loses no more than one heart per 30 s in the Garden', () => {
    let hearts = 0;
    let seconds = 0;
    const noCap = { ...shooterTier(1), maxHits: Infinity };
    for (let seed = 1; seed <= 200; seed++) {
      hearts += simulateAttacks(noCap, COMPETENT, 120, seeded(seed)).hearts;
      seconds += 120;
    }
    expect((hearts / seconds) * 30).toBeLessThanOrEqual(1);
  });

  it('in the Kitchen a competent player still loses under one heart per 30 s', () => {
    let hearts = 0;
    for (let seed = 1; seed <= 200; seed++)
      hearts += simulateAttacks(shooterTier(2), COMPETENT, 120, seeded(seed)).hearts;
    expect((hearts / (200 * 120)) * 30).toBeLessThan(1);
  });
});
