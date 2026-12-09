import { beforeEach, describe, expect, it } from 'vitest';

import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import { LADDER_PRICES } from '../../src/entities/gun/gunPrices.data';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { recordGig, venueBests, venueJustOpened } from '../../src/systems/Progress';
import {
  formatCount,
  gunHeadline,
  gunPerk,
  nextReward,
  nextVenue,
  shopHasNews,
  blasterToHandOver,
} from '../../src/systems/Rewards';
import { SaveManager } from '../../src/systems/SaveManager';
import type { SaveData } from '../../src/types/save';

/** What the first blaster to buy (the Bubble Blitz, second on the ladder after the Shark Soaker) costs. */
const FIRST_PRICE = LADDER_PRICES[1] ?? 0;

function fresh(): SaveData {
  localStorage.clear();
  return new SaveManager().load();
}

describe('the goal is always the next thing not owned', () => {
  it('is never an upgrade, even when an upgrade is the cheapest thing to buy', () => {
    const reward = nextReward({ ...fresh(), vault: 23456 });
    expect(reward?.kind).toBe('gun');
    expect(reward?.id).toBe('bubble_blitz');
    expect(reward?.cost).toBe(FIRST_PRICE);
    expect(reward?.canAfford).toBe(true);
  });

  it('goes up the price ladder across guns as they are bought', () => {
    const base = fresh();
    const afterHose = { ...base, unlockedGuns: [...base.unlockedGuns, 'shark_soaker'] };
    const ladder = [
      ...GUN_DEFS.filter((g) => !afterHose.unlockedGuns.includes(g.id)).map((g) => ({
        id: g.id,
        cost: g.cost,
      })),
    ].sort((a, b) => a.cost - b.cost);
    expect(nextReward(afterHose)?.id).toBe(ladder[0]?.id);
  });

  it('ignores the equipped gun and its level entirely', () => {
    const a = nextReward({ ...fresh(), gunLevels: { shark_soaker: 1 } });
    const b = nextReward({
      ...fresh(),
      gunLevels: { shark_soaker: 4 },
      selectedGunId: 'bubble_blitz',
    });
    expect(b?.id).toBe(a?.id);
    expect(b?.kind).not.toBe('upgrade');
  });

  it('is null once every gun and granny is owned', () => {
    expect(
      nextReward({
        ...fresh(),
        unlockedGuns: GUN_DEFS.map((g) => g.id),
      }),
    ).toBeNull();
  });

  it('words a gun by level, with at most two decimals', () => {
    const hose = GUN_DEFS.find((g) => g.id === 'shark_soaker');
    const jr = GUN_DEFS.find((g) => g.id === 'splashjr');
    if (!hose || !jr) throw new Error('missing gun');
    expect(gunPerk(hose, 1)).toBe('Coins ×1.5');
    expect(gunPerk(hose, 3)).toBe('Level 3 · Coins ×1.95');
    expect(gunPerk(hose, 5)).toBe('Level 5 · Coins ×2.4');
    expect(gunPerk(jr, 2)).toBe('Level 2 · Coins ×3.22 · Two jets');
  });

  it('gives the goal card a headline in plain words', () => {
    const headline = (id: string): string | undefined => {
      const gun = GUN_DEFS.find((g) => g.id === id);
      return gun ? gunHeadline(gun) : undefined;
    };
    expect(headline('shark_soaker')).toBe('Coins ×1.5 · Wider jet');
    expect(headline('splashjr')).toBe('Coins ×2.8 · Two jets');
    expect(headline('inferno')).toBe('Coins ×5.5 · Fire jet');
    expect(headline('hydro_blaster')).toBe('Coins ×3.2 · 3 jets');
  });
});

describe('the SHOP dot', () => {
  it('lights the dot for a new blaster, and not for an upgrade (upgrades are gone)', () => {
    expect(shopHasNews({ ...fresh(), vault: 100 })).toBe(false);
    expect(shopHasNews({ ...fresh(), vault: FIRST_PRICE - 1 })).toBe(false);
    const maxed = { ...fresh(), gunLevels: { shark_soaker: 5 } };
    expect(shopHasNews({ ...maxed, vault: FIRST_PRICE - 1 })).toBe(false);
    expect(shopHasNews({ ...maxed, vault: FIRST_PRICE })).toBe(true);
  });
});

describe('next reward', () => {
  let save: SaveData;
  beforeEach(() => {
    save = fresh();
  });

  it('is the cheapest thing not owned, across guns', () => {
    const reward = nextReward({ ...save, vault: 120 });
    const unowned = [
      ...GUN_DEFS.filter((g) => !save.unlockedGuns.includes(g.id)).map((g) => g.cost),
    ];
    expect(reward?.cost).toBe(Math.min(...unowned));
    expect(reward?.canAfford).toBe(reward ? 120 >= reward.cost : false);
    expect(reward?.progress).toBeCloseTo(Math.min(1, 120 / (reward?.cost ?? 1)));
  });

  it('never offers a granny: grannies join at star milestones, not for coins', () => {
    expect(nextReward({ ...save, unlockedGuns: GUN_DEFS.map((g) => g.id) })).toBeNull();
    expect(nextReward({ ...save, vault: 10_000_000 })?.kind).toBe('gun');
  });

  it('says it can be afforded and caps progress at 1', () => {
    const reward = nextReward({ ...save, vault: 1_000_000 });
    expect(reward?.canAfford).toBe(true);
    expect(reward?.progress).toBe(1);
  });

  it('describes a gun by its coin boost and jets', () => {
    const perk = (id: string): string | undefined => {
      const gun = GUN_DEFS.find((g) => g.id === id);
      return gun ? gunPerk(gun) : undefined;
    };
    expect(perk('shark_soaker')).toBe('Coins ×1.5');
    expect(perk('splashjr')).toBe('Coins ×2.8 · Two jets');
  });
});

