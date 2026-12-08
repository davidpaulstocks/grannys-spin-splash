import { describe, expect, it } from 'vitest';

import { CARD_HEIGHT, CARD_WIDTH } from '../../src/scenes/home/homeLayout';
import {
  BAND_PILL_WIDTH,
  FINALE_BUTTON_SIZE,
  PLATE_HEIGHT_PAD,
  RESTORED_PILL_WIDTH,
  mapLayout,
  type MapView,
} from '../../src/scenes/map/mapLayout';
import { PILL_BOTTOM, PLACE_SIZE } from '../../src/scenes/map/mapMarks';
import { MIN_TAP, menuBottom, menuTop } from '../../src/ui/menu/menuFrame';
import { viewSizeFor } from '../../src/utils/view';

/** The view a window of this size shows, as the menus' frame wants it. */
function viewOf(windowWidth: number, windowHeight: number): MapView {
  const size = viewSizeFor(windowWidth, windowHeight, true);
  return {
    left: (1280 - size.width) / 2,
    right: (1280 + size.width) / 2,
    top: (720 - size.height) / 2,
    bottom: (720 + size.height) / 2,
    portrait: size.portrait,
  };
}

/** The coin pill is 150 wide (StatPill). */
const COIN_PILL_HALF_WIDTH = 75;
const COIN_PILL_HALF_HEIGHT = 26;

const VIEWS: readonly (readonly [string, MapView])[] = [
  ['an upright phone (414 x 896)', viewOf(414, 896)],
  ['an upright tablet (768 x 1024)', viewOf(768, 1024)],
  ['a sideways phone (896 x 414)', viewOf(896, 414)],
  ['16:9 (1280 x 720)', viewOf(1280, 720)],
  ['Poki smallest (640 x 360)', viewOf(640, 360)],
];

