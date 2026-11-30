import { describe, expect, it } from 'vitest';

import { homeLayout, type HomeView } from '../../src/scenes/home/homeLayout';

const sideways = (width: number): HomeView => ({
  left: (1280 - width) / 2,
  right: (1280 + width) / 2,
  top: 0,
  bottom: 720,
  height: 720,
  portrait: false,
});
const upright = (height: number): HomeView => ({
  left: 280,
  right: 1000,
  top: (720 - height) / 2,
  bottom: (720 + height) / 2,
  height,
  portrait: true,
});

interface Box {
  readonly name: string;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}
const box = (name: string, x: number, y: number, w: number, h: number): Box => ({
  name,
  left: x - w / 2,
  right: x + w / 2,
  top: y - h / 2,
  bottom: y + h / 2,
});
const overlap = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

describe('Home sideways', () => {
  it('is where it has always been on a 16:9 screen', () => {
    const at = homeLayout(sideways(1280));
    expect(at.coins).toEqual({ x: 104, y: 50 });
    expect(at.gift).toEqual({ x: 1104, y: 54 });
    expect(at.granny).toEqual({ x: 380, y: 350, height: 400 });
    expect(at.card).toEqual({ x: 890, y: 302 });
    expect(at.play).toEqual({ x: 890, y: 524, minWidth: 420 });
    expect(at.stripY).toBe(652);
    expect(at.stripPageSize).toBe(5);
    expect(at.stripArrowsY).toBeNull();
  });

  it('moves only the edge-pinned pieces out on a wide phone', () => {
    const at = homeLayout(sideways(1560));
    expect(at.coins.x).toBe(-140 + 104);
    expect(at.gift.x).toBe(1420 - 176);
    expect(at.card.x).toBe(890);
    expect(at.granny.x).toBe(380);
  });
});

describe.each([1280, 1560])('Home upright on a %i-tall view', (height) => {
  const v = upright(height);
  const at = homeLayout(v);
  // Sizes of the pieces (their own files): pills 150x52, gift about 220x58, ALL GIGS 64 with its
  // caption, the wordmark about 250x88, SHOP about 120x64, the "saving for" strip 224x156 with its
  // ribbon, Granny about 0.58 as wide as tall, the tag 400x52, the gig card 480x336 with its
  // ribbon, PLAY 400x99, JAM 110x64, a tile 216x132, an arrow 48.
  const boxes: Box[] = [
    box('coins', at.coins.x, at.coins.y, 150, 52),
    box('stars', at.stars.x, at.stars.y, 150, 52),
    box('gift', at.gift.x, at.gift.y, 220, 58),
    box('all gigs', at.allGigs.x, at.allGigs.y + 12, 96, 96),
    box('title', at.title.x, at.title.y, 250, 88),
    box('shop', at.shop.x, at.shop.y, 120, 64),
    box('saving', at.saving.x, at.saving.y - 13, 224, 183),
    box('granny', at.granny.x, at.granny.y, at.granny.height * 0.58, at.granny.height),
    box('card', at.card.x, at.card.y - 13, 480, 363),
    box('play', at.play.x, at.play.y + 7, at.play.minWidth, 99),
    box('jam', at.jam.x, at.jam.y + 6, 110, 64),
    box('strip', 640, at.stripY - 4, 3 * 216 + 2 * 16, 132),
  ];

  it('keeps every piece on the screen', () => {
    for (const b of boxes) {
      expect(b.left, b.name).toBeGreaterThanOrEqual(v.left + 8);
      expect(b.right, b.name).toBeLessThanOrEqual(v.right - 8);
      expect(b.top, b.name).toBeGreaterThanOrEqual(v.top + 8);
      expect(b.bottom, b.name).toBeLessThanOrEqual(v.bottom);
    }
  });

  it('lets nothing overlap', () => {
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i] as Box;
        const b = boxes[j] as Box;
        expect(overlap(a, b), `${a.name} over ${b.name}`).toBe(false);
      }
    }
  });

  it('shows three tiles with the arrows above the ends of the strip, under PLAY', () => {
    expect(at.stripPageSize).toBe(3);
    const arrowsY = at.stripArrowsY ?? 0;
    expect(arrowsY + 24).toBeLessThanOrEqual(at.stripY - 62 - 8);
    expect(arrowsY - 24).toBeGreaterThanOrEqual(at.play.y + 42 + 15);
  });
});
