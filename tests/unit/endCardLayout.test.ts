import { describe, expect, it } from 'vitest';

import {
  STAR_OUTLINE,
  blasterBlockHeight,
  endCardLayout,
} from '../../src/scenes/show/endCardLayout';

/** The rows as [top, bottom] spans from the card's middle. */
function rows(chest: boolean, viewHeight: number) {
  const l = endCardLayout(chest, false, viewHeight);
  const star = l.starRadius + STAR_OUTLINE;
  const spans = [
    [l.starY - star, l.starY + star],
    [l.coinsY - 36, l.coinsY + 36],
    [l.buttonY - 78, l.buttonY + 78],
  ];
  if (chest) {
    spans.push([l.blasterY - l.blockHeight / 2, l.blasterY + l.blockHeight / 2]);
  }
  return { l, spans: spans.sort((a, b) => (a[0] ?? 0) - (b[0] ?? 0)) };
}

describe('the end card layout', () => {
  for (const [name, height] of [
    ['sideways', 720],
    ['upright', 1280],
  ] as const) {
    it(`gives the stars, blaster, coins and buttons their own room (${name})`, () => {
      const { l, spans } = rows(true, height);
      for (let i = 1; i < spans.length; i++) {
        expect(spans[i]?.[0]).toBeGreaterThan(spans[i - 1]?.[1] ?? Infinity);
      }
      expect(spans[0]?.[0]).toBeGreaterThan(-l.height / 2);
      expect(spans[spans.length - 1]?.[1]).toBeLessThan(l.height / 2);
    });
  }

  it('fits a short sideways view', () => {
    expect(endCardLayout(true, false, 720).height).toBeLessThanOrEqual(700);
  });

  it('keeps the plain card as it was when there is no chest', () => {
    const l = endCardLayout(false, true, 720);
    expect(l).toMatchObject({ width: 820, height: 500, starY: -150, coinsY: 14, buttonY: 150 });
  });

  it('stacks a blaster block from its flag to its name', () => {
    expect(blasterBlockHeight(130)).toBeGreaterThan(130);
  });
});
