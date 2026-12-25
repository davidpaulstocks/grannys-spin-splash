import { describe, expect, it } from 'vitest';

import { BAND_INSTRUMENT, BAND_LAYOUT } from '../../src/scenes/carnival/band/band.data';
import {
  bandCards,
  bandLayout,
  freedTotal,
  powerAt,
  rarityAt,
} from '../../src/scenes/carnival/band/bandRules';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { MIN_TAP } from '../../src/ui/menu/menuFrame';

describe('the band collection', () => {
  it('has one card a place, each with a name and an instrument', () => {
    const cards = bandCards({});
    expect(cards).toHaveLength(MAP_PLACES.length);
    for (const c of cards) {
      expect(c.name.length).toBeGreaterThan(0);
      expect(BAND_INSTRUMENT[c.placeId]).toBe(c.instrument);
      expect(c.freed).toBe(false);
    }
    expect(freedTotal(cards)).toBe(0);
  });

  it('rises from common at the start to legendary at the end, never falling', () => {
    const order = ['common', 'rare', 'epic', 'legendary'];
    expect(rarityAt(0)).toBe('common');
    expect(rarityAt(MAP_PLACES.length - 1)).toBe('legendary');
    for (let i = 1; i < MAP_PLACES.length; i++) {
      expect(order.indexOf(rarityAt(i))).toBeGreaterThanOrEqual(order.indexOf(rarityAt(i - 1)));
    }
  });

  it('reads freed and shiny from the stars the save keeps', () => {
    const cards = bandCards({ carnivalFreed: { garden: 3, kitchen: 2, workshop: 0 } });
    expect(cards[0]).toMatchObject({ freed: true, shiny: true });
    expect(cards[1]).toMatchObject({ freed: true, shiny: false });
    expect(cards[2]).toMatchObject({ freed: false, shiny: false });
    expect(freedTotal(cards)).toBe(2);
  });

  it('gives a shiny singer more power, and later singers more than earlier ones', () => {
    expect(powerAt(0, true)).toBeGreaterThan(powerAt(0, false));
    for (let i = 1; i < MAP_PLACES.length; i++) {
      expect(powerAt(i, false)).toBeGreaterThanOrEqual(powerAt(i - 1, false));
    }
  });

  const views = [
    {
      name: 'phone upright',
      v: { width: 720, height: 1558, left: 280, top: -419, portrait: true },
    },
    { name: 'desktop', v: { width: 1280, height: 720, left: 0, top: 0, portrait: false } },
    { name: 'wide phone', v: { width: 1560, height: 720, left: -140, top: 0, portrait: false } },
  ];
  for (const { name, v } of views) {
    it(`lays out big cards inside the screen (${name})`, () => {
      const l = bandLayout(v, 56, 40);
      const g = l.grid;
      expect(g.columns).toBe(
        v.portrait ? BAND_LAYOUT.columns.portrait : BAND_LAYOUT.columns.landscape,
      );
      expect(g.tileW).toBeGreaterThanOrEqual(MIN_TAP);
      expect(g.x).toBeGreaterThanOrEqual(v.left + BAND_LAYOUT.side - 1);
      expect(g.x + g.width).toBeLessThanOrEqual(v.left + v.width - BAND_LAYOUT.side + 1);
      expect(g.y + g.height).toBeLessThanOrEqual(v.top + v.height);
      expect(l.back.d).toBeGreaterThanOrEqual(MIN_TAP);
      expect(l.big.y - l.big.h / 2).toBeGreaterThan(v.top);
      expect(l.big.y + l.big.h / 2).toBeLessThan(v.top + v.height);
      expect(l.big.w).toBeLessThanOrEqual(v.width);
    });
  }
});
