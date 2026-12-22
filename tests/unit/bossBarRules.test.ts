import { describe, expect, it } from 'vitest';

import {
  BOSS_BAR_H,
  BOSS_BAR_MAX_W,
  BOSS_BAR_SIDE_PX,
  bossBarLayout,
  bossMinCentreY,
} from '../../src/scenes/carnival/bossBarRules';

const COUNTER_BOTTOM = 22 + 22 + 8; // the coin counter's bottom edge below the view's top, with a little air

describe('bossBarLayout', () => {
  it('keeps the name under the coin counter', () => {
    for (const [l, r] of [
      [0, 720],
      [-140, 1420],
      [0, 1040],
    ] as const) {
      expect(bossBarLayout(l, r, 0).nameTop).toBeGreaterThan(COUNTER_BOTTOM);
    }
  });

  it('is chunky and capped in width, with side margins on a narrow view', () => {
    const phone = bossBarLayout(0, 600, 0);
    expect(phone.width).toBe(600 - BOSS_BAR_SIDE_PX * 2);
    expect(bossBarLayout(0, 1560, 0).width).toBe(BOSS_BAR_MAX_W);
    expect(BOSS_BAR_H).toBeGreaterThanOrEqual(28);
  });

  it('is centred and moves with the view top', () => {
    const a = bossBarLayout(100, 900, 0);
    const b = bossBarLayout(100, 900, 50);
    expect(a.cx).toBe(500);
    expect(b.barY - a.barY).toBe(50);
    expect(a.nameY).toBeLessThan(a.barY);
  });

  it('keeps a big boss head below the bar', () => {
    const l = bossBarLayout(0, 1280, 0);
    expect(bossMinCentreY(0, 400) - 400 * 0.46).toBeGreaterThan(l.rimBottom);
    expect(bossMinCentreY(0, 200)).toBeLessThan(bossMinCentreY(0, 400));
  });
});