describe('next venue', () => {
  it('names the next locked venue and the stars it still needs', () => {
    const next = nextVenue(fresh());
    expect(next?.venue.id).toBe(WORLD_DEFS.find((w) => w.starsToOpen > 0)?.id);
    expect(next?.starsNeeded).toBe(next?.venue.starsToOpen);
  });
});

describe('formatCount', () => {
  it('separates thousands', () => {
    expect(formatCount(1120)).toBe('1,120');
    expect(formatCount(2000)).toBe('2,000');
  });

  it('prints whole digits with separators up to 9,999,999', () => {
    expect(formatCount(99999)).toBe('99,999');
    expect(formatCount(100000)).toBe('100,000');
    expect(formatCount(2000000)).toBe('2,000,000');
    expect(formatCount(5_000_000)).toBe('5,000,000');
    expect(formatCount(9_999_999)).toBe('9,999,999');
    expect(formatCount(0)).toBe('0');
  });

  it('prints compactly from ten million', () => {
    expect(formatCount(9_999_999.6)).toBe('10M');
    expect(formatCount(10_000_000)).toBe('10M');
    expect(formatCount(99_940_000)).toBe('99.9M');
    expect(formatCount(99_960_000)).toBe('100M');
    expect(formatCount(125_000_000)).toBe('125M');
    expect(formatCount(1_230_000_000)).toBe('1.2B');
  });

  it('prints compactly where a caller has little room', () => {
    expect(formatCount(330_000, 7)).toBe('330,000');
    expect(formatCount(2_100_000, 7)).toBe('2.1M');
    expect(formatCount(999_500, 6)).toBe('1M');
    expect(formatCount(125_000, 5)).toBe('125K');
    expect(formatCount(950, 1)).toBe('950');
  });
});

describe('per-gig best', () => {
  it('starts at zero, records the best and flags a new one', () => {
    const first = recordGig(fresh(), 'garden', 2, 1, 300);
    expect(first.previousBest).toBe(0);
    expect(first.isNewBest).toBe(true);
    expect(venueBests(first.save, 'garden')[2]).toBe(300);

    const worse = recordGig(first.save, 'garden', 2, 1, 200);
    expect(worse.previousBest).toBe(300);
    expect(worse.isNewBest).toBe(false);
    expect(venueBests(worse.save, 'garden')[2]).toBe(300);

    const better = recordGig(worse.save, 'garden', 2, 1, 450);
    expect(better.isNewBest).toBe(true);
    expect(venueBests(better.save, 'garden')[2]).toBe(450);
    expect(venueBests(better.save, 'garden')[1]).toBe(0);
  });

  it('reads an old save with no gigBest as never played', () => {
    const { gigBest: _gone, ...old } = fresh();
    localStorage.setItem('grannySpinSplash.save.v1', JSON.stringify(old));
    expect(venueBests(new SaveManager().load(), 'garden').every((v) => v === 0)).toBe(true);
  });
});

describe('venue just opened', () => {
  it('finds the venue the new stars crossed the line for', () => {
    const venue = WORLD_DEFS.find((w) => w.starsToOpen > 0);
    if (!venue) throw new Error('no locked venue');
    const save = { ...fresh(), gigStars: { garden: [venue.starsToOpen] } };
    expect(venueJustOpened(save, WORLD_DEFS, 1)?.id).toBe(venue.id);
    expect(venueJustOpened(save, WORLD_DEFS, 0)).toBeNull();
    const already = { ...fresh(), gigStars: { garden: [venue.starsToOpen + 5] } };
    expect(venueJustOpened(already, WORLD_DEFS, 1)).toBeNull();
  });
});

describe('the blaster the results screen hands over', () => {
  it('is nothing for a new player with too few coins: she already holds the Shark Soaker', () => {
    expect(blasterToHandOver({ ...fresh(), vault: 100 })).toBeNull();
  });

  it('is the next blaster on the ladder, bought, once the coins are there', () => {
    expect(blasterToHandOver({ ...fresh(), vault: FIRST_PRICE })).toEqual({
      id: 'bubble_blitz',
      buy: true,
    });
  });

  it('is the best blaster already owned while Granny still holds the starter', () => {
    const base = fresh();
    const owned = { ...base, vault: 100, unlockedGuns: [...base.unlockedGuns, 'bubble_blitz'] };
    expect(blasterToHandOver({ ...owned, selectedGunId: 'shark_soaker' })).toEqual({
      id: 'bubble_blitz',
      buy: false,
    });
    expect(blasterToHandOver({ ...base, vault: 100 })).toBeNull();
  });
});
