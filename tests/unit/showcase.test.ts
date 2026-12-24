/**
 * Which picture stands for a launcher on a screen. Art is passed daily, so the examples are picked
 * at run time from the data (a launcher passed, a passed one that used to borrow, one not passed),
 * and a check whose example does not exist today skips.
 */

import { describe, expect, it } from 'vitest';

import {
  isShowcaseArt,
  prizeWaitsFor,
  showcaseFit,
  showcaseKey,
  showcaseToFetch,
} from '../../src/scenes/carnival/launchers/art/showcase';
import { NEW_LAUNCHER_ART } from '../../src/scenes/carnival/launchers/art/newArt.data';
import { LAUNCHER_CATALOG } from '../../src/scenes/carnival/launchers/catalogRules';
import { sideKey } from '../../src/scenes/carnival/launchers/launcherDefs';

const loaded =
  (...keys: string[]) =>
  (k: string): boolean =>
    keys.includes(k);
const everything = (): boolean => true;
const nothing = (): boolean => false;

/** A launcher passed today, one passed that used to borrow another's pictures, and those not passed. */
const READY = Object.keys(NEW_LAUNCHER_ART)[0];
const BORROWER = LAUNCHER_CATALOG.find((r) => r.isNew && r.artReady);
const NOT_READY = LAUNCHER_CATALOG.filter((r) => !r.artReady);

describe('the picture that stands for a launcher on a screen', () => {
  it.skipIf(READY === undefined)(
    'is its card once its new art is in and the card is loaded, its hero where shown large',
    () => {
      const id = READY as string;
      const card = `launcher_card_${id}`;
      expect(showcaseKey(id, loaded(card))).toBe(card);
      expect(showcaseKey(id, everything)).toBe(card);
      expect(showcaseKey(id, everything, true)).toBe(`launcher_hero_${id}`);
      expect(showcaseKey(id, loaded(card), true)).toBe(card);
      // Never today's side picture while the card loads: the card's key, not yet in (the caller hides it).
      expect(showcaseKey(id, nothing)).toBe(card);
      expect(showcaseKey(id, loaded(sideKey(id)))).toBe(card);
    },
  );

  it.skipIf(BORROWER === undefined)(
    "is never a borrower's old picture, even while its card loads",
    () => {
      const r = BORROWER;
      if (!r) return;
      expect(showcaseKey(r.id, loaded(sideKey(r.id)))).toBe(`launcher_card_${r.id}`);
      expect(sideKey(r.id)).toBe(sideKey(r.artId));
      expect(showcaseKey(r.id, everything)).toBe(`launcher_card_${r.id}`);
    },
  );

  it.skipIf(NOT_READY.length === 0)(
    "is always today's picture for a launcher whose new art is not in, whatever is loaded",
    () => {
      for (const r of NOT_READY) {
        expect(showcaseKey(r.id, everything), r.id).toBe(sideKey(r.id));
        expect(showcaseKey(r.id, everything, true), r.id).toBe(sideKey(r.id));
        expect(prizeWaitsFor(r.id), r.id).toBe(sideKey(r.id));
        expect(showcaseToFetch(r.id, nothing), r.id).toBeNull();
        expect(isShowcaseArt(r.id, `launcher_card_${r.id}`), r.id).toBe(false);
      }
    },
  );

  it('knows a card or hero from a side picture, and what is still to fetch', () => {
    for (const id of Object.keys(NEW_LAUNCHER_ART)) {
      expect(isShowcaseArt(id, `launcher_card_${id}`), id).toBe(true);
      expect(isShowcaseArt(id, `launcher_hero_${id}`), id).toBe(true);
      expect(isShowcaseArt(id, sideKey(id)), id).toBe(false);
      expect(showcaseToFetch(id, nothing)?.path, id).toBe(`sprites/launchers/${id}/card.webp`);
      expect(showcaseToFetch(id, nothing, true)?.path, id).toBe(
        `sprites/launchers/${id}/hero.webp`,
      );
      expect(showcaseToFetch(id, everything), id).toBeNull();
      expect(prizeWaitsFor(id), id).toBe(`launcher_card_${id}`);
    }
  });
});

describe('how big a collectible picture is drawn', () => {
  it('fits a card by its longer side, so a tall card stands in a square', () => {
    expect(showcaseFit(230, 400, 475, true)).toBeCloseTo(230 / 475);
    expect(showcaseFit(230, 400, 260, true)).toBeCloseTo(230 / 400);
  });

  it("fits today's side picture by its width, exactly as before", () => {
    expect(showcaseFit(230, 300, 120, false)).toBeCloseTo(230 / 300);
    expect(showcaseFit(230, 100, 400, false)).toBeCloseTo(230 / 100);
    expect(Number.isFinite(showcaseFit(230, 0, 0, true))).toBe(true);
  });
});
