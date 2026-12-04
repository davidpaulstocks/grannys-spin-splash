import { describe, expect, it } from 'vitest';

import { dotStrip, tourLayout, type TourView } from '../../src/scenes/tour/tourLayout';

describe('the Tour map sideways', () => {
  it('is where it has always been', () => {
    const at = tourLayout({ left: 0, right: 1280, top: 0, height: 720, portrait: false });
    expect(at.card).toEqual({ x: 640, y: 392, width: 980, height: 470 });
    expect(at.art).toEqual({ x: 390, y: 348, width: 400, height: 225 });
    expect(at.venueStars).toEqual({ x: 390, y: 524 });
    expect(at.nodes).toEqual({ x: 862, y: 392 });
    expect(at.lockedLine).toEqual({ x: 862, y: 580 });
    expect(at.jam).toEqual({ x: 390, y: 592 });
    expect(at.arrows).toEqual({ offsetX: 544, y: 392 });
    expect(at.dotsY).toBe(676);
    expect([at.back.x, at.starsPill.x]).toEqual([72, 1176]);
  });
});

describe.each([1280, 1560])('the Tour map upright on a %i-tall view', (height) => {
  const v: TourView = { left: 280, right: 1000, top: (720 - height) / 2, height, portrait: true };
  const at = tourLayout(v);
  const cardTop = at.card.y - at.card.height / 2;
  const cardBottom = at.card.y + at.card.height / 2;

  it('fits the card on the screen under the header', () => {
    expect(at.card.x - at.card.width / 2).toBeGreaterThanOrEqual(v.left + 16);
    expect(at.card.x + at.card.width / 2).toBeLessThanOrEqual(v.right - 16);
    // The header row (a 76 px back button) ends before the card's ribbon (27 above its top).
    expect(cardTop - 27).toBeGreaterThanOrEqual(at.headerY + 38 + 8);
    expect(at.arrows.y + 39).toBeLessThanOrEqual(v.top + v.height - 16);
    expect(at.arrows.y - 32).toBeGreaterThanOrEqual(cardBottom + 16);
  });

  it('stacks the picture, the stars, the gigs, the locked line and the Jam inside the card, in that order', () => {
    const artBottom = at.art.y + at.art.height / 2;
    // A gig node is about 76 across with stars beneath it; the rows stand 86 above and below the grid's middle.
    const nodesTop = at.nodes.y - 86 - 44;
    const nodesBottom = at.nodes.y + 86 + 60;
    expect(at.art.y - at.art.height / 2).toBeGreaterThanOrEqual(cardTop + 40);
    expect(at.venueStars.y - 26).toBeGreaterThanOrEqual(artBottom + 8);
    expect(nodesTop).toBeGreaterThanOrEqual(at.venueStars.y + 26 + 8);
    expect(at.lockedLine.y - 15).toBeGreaterThanOrEqual(nodesBottom);
    expect(at.jam.y - 32).toBeGreaterThanOrEqual(at.lockedLine.y + 15);
    expect(at.jam.y + 40).toBeLessThanOrEqual(cardBottom - 16);
    // Four gigs across (118 apart) fit the card.
    expect(1.5 * 118 + 44).toBeLessThanOrEqual(at.card.width / 2 - 16);
  });
});

describe('the page dots', () => {
  it('stand as they always did while they fit', () => {
    expect(dotStrip(7, false)).toEqual({ spacing: 30, radius: 8 });
    expect(dotStrip(25, false)).toEqual({ spacing: 30, radius: 8 });
    expect(dotStrip(7, true)).toEqual({ spacing: 30, radius: 8 });
  });

  it('squeeze up between the page arrows for twenty-five worlds upright', () => {
    const strip = dotStrip(25, true);
    // The arrows stand 270 either side of the middle and are 76 across.
    expect(25 * strip.spacing).toBeLessThanOrEqual(2 * 270 - 76 - 16);
    expect(strip.radius * 2).toBeLessThan(strip.spacing);
    expect(strip.radius).toBeGreaterThanOrEqual(4);
  });
});
