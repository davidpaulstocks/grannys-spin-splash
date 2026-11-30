import { afterEach, describe, expect, it } from 'vitest';

import {
  COVER_LEFT,
  COVER_WIDTH,
  DESIGN_WIDTH,
  MAX_VIEW_WIDTH,
  keepPlaced,
  landscapeViewWidth,
  setViewWidth,
  view,
} from '../../src/utils/view';

afterEach(() => {
  setViewWidth(DESIGN_WIDTH);
});

describe('the view on different screens', () => {
  it('is exactly the 1280 design box on a 16:9 screen, as the desktop has always been', () => {
    expect(landscapeViewWidth(1280, 720)).toBe(1280);
    expect(landscapeViewWidth(1920, 1080)).toBe(1280);
    expect(landscapeViewWidth(640, 360)).toBe(1280);
  });

  it('widens to fill a phone held sideways', () => {
    expect(landscapeViewWidth(844, 390)).toBe(1558);
    expect(landscapeViewWidth(932, 430)).toBe(1560);
  });

  it('never goes narrower than the design box or wider than the cap', () => {
    expect(landscapeViewWidth(1024, 768)).toBe(DESIGN_WIDTH);
    expect(landscapeViewWidth(2400, 900)).toBe(MAX_VIEW_WIDTH);
    expect(landscapeViewWidth(0, 0)).toBe(DESIGN_WIDTH);
  });

  it('keeps the design box centred: the edges move out by the same amount each side', () => {
    expect(view.left).toBe(0);
    expect(view.right).toBe(1280);
    setViewWidth(1560);
    expect(view.left).toBe(-140);
    expect(view.right).toBe(1420);
    expect(view.centreX).toBe(640);
    expect(COVER_LEFT).toBeLessThanOrEqual(view.left);
    expect(COVER_LEFT + COVER_WIDTH).toBeGreaterThanOrEqual(view.right);
  });

  it('re-places edge-pinned things when the view changes, until the scene shuts down', () => {
    let shutdown: () => void = () => undefined;
    const scene = { events: { once: (_e: string, fn: () => void) => (shutdown = fn) } };
    const seen: number[] = [];
    keepPlaced(scene, () => seen.push(view.right));
    expect(setViewWidth(1400)).toBe(true);
    expect(setViewWidth(1400)).toBe(false);
    shutdown();
    setViewWidth(1560);
    expect(seen).toEqual([1280, 1340]);
  });
});
