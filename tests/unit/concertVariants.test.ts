import { describe, expect, it, vi } from 'vitest';

import { incomePerSecond } from '../../src/scenes/concert/concertEconomy';
import { seededRandom, simulateConcert } from '../../src/scenes/concert/concertSim';
import { addSeat } from '../../src/scenes/concert/concertState';
import { SHINY_CHANCE, VARIANT_MULTIPLIER } from '../../src/scenes/concert/variants/variant.data';
import {
  averageMultiplier,
  bestVariant,
  hasShiny,
  multiplierOf,
  pickGoldSeat,
  rollShiny,
  rollWet,
  seatPurchases,
  variantsOf,
  withVariant,
} from '../../src/scenes/concert/variants/variantRules';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

function fresh(): SaveData {
  localStorage.clear();
  return new SaveManager().load();
}

describe('musician variants', () => {
  it('pays 2 / 2 / 3 / 5 times as much, and 1 with none', () => {
    expect(VARIANT_MULTIPLIER).toEqual({ shiny: 2, wet: 2, rainbow: 3, gold: 5 });
    expect(multiplierOf(undefined)).toBe(1);
    expect(multiplierOf('gold')).toBe(5);
  });

  it('keeps only the best variant, and the one already held on a tie', () => {
    expect(bestVariant('shiny', 'gold')).toBe('gold');
    expect(bestVariant('rainbow', 'wet')).toBe('rainbow');
    expect(bestVariant('shiny', 'wet')).toBe('shiny');
    expect(bestVariant(undefined, 'wet')).toBe('wet');
  });

  it('rolls shiny one time in twelve, with a fixed seed', () => {
    const rng = seededRandom(7);
    const n = 6000;
    let shiny = 0;
    for (let i = 0; i < n; i++) if (rollShiny(1, true, rng)) shiny++;
    expect(Math.abs(shiny / n - SHINY_CHANCE)).toBeLessThan(0.02);
  });

  it('guarantees a shiny by the sixth purchase when none has come, and not before', () => {
    const never = () => 0.99;
    expect([1, 2, 3, 4, 5].some((nth) => rollShiny(nth, false, never))).toBe(false);
    expect(rollShiny(6, false, never)).toBe(true);
    expect(rollShiny(9, true, never)).toBe(false);
  });

  it('turns half of the musicians reaching full speed in rain Wet', () => {
    const rng = seededRandom(11);
    let wet = 0;
    for (let i = 0; i < 4000; i++) if (rollWet(rng)) wet++;
    expect(Math.abs(wet / 4000 - 0.5)).toBeLessThan(0.04);
  });

  it('picks a gold seat inside the band', () => {
    const rng = seededRandom(3);
    for (let i = 0; i < 200; i++) expect(pickGoldSeat(8, rng)).toBeLessThan(8);
    expect(pickGoldSeat(0, rng)).toBe(0);
  });

  it('averages the band multiplier and scales income with it', () => {
    expect(averageMultiplier({}, 8)).toBe(1);
    expect(averageMultiplier({ 0: 'gold', 1: 'shiny' }, 4)).toBe((5 + 2 + 1 + 1) / 4);
    const plain = incomePerSecond(8, 0, 0, 0, 1);
    expect(incomePerSecond(8, 0, 0, 0, 1, 1.25)).toBeCloseTo(plain * 1.25);
  });

  it('saves, loads and keeps variants through a purchase', () => {
    let save = withVariant(fresh(), 'garden', 2, 'shiny');
    expect(variantsOf(save, 'garden')).toEqual({ 2: 'shiny' });
    expect(hasShiny(save)).toBe(true);
    save = withVariant(save, 'garden', 2, 'wet');
    expect(variantsOf(save, 'garden')[2]).toBe('shiny');
    save = withVariant(save, 'garden', 2, 'gold');
    save = addSeat(save, 'garden');
    expect(variantsOf(save, 'garden')[2]).toBe('gold');
    expect(seatPurchases(save)).toBeGreaterThan(0);
  });

  it('ignores damaged saved variants', () => {
    const save = fresh();
    const bad = {
      ...save,
      concert: { garden: { seats: 3, padlocks: 0, variants: { 1: 'nope', x: 'gold', 2: 'wet' } } },
    };
    expect(variantsOf(bad, 'garden')).toEqual({ 2: 'wet' });
  });
});

describe('variants in the economy simulation', () => {
  it('lifts a middling band to about 1.25 times from minute 4 to 8 (one minute alone can hold a lucky front)', () => {
    const r = simulateConcert('middling', 40_000);
    const window = r.multSamples.filter((s) => s.at >= 240 && s.at < 480);
    const mean = window.reduce((t, s) => t + s.mult, 0) / window.length;
    expect(mean).toBeGreaterThan(1.03);
    expect(mean).toBeLessThan(1.5);
  });

  it('plays the same journey every run', () => {
    const a = simulateConcert('middling', 3000, 3);
    const b = simulateConcert('middling', 3000, 3);
    expect(a.restoredAt).toEqual(b.restoredAt);
  });
});
