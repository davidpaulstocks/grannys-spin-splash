import { describe, expect, it, vi } from 'vitest';

import { aheadPlan } from '../../src/scenes/concert/path/anticipationRules';
import { prizeCard } from '../../src/scenes/concert/path/applyPrize';
import {
  coinMultiplier,
  finalOdds,
  rarityAfter,
  RECORD_RARITIES,
  rollRecord,
} from '../../src/scenes/concert/path/recordRarity';
import { collectPrizes } from '../../src/scenes/concert/busRules';
import { prizeAt } from '../../src/scenes/concert/prizePath';
import {
  FIRST_RECORD_SCRIPT,
  RECORD_COIN_MULT,
  RECORD_FINAL_ODDS,
} from '../../src/scenes/concert/prizePath.data';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

/** Three Garden padlocks and one in the Kitchen: step 5 reached and unclaimed (a blaster prize). */
function kitchenFirst(over: Partial<SaveData> = {}): SaveData {
  return {
    ...new SaveManager().load(),
    unlockedGuns: ['pistol'],
    selectedGunId: 'pistol',
    prizesClaimed: [],
    concert: { garden: { seats: 4, padlocks: 3 }, kitchen: { seats: 4, padlocks: 1 } },
    ...over,
  };
}

describe('the Gold Record rarity climb', () => {
  it('has exact final odds that match the spec and sum to one', () => {
    const odds = finalOdds();
    expect(odds.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    odds.forEach((p, i) => expect(p).toBeCloseTo(RECORD_FINAL_ODDS[i] ?? 0, 3));
    expect(odds[0]).toBeCloseTo(0.091125, 6);
    expect(odds[3]).toBeCloseTo(0.066, 6);
  });

  it('never climbs on a roll of 1 and always on a roll of 0', () => {
    expect(rollRecord(false, () => 0.999).rarity).toBe(0);
    expect(rollRecord(false, () => 0).rarity).toBe(3);
  });

  it('gives three taps, and a tap that does not climb changes nothing', () => {
    const roll = rollRecord(false, () => 0.5);
    expect(roll.climbs).toHaveLength(3);
    expect(roll.rarity).toBe(rarityAfter(roll.climbs));
  });

  it('climbs the first record ever opened by script: twice, then stays', () => {
    const roll = rollRecord(true, () => 0.999);
    expect(roll.climbs).toEqual([...FIRST_RECORD_SCRIPT]);
    expect(roll.rarity).toBe(2);
  });

  it('pays the table of multipliers and never leaves it', () => {
    RECORD_COIN_MULT.forEach((m, i) => expect(coinMultiplier(i)).toBe(m));
    expect(coinMultiplier(99)).toBe(RECORD_COIN_MULT[RECORD_COIN_MULT.length - 1]);
    expect(RECORD_RARITIES).toHaveLength(RECORD_COIN_MULT.length);
  });
});

describe('what a prize shows and pays', () => {
  it('pays more coins for a higher rarity', () => {
    const save = kitchenFirst();
    const common = collectPrizes(save, coinMultiplier(0)).coins;
    const legendary = collectPrizes(save, coinMultiplier(3)).coins;
    expect(legendary).toBeGreaterThan(common);
  });

  it('shows the blaster the prize gave, by name', () => {
    const haul = collectPrizes(kitchenFirst());
    const prize = prizeAt(5);
    if (!prize) throw new Error('no prize');
    const card = prizeCard(prize, haul);
    expect(card.kind).toBe('blaster');
    expect(card.blasterId).toBe(haul.blasterIds[haul.blasterIds.length - 1]);
    expect(card.coins).toBe(haul.coins);
  });

  it('shows the granny and the paint a prize names', () => {
    const haul = collectPrizes(kitchenFirst());
    expect(prizeCard({ kind: 'granny', grannyId: 'punk' }, haul)).toMatchObject({
      grannyId: 'punk',
      name: 'Punk Granny',
    });
    expect(prizeCard({ kind: 'paint', paintId: 'rainbow' }, haul)).toMatchObject({
      paintId: 'rainbow',
      name: 'Rainbow Water',
    });
  });

  it('unlocks the granny when her prize is claimed', () => {
    // Fourteen padlocks and the free step reach step 15, the third prize; steps 5 and 10 are already claimed.
    const save: SaveData = {
      ...kitchenFirst(),
      prizesClaimed: [5, 10],
      concert: {
        garden: { seats: 4, padlocks: 3 },
        kitchen: { seats: 4, padlocks: 3 },
        workshop: { seats: 4, padlocks: 3 },
        toyshop: { seats: 4, padlocks: 3 },
        funfair: { seats: 4, padlocks: 2 },
      },
    };
    expect(prizeAt(15)?.kind).toBe('granny');
    const haul = collectPrizes(save);
    expect(haul.save.unlockedGrannies).toContain('punk');
  });
});

describe('the road ahead on the bus', () => {
  it('shows a mystery chest when the next prize is within a town and no real chest is waiting', () => {
    expect(aheadPlan({ chest: false, toGo: 1 })).toEqual({ mystery: true, oneMore: true });
    expect(aheadPlan({ chest: false, toGo: 3 }).mystery).toBe(true);
  });

  it('shows none when the prize is far, already waiting, or there is nothing to go', () => {
    expect(aheadPlan({ chest: false, toGo: 4 }).mystery).toBe(false);
    expect(aheadPlan({ chest: true, toGo: 2 }).mystery).toBe(false);
    expect(aheadPlan({ chest: false, toGo: 0 }).mystery).toBe(false);
  });
});
