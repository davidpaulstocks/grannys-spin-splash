import { describe, expect, it } from 'vitest';

import { DEFAULT_GUN_ID, GUN_DEFS } from '../../src/entities/gun/gun.data';
import {
  brushRadiusFor,
  brushScale,
  rungOf,
  soakPowerFor,
} from '../../src/scenes/restore/gifts/brushRules';
import { giftSpots, standHeight } from '../../src/scenes/restore/gifts/giftLayout';
import {
  boxOpens,
  boxProgress,
  cardCloses,
  giftsInPlace,
  nextGiftId,
  withOwned,
} from '../../src/scenes/restore/gifts/giftRules';
import {
  BRUSH_BASE_PX,
  BRUSH_MAX_SCALE,
  GIFT_OPEN_S,
  GIFT_PRESS_CLOSES_FROM_MS,
  GIFT_REVEAL_MS,
  GIFT_WAIT_MS,
  POWER_CAP,
} from '../../src/scenes/restore/restore.data';

const LADDER = GUN_DEFS.map((g) => g.id);
const STARTER = LADDER.slice(0, LADDER.indexOf(DEFAULT_GUN_ID) + 1);

describe('giftRules', () => {
  it('never skips a blaster and never passes the last, over places 1 to 25', () => {
    let owned = [...STARTER];
    const given: string[] = [];
    for (let place = 0; place < 25; place++) {
      for (let i = 0; i < giftsInPlace(place); i++) {
        const id = nextGiftId(LADDER, owned);
        if (id === null) break;
        given.push(id);
        owned = withOwned(owned, id);
      }
    }
    const first = LADDER.indexOf(DEFAULT_GUN_ID) + 1;
    expect(given).toEqual(LADDER.slice(first, first + given.length));
    expect(given.length).toBe(26);
    expect(new Set(given).size).toBe(given.length);
  });

  it('gives nothing when every blaster is owned', () => {
    expect(nextGiftId(LADDER, LADDER)).toBeNull();
  });

  it('gives the first unowned even when a later one is held', () => {
    const owned = [...STARTER, LADDER[STARTER.length + 2] ?? ''];
    expect(nextGiftId(LADDER, owned)).toBe(LADDER[STARTER.length]);
  });

  it('the Garden gives two, every other place one', () => {
    expect(giftsInPlace(0)).toBe(2);
    for (let p = 1; p < 25; p++) expect(giftsInPlace(p)).toBe(1);
  });

  it('the box opens on enough water or after the wait, not before', () => {
    expect(boxOpens(GIFT_OPEN_S - 0.01, GIFT_WAIT_MS - 1)).toBe(false);
    expect(boxOpens(GIFT_OPEN_S, 0)).toBe(true);
    expect(boxOpens(0, GIFT_WAIT_MS)).toBe(true);
    expect(boxProgress(GIFT_OPEN_S * 5)).toBe(1);
    expect(boxProgress(-1)).toBe(0);
  });

  it('the card closes by itself, and on a press only after the guard', () => {
    expect(cardCloses(GIFT_REVEAL_MS, false)).toBe(true);
    expect(cardCloses(GIFT_REVEAL_MS - 1, false)).toBe(false);
    expect(cardCloses(GIFT_PRESS_CLOSES_FROM_MS - 1, true)).toBe(false);
    expect(cardCloses(GIFT_PRESS_CLOSES_FROM_MS, true)).toBe(true);
  });
});

describe('brushRules', () => {
  it('rises with each rung from the starter, and is capped, for every gift of places 1 to 25', () => {
    let owned = [...STARTER];
    let lastRadius = brushRadiusFor(rungOf(LADDER, DEFAULT_GUN_ID, DEFAULT_GUN_ID));
    let lastPower = soakPowerFor(0);
    expect(lastRadius).toBe(BRUSH_BASE_PX);
    expect(lastPower).toBe(1);
    for (let place = 0; place < 25; place++) {
      for (let i = 0; i < giftsInPlace(place); i++) {
        const id = nextGiftId(LADDER, owned);
        if (id === null) break;
        owned = withOwned(owned, id);
        const rung = rungOf(LADDER, DEFAULT_GUN_ID, id);
        const radius = brushRadiusFor(rung);
        const power = soakPowerFor(rung);
        expect(radius).toBeGreaterThanOrEqual(lastRadius);
        expect(power).toBeGreaterThanOrEqual(lastPower);
        expect(radius).toBeLessThanOrEqual(BRUSH_BASE_PX * BRUSH_MAX_SCALE);
        expect(power).toBeLessThanOrEqual(POWER_CAP);
        lastRadius = radius;
        lastPower = power;
      }
    }
  });

  it('the first gift widens the trail by at least 8%', () => {
    const first = nextGiftId(LADDER, STARTER) ?? '';
    const rung = rungOf(LADDER, DEFAULT_GUN_ID, first);
    expect(rung).toBe(1);
    expect(brushRadiusFor(rung) / BRUSH_BASE_PX).toBeGreaterThanOrEqual(1.08);
  });

  it('is the starter brush for an unknown or lower blaster', () => {
    expect(rungOf(LADDER, DEFAULT_GUN_ID, 'nope')).toBe(0);
    expect(rungOf(LADDER, DEFAULT_GUN_ID, LADDER[0] ?? '')).toBe(0);
    expect(brushScale(-3)).toBe(1);
  });

  it('is capped for a very high blaster', () => {
    expect(brushScale(500)).toBe(BRUSH_MAX_SCALE);
    expect(soakPowerFor(500)).toBe(POWER_CAP);
  });
});

describe('giftLayout', () => {
  const cage = { x: 100, y: 900, width: 150, height: 190 };
  it('sideways: the box lands right of the stand, a little above the ground line', () => {
    const s = giftSpots({ x: 400, y: 1080 }, cage, false);
    expect(s.stand).toEqual({ x: 400, y: 1080 });
    expect(s.box.y).toBeLessThan(1080);
    expect(s.box.y).toBeGreaterThan(1060);
    expect(s.box.x).toBeGreaterThan(400);
  });
  it('upright: the stand is on the cage roof and the box above it, clear of the rig', () => {
    const s = giftSpots({ x: 400, y: 1080 }, cage, true);
    expect(s.stand.x).toBe(175);
    expect(s.stand.y).toBeLessThan(cage.y);
    expect(s.box.x).toBe(s.stand.x);
    expect(s.box.y).toBeLessThan(s.stand.y - standHeight());
  });
});
