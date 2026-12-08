import { describe, expect, it } from 'vitest';

import { CARD_HEIGHT, CARD_WIDTH } from '../../src/scenes/home/homeLayout';
import { mapLayout } from '../../src/scenes/map/mapLayout';
import {
  OFFER_BUY_HEIGHT,
  OFFER_CLOSE_ZONE,
  OFFER_HEIGHT,
  OFFER_PICTURE_SIZE,
  OFFER_WIDTH,
  offerLayout,
} from '../../src/scenes/map/offerLayout';
import { MIN_TAP } from '../../src/ui/menu/menuFrame';
import { PLACE_SIZE } from '../../src/scenes/map/mapMarks';
import type { MenuView } from '../../src/ui/menu/menuFrame';

const VIEWS: Record<string, MenuView> = {
  sideways: { left: 0, right: 1280, top: 0, bottom: 720, portrait: false },
  wide: { left: -140, right: 1420, top: 0, bottom: 720, portrait: false },
  upright: { left: 280, right: 1000, top: -100, bottom: 1380, portrait: true },
  tablet: { left: 120, right: 1160, top: 0, bottom: 1280, portrait: true },
};

describe('the map offer layout', () => {
  for (const [name, v] of Object.entries(VIEWS)) {
    it(`${name}: stands above the cards inside the view, clear of the play button`, () => {
      const layout = mapLayout(v);
      const o = offerLayout(v, layout);
      const left = o.panel.x - o.panel.width / 2;
      const right = o.panel.x + o.panel.width / 2;
      const top = o.panel.y - o.panel.height / 2;
      const bottom = o.panel.y + o.panel.height / 2;
      const cardTop = layout.cards[1].y - (CARD_HEIGHT * layout.cardScale) / 2;
      expect(bottom).toBeLessThan(cardTop);
      expect(left).toBeGreaterThanOrEqual(v.left);
      expect(right).toBeLessThanOrEqual(v.right);
      expect(top).toBeGreaterThan(v.top);
      expect(o.panel.width).toBe(OFFER_WIDTH);
      expect(o.panel.height).toBe(OFFER_HEIGHT);
      // The play button's top edge is clear in the upright layout, where it shares the cards' row.
      const playTop = layout.play.y - 70;
      expect(bottom).toBeLessThan(playTop);
    });

    it(`${name}: the picture, the button and the cross fit inside it`, () => {
      const o = offerLayout(v, mapLayout(v));
      const top = o.panel.y - o.panel.height / 2;
      const bottom = o.panel.y + o.panel.height / 2;
      expect(o.picture.y - OFFER_PICTURE_SIZE / 2).toBeGreaterThanOrEqual(top);
      expect(o.buy.y + OFFER_BUY_HEIGHT / 2).toBeLessThanOrEqual(bottom);
      expect(o.picture.y + OFFER_PICTURE_SIZE / 2).toBeLessThanOrEqual(
        o.buy.y - OFFER_BUY_HEIGHT / 2 + 8,
      );
      expect(OFFER_BUY_HEIGHT).toBeGreaterThanOrEqual(MIN_TAP);
      expect(OFFER_PICTURE_SIZE).toBeGreaterThanOrEqual(150);
      expect(OFFER_CLOSE_ZONE).toBeGreaterThanOrEqual(MIN_TAP);
    });
  }

  it("sideways: the right edge is the BLASTER card's, short of where the next place may stand", () => {
    const v = VIEWS.sideways as MenuView;
    const layout = mapLayout(v);
    const o = offerLayout(v, layout);
    const cardRight = layout.cards[1].x + (CARD_WIDTH * layout.cardScale) / 2;
    expect(o.panel.x + o.panel.width / 2).toBeLessThanOrEqual(cardRight + 8);
    expect(cardRight + PLACE_SIZE / 2).toBeLessThan(
      layout.focus * (v.right - v.left) + v.left + PLACE_SIZE,
    );
    expect(o.focus).toBeNull();
  });

  it('upright: it stands above the plate and asks the map to open the next place above itself', () => {
    const v = VIEWS.upright as MenuView;
    const layout = mapLayout(v);
    const o = offerLayout(v, layout);
    expect(o.panel.y + o.panel.height / 2).toBeLessThan(layout.name.y - 28);
    expect(o.focus).not.toBeNull();
    expect(o.focus as number).toBeLessThan(layout.focus);
  });
});