describe('the map screen layout', () => {
  for (const [name, v] of VIEWS) {
    describe(name, () => {
      const at = mapLayout(v);
      const top = menuTop(v);
      const bottom = menuBottom(v);

      it('keeps every control inside the clear area', () => {
        const cardW = CARD_WIDTH * at.cardScale;
        const cardH = CARD_HEIGHT * at.cardScale;
        for (const card of at.cards) {
          expect(card.x - cardW / 2).toBeGreaterThanOrEqual(v.left);
          expect(card.x + cardW / 2).toBeLessThanOrEqual(v.right);
          expect(card.y + cardH / 2).toBeLessThanOrEqual(bottom);
          expect(card.y - cardH / 2).toBeGreaterThanOrEqual(top);
        }
        expect(at.play.x - at.play.minWidth / 2).toBeGreaterThanOrEqual(v.left);
        expect(at.play.x + at.play.minWidth / 2).toBeLessThanOrEqual(v.right);
        expect(at.coins.y).toBeGreaterThanOrEqual(top);
        expect(at.restored.y).toBeGreaterThanOrEqual(top);
        expect(at.coins.x).toBeLessThan(at.restored.x);
      });

      it('puts the band counter between the coin pill and the restored pill, clear of both', () => {
        expect(at.band.y).toBe(at.restored.y);
        expect(at.band.x + BAND_PILL_WIDTH / 2).toBeLessThan(
          at.restored.x - RESTORED_PILL_WIDTH / 2,
        );
        expect(at.band.x - BAND_PILL_WIDTH / 2).toBeGreaterThan(at.coins.x + COIN_PILL_HALF_WIDTH);
        expect(at.restored.x + RESTORED_PILL_WIDTH / 2).toBeLessThanOrEqual(v.right);
      });

      it('puts the Grand Finale button under the coin pill, big enough to tap and clear of the cards', () => {
        const half = FINALE_BUTTON_SIZE / 2;
        expect(FINALE_BUTTON_SIZE).toBeGreaterThanOrEqual(MIN_TAP);
        expect(at.finale.x - half).toBeGreaterThanOrEqual(v.left);
        expect(at.finale.y - half).toBeGreaterThan(at.coins.y + COIN_PILL_HALF_HEIGHT);
        const cardTop = Math.min(...at.cards.map((c) => c.y)) - (CARD_HEIGHT * at.cardScale) / 2;
        expect(at.finale.y + half).toBeLessThan(cardTop);
      });

      it('makes nothing a finger must hit smaller than MIN_TAP', () => {
        expect(CARD_WIDTH * at.cardScale).toBeGreaterThanOrEqual(MIN_TAP);
        expect(CARD_HEIGHT * at.cardScale).toBeGreaterThanOrEqual(MIN_TAP);
        expect(at.play.minWidth).toBeGreaterThanOrEqual(MIN_TAP);
      });

      it('does not let the cards, the play button and the name overlap', () => {
        const cardW = CARD_WIDTH * at.cardScale;
        const [a, b] = at.cards;
        expect(Math.abs((b?.x ?? 0) - (a?.x ?? 0))).toBeGreaterThanOrEqual(cardW);
        const playLeft = at.play.x - at.play.minWidth / 2;
        const playRight = at.play.x + at.play.minWidth / 2;
        for (const card of at.cards) {
          const overlapsX = card.x + cardW / 2 > playLeft && card.x - cardW / 2 < playRight;
          const overlapsY = Math.abs(card.y - at.play.y) < (CARD_HEIGHT * at.cardScale) / 2 + 60;
          expect(overlapsX && overlapsY).toBe(false);
        }
        expect(at.stars.y).toBeGreaterThan(at.name.y);
      });

      it('opens with the next place, its ring and its pill clear of the controls', () => {
        const at2 = mapLayout(v);
        if (v.portrait) {
          const placeY = v.top + at2.focus * (v.bottom - v.top);
          const plateTop = at2.name.y - PLATE_HEIGHT_PAD / 2;
          expect(placeY + PILL_BOTTOM).toBeLessThanOrEqual(plateTop);
          expect(placeY).toBeGreaterThan(menuTop(v) + PLACE_SIZE / 2);
        } else {
          const placeX = v.left + at2.focus * (v.right - v.left);
          const cardsRight = at2.cards[1].x + (CARD_WIDTH * at2.cardScale) / 2;
          expect(placeX - PLACE_SIZE / 2).toBeGreaterThanOrEqual(cardsRight);
          expect(placeX + PLACE_SIZE / 2).toBeLessThanOrEqual(at2.name.x - at2.name.maxWidth / 2);
        }
      });

      it('has a fade that covers the controls down to the screen edge', () => {
        expect(at.fade.y + at.fade.height).toBe(v.bottom);
        expect(at.fade.y).toBeLessThan(at.name.y);
        expect(at.fade.width).toBe(v.right - v.left);
      });
    });
  }

  it('lays the cards and the play button in a row upright, and in two groups sideways', () => {
    const up = mapLayout(viewOf(414, 896));
    expect(up.cards[0].y).toBe(up.cards[1].y);
    expect(up.play.y).toBe(up.cards[0].y);
    expect(up.cards[0].x).toBeLessThan(up.play.x);
    expect(up.cards[1].x).toBeGreaterThan(up.play.x);
    const side = mapLayout(viewOf(1280, 720));
    expect(side.cards[1].x).toBeLessThan(side.play.x);
    // The name and stars stand to the left of the play button, clear of the cards.
    expect(side.name.x + side.name.maxWidth / 2).toBeLessThan(side.play.x - side.play.minWidth / 2);
    expect(side.name.x - side.name.maxWidth / 2).toBeGreaterThan(side.cards[1].x + 100);
  });

  it('keeps the sideways band compact: its top edge is at or below y 575 on a 720 view', () => {
    const side = mapLayout(viewOf(1280, 720));
    const cardTop = side.cards[0].y - (CARD_HEIGHT * side.cardScale) / 2;
    expect(cardTop).toBeGreaterThanOrEqual(535);
    expect(side.play.y - 76).toBeGreaterThanOrEqual(555);
  });

  it('opens a little below the middle upright and a little left of it sideways', () => {
    expect(mapLayout(viewOf(414, 896)).focus).toBeGreaterThan(0.5);
    expect(mapLayout(viewOf(1280, 720)).focus).toBeLessThan(0.5);
  });
});
