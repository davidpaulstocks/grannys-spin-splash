import { describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));

import { BOSS_ENTRY } from '../../src/scenes/carnival/bossentry/bossEntry.data';
import { balloonSpots, liveHittable } from '../../src/scenes/carnival/bossentry/bossEntryRules';
import { BOSS_INTRO_MS } from '../../src/scenes/carnival/boss.data';
import { bossBarLayout } from '../../src/scenes/carnival/bossBarRules';
import { hudRects, launcherStepsAsideForBoss } from '../../src/scenes/carnival/hud/hudLayout';
import { FEAT_IDS, featUsed, resetFeatFunnel } from '../../src/systems/funnelFeat';

describe('the live boss entrance (playtest 26a)', () => {
  it('lets hits count from half-way through the entrance, never before', () => {
    expect(BOSS_ENTRY.hittableMs).toBeLessThan(BOSS_INTRO_MS);
    expect(liveHittable('intro', BOSS_ENTRY.hittableMs - 1)).toBe(false);
    expect(liveHittable('intro', BOSS_ENTRY.hittableMs)).toBe(true);
    expect(liveHittable('defeat', 5_000)).toBe(false);
    expect(liveHittable('intro', 1_500, false)).toBe(false);
  });

  it('spreads the cheer balloons under the boss, inside the field', () => {
    const spots = balloonSpots(360, 400, 300, 0, 720, 4);
    expect(spots).toHaveLength(4);
    for (const s of spots) {
      expect(s.x).toBeGreaterThanOrEqual(BOSS_ENTRY.balloonEdgePx);
      expect(s.x).toBeLessThanOrEqual(720 - BOSS_ENTRY.balloonEdgePx);
      expect(s.y).toBeGreaterThan(400);
    }
    expect(new Set(spots.map((s) => Math.round(s.x))).size).toBe(4);
    expect(balloonSpots(10, 400, 300, 0, 720, 3)[0]?.x).toBe(BOSS_ENTRY.balloonEdgePx);
  });

  it('keeps the launcher and the money row on an upright phone while a villain is out', () => {
    const v = {
      left: 0,
      right: 720,
      top: 0,
      bottom: 1557,
      width: 720,
      height: 1557,
      portrait: true,
    };
    expect(launcherStepsAsideForBoss(v)).toBe(false);
    const names = hudRects(v, 3, true).map((r) => r.name);
    expect(names).toEqual(expect.arrayContaining(['launcher', 'purse', 'hearts', 'bossBar']));
    const purse = hudRects(v, 3, true).find((r) => r.name === 'purse')?.rect;
    expect(bossBarLayout(0, 720, 0, true).nameTop).toBeGreaterThan(
      (purse?.y ?? 0) + (purse?.h ?? 1e9),
    );
  });
});

describe('feat events', () => {
  it('sends each surprise once a session', () => {
    measure.mockClear();
    resetFeatFunnel();
    for (const id of FEAT_IDS) {
      featUsed(id);
      featUsed(id);
    }
    expect(measure.mock.calls).toEqual(FEAT_IDS.map((id) => ['feat', id, 'start']));
  });
});
