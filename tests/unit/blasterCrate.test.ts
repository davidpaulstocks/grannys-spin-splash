import { afterEach, describe, expect, it } from 'vitest';

import {
  cappedBank,
  capBankOnLoad,
  isPaused,
  markBlasterBought,
  pauseLeftMs,
  pauseShare,
  resetBankCap,
  resetBlasterPause,
  sinceBlasterBought,
} from '../../src/scenes/concert/blasterPause';
import { BLASTER_PAUSE_MS } from '../../src/scenes/concert/blasterPause.data';
import {
  crateSpot,
  slackAt,
  wallCircles,
  type CrateSearch,
} from '../../src/scenes/concert/wallBuy/crateRules';
import { CRATE_CHARGE } from '../../src/scenes/concert/wallBuy/crate.data';
import { addWater, EMPTY_CHARGE, isCharged } from '../../src/scenes/concert/wallBuy/ghostCharge';
import { GhostPort } from '../../src/scenes/concert/wallBuy/GhostPort';
import { SaveManager } from '../../src/systems/SaveManager';

afterEach(() => {
  resetBlasterPause();
  resetBankCap();
});

describe('the pause after a blaster', () => {
  it('lasts about twenty seconds, counted from the purchase', () => {
    expect(BLASTER_PAUSE_MS).toBeGreaterThanOrEqual(15_000);
    expect(pauseLeftMs(0)).toBe(BLASTER_PAUSE_MS);
    expect(isPaused(1000)).toBe(true);
    expect(isPaused(BLASTER_PAUSE_MS)).toBe(false);
    expect(isPaused(null)).toBe(false);
    expect(pauseShare(BLASTER_PAUSE_MS / 2)).toBeCloseTo(0.5);
    expect(pauseShare(null)).toBe(1);
  });

  it('remembers the last purchase', () => {
    expect(sinceBlasterBought(500)).toBeNull();
    markBlasterBought(100);
    expect(sinceBlasterBought(600)).toBe(500);
  });
});

describe('the bank cap at load', () => {
  it('cuts only a bank above twice the next blaster, and never raises one', () => {
    expect(cappedBank(1_000_000, 1000)).toBe(2000);
    expect(cappedBank(1500, 1000)).toBe(1500);
    expect(cappedBank(10, 1000)).toBe(10);
    expect(cappedBank(99, null)).toBe(99);
  });

  it('applies once per page load and not to a test save', () => {
    const save = { ...new SaveManager().load(), vault: 50_000 };
    expect(capBankOnLoad(save, 1000, true).vault).toBe(50_000);
    expect(capBankOnLoad(save, 1000, false).vault).toBe(2000);
    expect(capBankOnLoad(save, 1000, false).vault).toBe(50_000);
  });
});

describe('the crate as a water target', () => {
  it('opens on about 0.8 s of water or three blasts, and no sooner', () => {
    let c = EMPTY_CHARGE;
    c = addWater(c, CRATE_CHARGE.tapMs, CRATE_CHARGE.buyMs);
    c = addWater(c, CRATE_CHARGE.tapMs, CRATE_CHARGE.buyMs);
    expect(isCharged(c, CRATE_CHARGE.buyMs)).toBe(false);
    c = addWater(c, CRATE_CHARGE.tapMs, CRATE_CHARGE.buyMs);
    expect(isCharged(c, CRATE_CHARGE.buyMs)).toBe(true);
    expect(CRATE_CHARGE.buyMs).toBeGreaterThanOrEqual(700);
    expect(CRATE_CHARGE.buyMs).toBeLessThanOrEqual(900);
  });

  it('is no aim target short of coins or when not on the wall, and a blast on it buys only when affordable', () => {
    const port = new GhostPort(CRATE_CHARGE);
    let bought = 0;
    port.onFull = () => (bought += 1);
    const spot = { x: 300, y: 300, radius: 60 };
    port.set(spot, false);
    expect(port.aimPoints).toHaveLength(0);
    for (let i = 0; i < 5; i += 1) expect(port.tapAt({ x: 300, y: 300 })).toBe(false);
    port.update(16);
    expect(bought).toBe(0);
    port.set(spot, true);
    expect(port.aimPoints).toHaveLength(1);
    expect(port.tapAt({ x: 300, y: 300 })).toBe(true);
    expect(port.tapAt({ x: 300, y: 300 })).toBe(true);
    expect(port.tapAt({ x: 300, y: 300 })).toBe(true);
    port.update(16);
    expect(bought).toBe(1);
    port.update(16);
    expect(bought).toBe(1);
    port.set(null, true);
    expect(port.aimPoints).toHaveLength(0);
  });
});

describe('where the crate hovers', () => {
  const bounds = { x: 0, y: 150, width: 1280, height: 500 };
  const area = { x: 96, y: 96, width: 1088, height: 400 };

  it('keeps clear of every instrument, the ghost seat and the keep-out corners', () => {
    for (const seated of [1, 3, 6, 8, 12]) {
      const search: CrateSearch = {
        circles: wallCircles(area, seated, true),
        keepOut: [{ x: 500, y: 450, width: 280, height: 220 }],
        bounds,
        anchor: { x: 640, y: 300 },
      };
      const spot = crateSpot(search);
      expect(spot.radius).toBeGreaterThan(0);
      if (seated <= 8)
        expect(slackAt(spot.x, spot.y, spot.radius, search)).toBeGreaterThanOrEqual(0);
    }
  });

  it('stands near the wall middle when it is sparse and is the same each time it is asked', () => {
    const search: CrateSearch = {
      circles: wallCircles(area, 1, true),
      keepOut: [],
      bounds,
      anchor: { x: 640, y: 300 },
    };
    const a = crateSpot(search);
    expect(a).toEqual(crateSpot(search));
    expect(Math.hypot(a.x - 640, a.y - 300)).toBeLessThan(160);
  });
});
