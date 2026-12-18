import { describe, expect, it, vi } from 'vitest';

import {
  ENEMY_FIRST_MS,
  ENEMY_GAP_MS,
  ENEMY_STAY_MS,
  ENEMY_WATER_MS,
  NAG_AFTER_MS,
} from '../../src/scenes/concert/enemy/enemy.data';
import {
  clearedShare,
  coverCount,
  coverOf,
  enemyBonus,
  hasDried,
  isNagging,
  pickCovered,
  thinning,
} from '../../src/scenes/concert/enemy/enemyRules';
import {
  nextKind,
  openingEnemies,
  stepEnemies,
  type EnemyEvent,
  type EnemyState,
} from '../../src/scenes/concert/enemy/enemySchedule';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

describe('what a wall enemy covers', () => {
  it('covers one instrument the first time and never half the band', () => {
    expect(coverCount('splat', 0, 6, 0)).toBe(1);
    expect(coverCount('splat', 0, 4, 1)).toBe(1);
    expect(coverCount('splat', 0, 12, 1)).toBe(2);
    expect(coverCount('splat', 12, 20, 3)).toBe(4);
    expect(coverCount('splat', 24, 30, 3)).toBeLessThanOrEqual(4);
  });

  it('picks the nearest instruments to the chosen one, itself first', () => {
    const row = [0, 100, 200, 300].map((x) => ({ x, y: 0 }));
    expect(pickCovered(row, 1, 3)).toEqual([1, 0, 2]);
    expect(pickCovered(row, 9, 2)).toEqual([]);
  });

  it('holds every covered instrument inside its radius', () => {
    const c = coverOf([
      { x: 0, y: 0, r: 40 },
      { x: 120, y: 0, r: 40 },
    ]);
    expect(c.x).toBe(60);
    expect(c.radius).toBeGreaterThanOrEqual(100);
  });
});

describe('clearing it', () => {
  it('is cleared by 1.8 s of water for a splat and less for bloomers', () => {
    expect(clearedShare('splat', ENEMY_WATER_MS.splat / 2)).toBeCloseTo(0.5);
    expect(clearedShare('splat', ENEMY_WATER_MS.splat)).toBe(1);
    expect(ENEMY_WATER_MS.bloomers).toBeLessThan(ENEMY_WATER_MS.splat);
    expect(clearedShare('bloomers', 99_999)).toBe(1);
  });

  it('thins a splat as it clears', () => {
    expect(thinning(0)).toEqual({ scale: 1, alpha: 1 });
    expect(thinning(1).scale).toBeLessThan(thinning(0.5).scale);
    expect(thinning(1).alpha).toBeLessThan(1);
  });

  it('dries after its stay, nags only when untouched, and pays at least a coin', () => {
    expect(hasDried('splat', ENEMY_STAY_MS.splat - 1)).toBe(false);
    expect(hasDried('splat', ENEMY_STAY_MS.splat)).toBe(true);
    expect(isNagging(NAG_AFTER_MS + 100, 0)).toBe(true);
    expect(isNagging(NAG_AFTER_MS + 100, 50)).toBe(false);
    expect(isNagging(100, 0)).toBe(false);
    expect(enemyBonus(0)).toBe(1);
    expect(enemyBonus(10)).toBeGreaterThan(10);
  });
});

function run(
  placeIndex: number,
  seated: number,
  totalMs: number,
): { at: number; kind: EnemyEvent }[] {
  let state: EnemyState = openingEnemies(placeIndex);
  const sent: { at: number; kind: EnemyEvent }[] = [];
  let outUntil = -1;
  for (let ms = 0; ms <= totalMs; ms += 100) {
    const r = stepEnemies(
      state,
      { placeIndex, seated, timeMs: ms, out: ms < outUntil, blocked: false },
      () => 0.5,
    );
    state = r.state;
    if (!r.kind) continue;
    sent.push({ at: ms, kind: r.kind });
    outUntil = ms + 10_000;
  }
  return sent;
}

describe('the enemy schedule', () => {
  it('sends the first splat two minutes into the Garden and sooner elsewhere', () => {
    expect(run(0, 8, 300_000)[0]).toEqual({ at: ENEMY_FIRST_MS.garden, kind: 'splat' });
    expect(run(2, 10, 120_000)[0]?.at).toBe(ENEMY_FIRST_MS.other);
  });

  it('makes the splat the most frequent: every other one', () => {
    for (const place of [0, 3]) {
      const kinds = run(place, 10, 1_800_000).map((e) => e.kind);
      expect(kinds.length).toBeGreaterThan(8);
      kinds.forEach((k, i) => {
        if (i % 2 === 0) expect(k).toBe('splat');
        else expect(k).not.toBe('splat');
      });
    }
  });

  it('brings the bloomers only from the second place, and rarer than a splat', () => {
    const garden = run(0, 10, 1_800_000).map((e) => e.kind);
    expect(garden).not.toContain('bloomers');
    expect(garden).toContain('thief');
    const later = run(4, 10, 1_800_000).map((e) => e.kind);
    expect(later).toContain('bloomers');
    expect(later).toContain('blocker');
    expect(later.filter((k) => k === 'bloomers').length).toBeLessThan(
      later.filter((k) => k === 'splat').length,
    );
  });

  it('keeps the Garden to splats until it has six musicians', () => {
    expect(nextKind(0, 1, 5)).toBe('splat');
    expect(nextKind(0, 1, 6)).not.toBe('splat');
  });

  it('never sends one while one is out or the stage is taken, and keeps a gap', () => {
    const base = { ...openingEnemies(1), nextMs: 0 };
    const input = { placeIndex: 1, seated: 8, timeMs: 1000, out: false, blocked: false };
    expect(stepEnemies(base, { ...input, out: true }).kind).toBeNull();
    expect(stepEnemies(base, { ...input, blocked: true }).kind).toBeNull();
    const sent = run(1, 10, 900_000);
    for (let i = 1; i < sent.length; i++) {
      expect((sent[i]?.at ?? 0) - (sent[i - 1]?.at ?? 0)).toBeGreaterThanOrEqual(ENEMY_GAP_MS.min);
    }
  });
});
