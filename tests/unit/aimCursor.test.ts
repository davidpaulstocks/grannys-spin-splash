import { describe, expect, it } from 'vitest';

import {
  AIM_CURSOR_DEPTH,
  DIM_ALPHA,
  DIM_NEAR_PX,
  cursorPulse,
  cursorState,
  dimNearAim,
  isClutterDepth,
  onWeakPoint,
} from '../../src/scenes/carnival/controls/cursor/cursorRules';
import { FX_BOSS_BUDGET, FX_FRAME_BUDGET, FrameBudget } from '../../src/scenes/carnival/fxBudget';
import { DEPTH_FX, DEPTH_TEXT } from '../../src/scenes/carnival/fxPool';

describe('aim cursor rules', () => {
  it('is drawn over every effect, the HUD and the overlays', () => {
    // Overlays (knock-out, gloat) reach 105, the launcher prize 97, the HUD 70, lock-on brackets 66.
    for (const d of [66, 70, 85, 97, 105]) expect(AIM_CURSOR_DEPTH).toBeGreaterThan(d);
  });

  it('dims only effects near the aim, only in a boss fight', () => {
    expect(dimNearAim(10, true)).toBe(DIM_ALPHA);
    expect(dimNearAim(DIM_NEAR_PX - 1, true)).toBe(DIM_ALPHA);
    expect(dimNearAim(DIM_NEAR_PX, true)).toBe(1);
    expect(dimNearAim(10, false)).toBe(1);
    expect(DIM_ALPHA).toBeCloseTo(0.4);
  });

  it('counts the effect pool, words, splashes and sparks as clutter, never targets, bombs, health rows, the HUD or brackets', () => {
    for (const d of [DEPTH_FX, DEPTH_FX + 1, DEPTH_FX + 3, DEPTH_TEXT, 15, 46, 48, 62])
      expect(isClutterDepth(d)).toBe(true);
    // Targets 10, swoopers 12, boss missiles 22 and 44, bolts 44.x, health rows 49, hoard spill 52, brackets 66, HUD 70.
    for (const d of [10, 12, 22, 44, 44.8, 49, 52, 66, 70, AIM_CURSOR_DEPTH])
      expect(isClutterDepth(d)).toBe(false);
  });

  it('snaps on the weak point, else shows the lock, else free', () => {
    expect(cursorState(true, true)).toBe('weak');
    expect(cursorState(false, true)).toBe('locked');
    expect(cursorState(false, false)).toBe('free');
    const w = { x: 100, y: 100, r: 20 };
    expect(onWeakPoint(110, 110, w)).toBe(true);
    expect(onWeakPoint(200, 100, w)).toBe(false);
    expect(onWeakPoint(100, 100, null)).toBe(false);
  });

  it('pulses gently, smaller inside brackets', () => {
    for (let ms = 0; ms < 2000; ms += 50) {
      const f = cursorPulse(ms, 'free');
      expect(f).toBeGreaterThan(0.95);
      expect(f).toBeLessThan(1.05);
      expect(cursorPulse(ms, 'locked')).toBeLessThan(f);
    }
  });

  it('caps a boss fight frame below an ordinary one', () => {
    const b = new FrameBudget();
    b.reset(FX_BOSS_BUDGET);
    expect(b.take('coins', 100)).toBe(FX_BOSS_BUDGET.coins);
    b.reset(FX_FRAME_BUDGET);
    expect(b.take('coins', 100)).toBe(FX_FRAME_BUDGET.coins);
    expect(FX_BOSS_BUDGET.drops).toBeLessThan(FX_FRAME_BUDGET.drops);
  });
});
