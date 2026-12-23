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

describe('the picture that stands for a launcher on a screen', () => {
  it('is its card once its new art is in and the card is loaded', () => {
    expect(showcaseKey('squirter', loaded('launcher_card_squirter'))).toBe(
      'launcher_card_squirter',
    );
    expect(showcaseKey('squirter', everything)).toBe('launcher_card_squirter');
  });

  it('is its hero picture where it is shown large, its card until the hero is in', () => {
    expect(showcaseKey('squirter', everything, true)).toBe('launcher_hero_squirter');
    expect(showcaseKey('squirter', loaded('launcher_card_squirter'), true)).toBe(
      'launcher_card_squirter',
    );
  });

  it("is today's picture while the card loads (a borrower's: the picture it borrows)", () => {
    expect(showcaseKey('squirter', nothing)).toBe(sideKey('squirter'));
    expect(showcaseKey('rocking_chair_flinger', nothing)).toBe('gun_cricket_bat_blaster');
    expect(showcaseKey('rocking_chair_flinger', everything)).toBe(
      'launcher_card_rocking_chair_flinger',
    );
  });

  it("is always today's picture for a launcher whose new art is not in, whatever is loaded", () => {
    for (const r of LAUNCHER_CATALOG.filter((x) => !x.artReady)) {
      expect(showcaseKey(r.id, everything), r.id).toBe(sideKey(r.id));
      expect(showcaseKey(r.id, everything, true), r.id).toBe(sideKey(r.id));
      expect(prizeWaitsFor(r.id), r.id).toBe(sideKey(r.id));
      expect(showcaseToFetch(r.id, nothing), r.id).toBeNull();
    }
  });

  it('knows a card or hero from a side picture, and what is still to fetch', () => {
    expect(isShowcaseArt('slime_slinger', 'launcher_card_slime_slinger')).toBe(true);
    expect(isShowcaseArt('slime_slinger', 'launcher_hero_slime_slinger')).toBe(true);
    expect(isShowcaseArt('slime_slinger', sideKey('slime_slinger'))).toBe(false);
    expect(isShowcaseArt('splashjr', 'launcher_card_splashjr')).toBe(false);
    expect(showcaseToFetch('slime_slinger', nothing)?.path).toBe(
      'sprites/launchers/slime_slinger/card.webp',
    );
    expect(showcaseToFetch('slime_slinger', nothing, true)?.path).toBe(
      'sprites/launchers/slime_slinger/hero.webp',
    );
    expect(showcaseToFetch('slime_slinger', everything)).toBeNull();
    for (const id of Object.keys(NEW_LAUNCHER_ART))
      expect(prizeWaitsFor(id), id).toBe(`launcher_card_${id}`);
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
