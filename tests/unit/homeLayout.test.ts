import { describe, expect, it } from 'vitest';

import {
  CARD_HEIGHT,
  CARD_RIBBON_RISE,
  CARD_WIDTH,
  GRANNY_ASPECT,
  PLAY_HEIGHT,
  homeLayout,
} from '../../src/scenes/home/homeLayout';
import { MIN_TAP, menuBottom, menuTop, type MenuView } from '../../src/ui/menu/menuFrame';

/** The view for a screen `width` x `height` logical px, as utils/view.ts gives it. */
function viewOf(width: number, height: number): MenuView {
  return {
    left: (1280 - width) / 2,
    right: (1280 + width) / 2,
    top: (720 - height) / 2,
    bottom: (720 + height) / 2,
    portrait: height > width,
  };
}

const SCREENS: readonly [string, MenuView][] = [
  ['small upright', viewOf(720, 1280)],
  ['tall upright', viewOf(720, 1560)],
  ['sideways', viewOf(1280, 720)],
  ['long sideways', viewOf(1560, 720)],
];

interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}
const box = (x: number, y: number, w: number, h: number): Box => ({
  left: x - w / 2,
  right: x + w / 2,
  top: y - h / 2,
  bottom: y + h / 2,
});
const overlap = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

describe('homeLayout', () => {
  for (const [name, v] of SCREENS) {
    describe(name, () => {
      const at = homeLayout(v);
      const cards = at.cards.map((c) =>
        box(c.x, c.y - CARD_RIBBON_RISE / 2, CARD_WIDTH, CARD_HEIGHT + CARD_RIBBON_RISE),
      );
      const granny = box(
        at.granny.x,
        at.granny.y,
        at.granny.height * GRANNY_ASPECT,
        at.granny.height,
      );
      const play = box(at.play.x, at.play.y, at.play.minWidth, PLAY_HEIGHT);
      const everything: [string, Box][] = [
        ['granny', granny],
        ['play', play],
        ...cards.map((c, i): [string, Box] => [`card ${i}`, c]),
      ];

      it('keeps everything inside the screen and the frame', () => {
        const top = v.portrait ? menuTop(v) : v.top;
        const bottom = v.portrait ? menuBottom(v) : v.bottom;
        for (const [label, b] of everything) {
          expect(b.left, label).toBeGreaterThanOrEqual(v.left);
          expect(b.right, label).toBeLessThanOrEqual(v.right);
          expect(b.top, label).toBeGreaterThanOrEqual(top);
          expect(b.bottom, label).toBeLessThanOrEqual(bottom);
        }
        for (const p of [at.coins, at.stars, at.gift, at.title]) {
          expect(p.y).toBeGreaterThanOrEqual(top);
        }
        expect(at.gift.x).toBeLessThan(v.right);
      });

      it('overlaps nothing', () => {
        for (let i = 0; i < everything.length; i++) {
          for (let j = i + 1; j < everything.length; j++) {
            expect(
              overlap(everything[i][1], everything[j][1]),
              `${everything[i][0]} / ${everything[j][0]}`,
            ).toBe(false);
          }
        }
      });

      it('keeps Granny big and the cards tappable', () => {
        expect(at.granny.height).toBeGreaterThanOrEqual(360);
        expect(CARD_WIDTH).toBeGreaterThanOrEqual(MIN_TAP);
        expect(CARD_HEIGHT).toBeGreaterThanOrEqual(MIN_TAP);
      });

      it('keeps the title clear of Granny', () => {
        const title = box(at.title.x, at.title.y, 400, at.title.height);
        expect(overlap(title, granny)).toBe(false);
      });
    });
  }
});
