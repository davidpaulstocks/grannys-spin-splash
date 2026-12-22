import { describe, expect, it } from 'vitest';

import { litLock } from '../../src/scenes/carnival/cageRules';
import { WAVES_PER_ROUND } from '../../src/scenes/carnival/carnival.data';
import { targetDef } from '../../src/scenes/carnival/targets.data';
import {
  longestGap,
  shapeSchedule,
  SHAPE_MAX_GAP_MS,
} from '../../src/scenes/carnival/waves/waveShapes';
import {
  clearGold,
  clearStars,
  gateLockProgress,
  quotaFor,
  rowDef,
  slotState,
  themeFor,
  themeSequence,
} from '../../src/scenes/carnival/waves/waveRules';
import {
  BOSS_APPROACH,
  WAVE_SLOTS,
  WAVE_THEMES,
} from '../../src/scenes/carnival/waves/waveThemes.data';
import {
  meterLayout,
  shadowLayout,
  waveLayout,
  OVERLAY_BOTTOM_SHARE,
} from '../../src/scenes/carnival/waves/waveLayout';

const PLACES = ['garden', 'kitchen', 'jungle', 'beach', 'castle', 'haunted', 'funfair', 'disco'];

describe('the wave themes', () => {
  it('every theme names defs that exist, and its icon is one of what it throws', () => {
    for (const t of WAVE_THEMES) {
      for (const id of [t.icon, ...t.pool, ...(t.lead ? [t.lead] : [])])
        expect(() => targetDef(id)).not.toThrow();
      expect([...t.pool, ...(t.lead ? [t.lead] : [])]).toContain(t.icon);
    }
    for (const slot of WAVE_SLOTS)
      for (const id of slot) expect(WAVE_THEMES.some((t) => t.id === id)).toBe(true);
  });

  it('is a dominant kind or two, never a random mix', () => {
    for (const t of WAVE_THEMES) expect(t.pool.length).toBeLessThanOrEqual(4);
  });

  it('a lap is five different-looking waves: no theme twice running, a gentle first', () => {
    for (const place of PLACES)
      for (let round = 0; round < 3; round++) {
        const seq = themeSequence(place, round);
        expect(seq).toHaveLength(WAVES_PER_ROUND);
        for (let i = 1; i < seq.length; i++) expect(seq[i]?.id).not.toBe(seq[i - 1]?.id);
        expect(['stampede', 'bouncy']).toContain(seq[0]?.id);
        expect(themeFor(place, 1, round).id).toBe(seq[0]?.id);
      }
  });

  it('different places and laps play the five in different orders', () => {
    const keys = new Set<string>();
    for (const place of PLACES)
      for (let round = 0; round < 2; round++)
        keys.add(
          themeSequence(place, round)
            .map((t) => t.id)
            .join(),
        );
    expect(keys.size).toBeGreaterThanOrEqual(4);
  });

  it('shows its creatures in the intro row: the lead in the middle', () => {
    const big = WAVE_THEMES.find((t) => t.lead);
    expect(big && rowDef(big, 2, 5)).toBe(big?.lead);
    for (const t of WAVE_THEMES)
      for (let i = 0; i < 5; i++) expect(() => targetDef(rowDef(t, i, 5))).not.toThrow();
  });
});

describe('the wave quotas escalate, the last wave the biggest', () => {
  it('wave 5 throws more than any earlier wave in every place and lap, wave 1 the fewest', () => {
    for (const place of PLACES)
      for (let round = 0; round < 3; round++) {
        const q = [1, 2, 3, 4, 5].map((w) => quotaFor(w, round, themeFor(place, w, round)));
        expect(q[4]).toBeGreaterThan(Math.max(...q.slice(0, 4)));
        expect(q[0]).toBeLessThanOrEqual(Math.min(...q.slice(1)));
      }
  });
  it('a later lap throws more', () => {
    const t = themeFor('garden', 3, 0);
    expect(quotaFor(3, 1, t)).toBeGreaterThan(quotaFor(3, 0, t));
  });
});

describe('pacing shapes', () => {
  const shapes = ['trickle', 'burst', 'twoLane', 'lineUp'] as const;
  it('are sorted, start at once and never leave the wall quiet for long', () => {
    for (const shape of shapes)
      for (const gap of [380, 520, 700, 950])
        for (const count of [3, 8, 14, 21])
          for (const open of [0, 3]) {
            const t = shapeSchedule(shape, count, gap, open);
            expect(t).toHaveLength(count);
            expect(t[0]).toBe(0);
            expect([...t].sort((a, b) => a - b)).toEqual(t);
            expect(longestGap(t)).toBeLessThanOrEqual(SHAPE_MAX_GAP_MS);
          }
  });
  it('differ in feel: a flock is tight, a burst comes in threes, two lanes in pairs', () => {
    const flock = shapeSchedule('lineUp', 9, 700);
    const burst = shapeSchedule('burst', 9, 700);
    const lanes = shapeSchedule('twoLane', 8, 700);
    expect(flock[8]).toBeLessThan(burst[8] ?? 0);
    expect((burst[2] ?? 0) - (burst[0] ?? 0)).toBeLessThan(400);
    expect((burst[3] ?? 0) - (burst[2] ?? 0)).toBeGreaterThan(900);
    expect((lanes[1] ?? 0) - (lanes[0] ?? 0)).toBeLessThan(200);
    expect((lanes[2] ?? 0) - (lanes[1] ?? 0)).toBeGreaterThan(900);
  });
});

