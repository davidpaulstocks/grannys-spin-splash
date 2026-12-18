import { describe, expect, it, vi } from 'vitest';

import { applyFirstShowWarmup, warmSpeedFor } from '../../src/scenes/show/firstShowWarmup';
import { FIRST_SHOW_WARM_SPEED } from '../../src/scenes/show/showRules';
import { SPINNER_STATE_THRESHOLDS } from '../../src/entities/spinner/spinner.data';
import type { Spinner } from '../../src/entities/spinner/Spinner';

describe('the first show warm start', () => {
  it('warms only seat 1, only in a first show, to a paying speed', () => {
    expect(warmSpeedFor(true, 0)).toBe(FIRST_SHOW_WARM_SPEED);
    expect(warmSpeedFor(true, 1)).toBe(0);
    expect(warmSpeedFor(false, 0)).toBe(0);
    expect(FIRST_SHOW_WARM_SPEED).toBeGreaterThanOrEqual(SPINNER_STATE_THRESHOLDS.medium);
  });

  it('warms the seat and opens its colour; does nothing in another show', () => {
    const make = (): { s: Spinner; warm: ReturnType<typeof vi.fn> } => {
      const warm = vi.fn();
      return { s: { warmTo: warm } as unknown as Spinner, warm };
    };
    const a = make();
    const b = make();
    const bloom = { preOpen: vi.fn() };
    applyFirstShowWarmup([a.s, b.s], true, bloom);
    expect(a.warm).toHaveBeenCalledWith(FIRST_SHOW_WARM_SPEED, expect.any(Number));
    expect(b.warm).not.toHaveBeenCalled();
    expect(bloom.preOpen).toHaveBeenCalledWith(a.s);
    const c = make();
    applyFirstShowWarmup([c.s], false, bloom);
    expect(c.warm).not.toHaveBeenCalled();
  });
});
