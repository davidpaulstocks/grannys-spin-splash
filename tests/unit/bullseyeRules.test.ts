import { beforeEach, describe, expect, it } from 'vitest';

import {
  MEAN_ZONE_SHARE,
  PLACE_CAP_SEATS,
  ZONE_SHARE,
} from '../../src/scenes/concert/wallBuy/bullseye.data';
import {
  bonusShare,
  hitZone,
  notePaid,
  paidIn,
  resetPurse,
  stackedBonus,
  zoneBonus,
  zoneOfHit,
} from '../../src/scenes/concert/wallBuy/bullseyeRules';

describe('the archery target zones', () => {
  it('names the zone by how far from the centre, against the real radius', () => {
    expect(hitZone(0, 0, 60)).toBe('bullseye');
    expect(hitZone(10, 0, 60)).toBe('bullseye');
    expect(hitZone(12, 0, 60)).toBe('great');
    expect(hitZone(0, 36, 60)).toBe('great');
    expect(hitZone(0, 40, 60)).toBe('good');
    expect(hitZone(300, 0, 60)).toBe('good');
  });

  it('treats an unknown hit or a zero radius as GOOD', () => {
    expect(zoneOfHit(null, { x: 0, y: 0 }, 50)).toBe('good');
    expect(hitZone(0, 0, 0)).toBe('good');
    expect(zoneOfHit({ x: 101, y: 100 }, { x: 100, y: 100 }, 50)).toBe('bullseye');
  });

  it('pays more for a more central hit', () => {
    expect(bonusShare('bullseye')).toBeGreaterThan(bonusShare('great'));
    expect(bonusShare('great')).toBeGreaterThan(bonusShare('good'));
    expect(zoneBonus(1000, 'bullseye', 0)).toBe(600);
    expect(zoneBonus(1000, 'great', 0)).toBe(400);
    expect(zoneBonus(1000, 'good', 0)).toBe(200);
  });

  it('never pays past three seats of price in one place', () => {
    expect(zoneBonus(1000, 'bullseye', 2700)).toBe(300);
    expect(zoneBonus(1000, 'bullseye', 3000)).toBe(0);
    expect(zoneBonus(1000, 'bullseye', 9000)).toBe(0);
    let paid = 0;
    for (let i = 0; i < 20; i++) paid += zoneBonus(1000, 'bullseye', paid);
    expect(paid).toBeLessThanOrEqual(PLACE_CAP_SEATS * 1000);
  });

  it('a perfect catch never pays on top of a zone', () => {
    expect(stackedBonus(400, 50)).toBe(400);
    expect(stackedBonus(0, 50)).toBe(50);
  });

  it('keeps a purse per place', () => {
    resetPurse();
    notePaid('garden', 40);
    notePaid('garden', 10);
    expect(paidIn('garden')).toBe(50);
    expect(paidIn('kitchen')).toBe(0);
  });

  it('the modelled mean share sits between the least and the most', () => {
    expect(MEAN_ZONE_SHARE).toBeGreaterThanOrEqual(ZONE_SHARE.good);
    expect(MEAN_ZONE_SHARE).toBeLessThanOrEqual(ZONE_SHARE.bullseye);
  });

  beforeEach(() => resetPurse());
});
