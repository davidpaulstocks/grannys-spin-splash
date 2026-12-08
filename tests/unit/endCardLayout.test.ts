import { describe, expect, it } from 'vitest';

import {
  CAGE_HEIGHT_WIDE,
  OFFER_ROW_HEIGHT,
  STAR_OUTLINE,
  endCardLayout,
  type EndCardParts,
} from '../../src/scenes/show/endCardLayout';

const COIN_ROW = 64;
const BUTTON_ROW = 156;
const ALMOST_ROW = 66;

/** The rows as [top, bottom] spans from the card's middle, sorted from the top. */
function rows(parts: EndCardParts, viewHeight: number) {
  const l = endCardLayout(parts, viewHeight);
  const star = l.starRadius + STAR_OUTLINE;
  const spans: number[][] = [
    [l.starY - Math.max(star, l.cageHeight / 2), l.starY + Math.max(star, l.cageHeight / 2)],
    [l.coinsY - COIN_ROW / 2, l.coinsY + COIN_ROW / 2],
    [l.buttonY - BUTTON_ROW / 2, l.buttonY + BUTTON_ROW / 2],
  ];
  if (parts.offer) spans.push([l.offerY - OFFER_ROW_HEIGHT / 2, l.offerY + OFFER_ROW_HEIGHT / 2]);
  if (parts.almost) spans.push([l.almostY - ALMOST_ROW / 2, l.almostY + ALMOST_ROW / 2]);
  return { l, spans: spans.sort((a, b) => (a[0] ?? 0) - (b[0] ?? 0)) };
}

describe('the end card layout', () => {
  const cases: EndCardParts[] = [
    { encore: false, almost: false, offer: true },
    { encore: false, almost: true, offer: true },
    { encore: true, almost: true, offer: true },
    { encore: false, almost: true, offer: false },
  ];
  for (const [name, height] of [
    ['sideways', 720],
    ['upright', 1280],
  ] as const) {
    for (const parts of cases) {
      it(`gives every row its own room (${name}, ${JSON.stringify(parts)})`, () => {
        const { l, spans } = rows(parts, height);
        for (let i = 1; i < spans.length; i++) {
          expect(spans[i]?.[0]).toBeGreaterThan(spans[i - 1]?.[1] ?? Infinity);
        }
        expect(spans[0]?.[0]).toBeGreaterThan(-l.height / 2);
        expect(spans[spans.length - 1]?.[1]).toBeLessThan(l.height / 2);
      });
    }
  }

  it('fits a short sideways view even with "Almost!", an offer and an Encore', () => {
    expect(
      endCardLayout({ encore: true, almost: true, offer: true }, 720).height,
    ).toBeLessThanOrEqual(700);
  });

  it('keeps the plain card as it was when there is nothing extra', () => {
    const l = endCardLayout({ encore: true, almost: false, offer: false }, 720);
    expect(l).toMatchObject({ width: 820, height: 500, starY: -150, coinsY: 14, buttonY: 150 });
  });

  it('gives the cage a height only on an "Almost!" card', () => {
    expect(endCardLayout({ encore: false, almost: false, offer: true }, 720).cageHeight).toBe(0);
    expect(endCardLayout({ encore: false, almost: true, offer: true }, 720).cageHeight).toBe(
      CAGE_HEIGHT_WIDE,
    );
  });
});
