import { describe, expect, it } from 'vitest';

import { MIN_TAP } from '../../src/ui/menu/menuFrame';
import { worldHeroLayout } from '../../src/scenes/tour/worldHeroLayout';

describe.each([
  ['sideways', 500, 556],
  ['upright', 672, 640],
])('the worlds hero %s', (_name, width, height) => {
  const at = worldHeroLayout(width, height);

  it('keeps every gig button big enough for a finger', () => {
    expect(at.diameter).toBeGreaterThanOrEqual(MIN_TAP);
  });

  it('keeps every gig, its stars and the JAM button inside the panel', () => {
    for (const g of at.gigs) {
      expect(g.x - at.diameter / 2).toBeGreaterThanOrEqual(0);
      expect(g.x + at.diameter / 2).toBeLessThanOrEqual(width);
      expect(g.y - at.diameter / 2).toBeGreaterThanOrEqual(at.bandHeight);
    }
    expect(at.gigsBottom).toBeLessThan(at.jam.y);
    expect(at.jam.y + 42).toBeLessThanOrEqual(height);
  });

  it('never overlaps one gig with the next', () => {
    const [a, b, , , e] = at.gigs;
    expect((b?.x ?? 0) - (a?.x ?? 0)).toBeGreaterThanOrEqual(at.diameter);
    expect((e?.y ?? 0) - (a?.y ?? 0)).toBeGreaterThan(at.diameter);
  });

  it('keeps the pill and the name inside the band', () => {
    expect(at.pill.x).toBeLessThan(width);
    expect(at.nameLeft + at.nameMaxWidth).toBeLessThan(at.pill.x);
  });
});
