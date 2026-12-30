import { afterEach, describe, expect, it } from 'vitest';

import { artDefs } from '../../src/scenes/carnival/cast2/artDefs';
import { guardId, setGuardPlace } from '../../src/scenes/carnival/cast2/castGuard';
import { funSwap } from '../../src/scenes/carnival/spectacle/funFodder';
import { gangFiller } from '../../src/scenes/carnival/gang/gangFiller';
import { SPECTACLE } from '../../src/scenes/carnival/spectacle/spectacle.data';
import {
  chainConfetti,
  forceSpectacle,
  funWeight,
  spectacleFlow,
  spectacleFor,
  spectacleRoom,
  spectacleSize,
  streakSpeed,
} from '../../src/scenes/carnival/spectacle/spectacleRules';
import { calmFlow } from '../../src/scenes/carnival/calm/calmRules';
import { TARGET_DEFS, targetDef } from '../../src/scenes/carnival/targets.data';

const VIEW = { instrumentsFree: 3, gold: 200 };
afterEach(() => {
  forceSpectacle(null);
  setGuardPlace(null);
});

describe('the lively Garden', () => {
  it('is the Garden only and has a kill switch', () => {
    expect(spectacleFor('garden', '', false)).toBe(true);
    expect(spectacleFor('kitchen', '', false)).toBe(false);
    expect(spectacleFor('garden', '?spectacle=0', true)).toBe(false);
    expect(spectacleFor('garden', '?spectacle=0', false)).toBe(true);
  });

  it('throws more, together and sooner than the calm Garden, and keeps more out', () => {
    for (const portrait of [true, false])
      for (const slot of [1, 2, 4, 5]) {
        const a = spectacleFlow(slot, false, portrait, false);
        const c = calmFlow(slot, false, portrait);
        expect(a.quota, `${slot}`).toBeGreaterThan(c.quota);
        expect(a.group).toBeGreaterThanOrEqual(c.group);
        expect(a.gapMs).toBeLessThan(c.gapMs);
        expect(a.minAlive).toBeGreaterThanOrEqual(6);
        expect(a.openBurst).toBeGreaterThanOrEqual(4);
      }
    expect(spectacleRoom(0, true)).toBeGreaterThanOrEqual(8);
    expect(spectacleRoom(20, false)).toBe(0);
  });

  it('is lighter on a slow phone but never empty', () => {
    const full = spectacleFlow(1, false, true, false);
    const light = spectacleFlow(1, false, true, true);
    expect(light.quota).toBeLessThan(full.quota);
    expect(light.minAlive).toBeGreaterThanOrEqual(4);
  });

  it('makes small creatures bigger, never smaller, and leaves big ones alone', () => {
    forceSpectacle(true);
    expect(spectacleSize(70, true, { kind: 'plain' })).toBeGreaterThanOrEqual(
      SPECTACLE.size.floor.portrait,
    );
    for (const s of [60, 90, 108, 150, 200])
      for (const p of [true, false])
        expect(spectacleSize(s, p, { kind: 'plain' })).toBeGreaterThanOrEqual(s);
    expect(spectacleSize(170, true, { kind: 'plain' })).toBeLessThanOrEqual(170);
    expect(spectacleSize(70, true, { kind: 'singer' })).toBe(70);
    expect(spectacleSize(70, true, { kind: 'plain', boss: true })).toBe(70);
    forceSpectacle(false);
    expect(spectacleSize(70, true, { kind: 'plain' })).toBe(70);
  });

  it('sends a streaker now and then, never in the first dozen', () => {
    expect(streakSpeed(3, 0)).toBe(1);
    expect(streakSpeed(20, 0.01)).toBe(SPECTACLE.streak.speed);
    expect(streakSpeed(20, 0.9)).toBe(1);
  });

  it('shows a chain from its third link, more with each, less on a slow phone', () => {
    expect(chainConfetti(2, false)).toBe(0);
    expect(chainConfetti(3, false)).toBeGreaterThan(0);
    expect(chainConfetti(8, false)).toBeGreaterThan(chainConfetti(3, false));
    expect(chainConfetti(8, true)).toBeLessThan(chainConfetti(8, false));
    expect(chainConfetti(99, false)).toBeLessThanOrEqual(SPECTACLE.chain.confettiMax);
  });
});

describe('the fun fodder', () => {
  it('stands beside the gang in the Garden, by share, and only as one-hit things', () => {
    forceSpectacle(true);
    const pool = gangFiller('garden', 3, VIEW, false, true) ?? [];
    const fun = pool.filter((d) => SPECTACLE.fun.ids.includes(d.id));
    expect(fun.length).toBeGreaterThan(2);
    for (const d of fun) {
      expect(d.hp).toBe(1);
      expect(['thief', 'blocker']).not.toContain(d.kind);
    }
    const w = (xs: typeof pool): number => xs.reduce((s, d) => s + d.weight, 0);
    const share = w(fun) / w(pool);
    expect(share).toBeGreaterThan(SPECTACLE.fun.share - 0.02);
    expect(share).toBeLessThan(SPECTACLE.fun.share + 0.02);
    const first = gangFiller('garden', 1, VIEW, true, true) ?? [];
    expect(first.some((d) => d.id === 'balloons')).toBe(true);
    expect(first.some((d) => d.id.startsWith('gang_'))).toBe(true);
  });

  it('is gone with the switch, and the guard stands the fun things up only while it is on', () => {
    setGuardPlace('garden');
    forceSpectacle(true);
    expect(guardId('rubber_duck')).toBe('rubber_duck');
    expect(guardId('cat')).toBe('gang_magpie');
    forceSpectacle(false);
    expect(guardId('rubber_duck')).not.toBe('rubber_duck');
    expect(
      (gangFiller('garden', 3, VIEW, false, true) ?? []).some((d) =>
        SPECTACLE.fun.ids.includes(d.id),
      ),
    ).toBe(false);
  });

  it('has its pictures fetched, and only those', () => {
    forceSpectacle(true);
    const ids = artDefs('garden').map((d) => d.id);
    for (const id of SPECTACLE.fun.ids) expect(ids).toContain(id);
    expect(ids.length).toBeLessThan(TARGET_DEFS.length);
    expect(funWeight(10, 0)).toBe(0);
  });

  it('are all real one-hit defs the grounded and depth rules already know', () => {
    for (const id of SPECTACLE.fun.ids) {
      const d = targetDef(id);
      expect(d.id).toBe(id);
      expect(d.hp).toBe(1);
    }
  });
});

describe('a themed wave', () => {
  it('swaps some gang draws for fun things, never loot, never with the switch off', () => {
    forceSpectacle(true);
    expect(funSwap('trophy', 'garden', 2, () => 0)).toBe('trophy');
    expect(funSwap('gang_pip', 'garden', 2, () => 0.9)).toBe('gang_pip');
    const swapped = funSwap('gang_pip', 'garden', 2, () => 0.1);
    expect(SPECTACLE.fun.ids).toContain(swapped);
    const flier = funSwap('gang_crowling', 'garden', 2, () => 0.1);
    expect(SPECTACLE.fun.ids).toContain(flier);
    expect(funSwap('gang_pip', 'kitchen', 2, () => 0)).toBe('gang_pip');
    forceSpectacle(false);
    expect(funSwap('gang_pip', 'garden', 2, () => 0)).toBe('gang_pip');
  });
});