describe('what a clear pays', () => {
  it('three stars for every one hit with none gone, two for most, one otherwise', () => {
    expect(clearStars(8, 0, 8)).toBe(3);
    expect(clearStars(7, 1, 8)).toBe(2);
    expect(clearStars(6, 2, 8)).toBe(2);
    expect(clearStars(3, 5, 8)).toBe(1);
    expect(clearStars(8, 1, 8)).toBe(2);
  });
  it('pays more for more stars and for later waves', () => {
    expect(clearGold(1, 3)).toBeGreaterThan(clearGold(1, 2));
    expect(clearGold(1, 2)).toBeGreaterThan(clearGold(1, 1));
    expect(clearGold(5, 2)).toBeGreaterThan(clearGold(1, 2));
  });
});

describe('the padlocks light at a wave clear', () => {
  it('lock 1 waits for wave 2 and lock 2 for wave 4, however much was splashed', () => {
    expect(litLock(gateLockProgress(999, 0, 1), 0, 0)).toBe(-1);
    expect(litLock(gateLockProgress(0, 0, 2), 0, 0)).toBe(0);
    expect(litLock(gateLockProgress(999, 0, 3), 0, 1)).toBe(-1);
    expect(litLock(gateLockProgress(0, 0, 4), 0, 1)).toBe(1);
    expect(litLock(gateLockProgress(999, 2, 1), 2, 0)).toBe(-1);
    expect(litLock(gateLockProgress(0, 2, 2), 2, 0)).toBe(0);
  });
  it('never lowers progress after the clears, and the last lock is left to the boss', () => {
    expect(gateLockProgress(100, 0, 5)).toBe(100);
    expect(litLock(gateLockProgress(100, 0, 5), 0, 2)).toBe(-1);
  });
});

describe('the progress row', () => {
  it('fills gold from the left, fades from the right, the rest waits', () => {
    const row = (hit: number, esc: number) =>
      Array.from({ length: 6 }, (_, i) => slotState(i, 6, hit, esc));
    expect(row(2, 1)).toEqual(['hit', 'hit', 'pending', 'pending', 'pending', 'ghost']);
    expect(row(6, 0).every((s) => s === 'hit')).toBe(true);
  });
});

describe('the beats keep out of the play zone', () => {
  const boxes = [
    { left: 0, right: 1280, top: 0, bottom: 720, centreX: 640, centreY: 360 },
    { left: -140, right: 1420, top: 0, bottom: 720, centreX: 640, centreY: 360 },
    { left: 280, right: 1000, top: -280, bottom: 1000, centreX: 640, centreY: 360 },
    { left: 280, right: 1000, top: -460, bottom: 1180, centreX: 640, centreY: 360 },
    { left: 120, right: 1160, top: -280, bottom: 1000, centreX: 640, centreY: 360 },
  ];
  it('the intro row, the stamp and the meter stay in the top 60% and under the HUD', () => {
    for (const v of boxes) {
      const lay = waveLayout(v);
      const limit = v.top + (v.bottom - v.top) * OVERLAY_BOTTOM_SHARE;
      expect(lay.lowest).toBeLessThanOrEqual(limit);
      expect(lay.stampY - lay.stampR).toBeGreaterThanOrEqual(v.top + 100);
      expect(lay.stampY + lay.stampR).toBeLessThanOrEqual(v.centreY - 80 + 1);
      const m = meterLayout(v, 20);
      expect(m.y).toBeLessThan(v.top + 120);
      expect(m.x(0) - m.slot / 2).toBeGreaterThanOrEqual(v.left);
      expect(m.x(19) + m.slot / 2).toBeLessThanOrEqual(v.right);
      const sh = shadowLayout(v, BOSS_APPROACH.shadowPx, BOSS_APPROACH.shadowUpPx);
      expect(sh.y + BOSS_APPROACH.shadowPx / 2).toBeLessThanOrEqual(limit);
      expect(lay.iconCount * (lay.iconSize + lay.iconGap)).toBeLessThanOrEqual(v.right - v.left);
    }
  });
});
