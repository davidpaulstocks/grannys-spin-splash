import { afterEach, describe, expect, it } from 'vitest';

import {
  REVEAL_LAYOUT,
  revealCover,
  revealFrame,
  revealLayout,
} from '../../src/ui/reveal/revealTiming';
import { setViewSize } from '../../src/utils/view';

const TARGET_RADIUS = REVEAL_LAYOUT.targetRadius;

describe('the gun reveal on an upright phone', () => {
  afterEach(() => setViewSize({ width: 1280, height: 720, portrait: false }));

  it('is the design as it stands when the screen is sideways', () => {
    expect(revealFrame()).toEqual({ zoom: 1, left: 0, width: 1280 });
    expect(revealLayout()).toBe(REVEAL_LAYOUT);
  });

  it('shows 900 px of the design, centred, at four fifths of its size', () => {
    setViewSize({ width: 720, height: 1560, portrait: true });
    const frame = revealFrame();
    expect(frame.zoom).toBeCloseTo(0.8);
    expect(frame.width).toBeCloseTo(900);
    expect(frame.left).toBeCloseTo(190);
  });

  it('keeps the gun and every target inside what the screen shows', () => {
    setViewSize({ width: 720, height: 1280, portrait: true });
    const frame = revealFrame();
    const layout = revealLayout();
    expect(layout.gun.x - layout.gun.maxW / 2).toBeGreaterThanOrEqual(frame.left);
    for (const target of layout.targets) {
      expect(target.x - TARGET_RADIUS).toBeGreaterThan(layout.gun.x + layout.gun.maxW / 2);
      expect(target.x + TARGET_RADIUS).toBeLessThanOrEqual(frame.left + frame.width);
    }
  });

  it('covers the whole of the tallest upright screen with its backdrop', () => {
    setViewSize({ width: 720, height: 1560, portrait: true });
    const frame = revealFrame();
    const cover = revealCover();
    expect(cover.height).toBeGreaterThanOrEqual(1560 / frame.zoom);
    expect(cover.width).toBeGreaterThanOrEqual(720 / frame.zoom);
    expect(cover.x + cover.width / 2).toBeCloseTo(640);
  });
});
