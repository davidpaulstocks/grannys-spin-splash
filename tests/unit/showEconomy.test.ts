import { describe, expect, it, vi } from 'vitest';

import { GUN_LADDER } from '../../src/entities/gun/gun.data';
import { MAP_PLACES } from '../../src/entities/world/mapPlaces.data';
import { WORLD_DEFS } from '../../src/entities/world/world.data';
import { VISIT_PAY } from '../../src/entities/visitor/visitorTuning.data';
import { bowBonus } from '../../src/scenes/game/bigFinishRules';
import { MAX_GROOVE_LEVEL } from '../../src/systems/Groove';
import { PAY_TICK_MS } from '../../src/scenes/game/GigScore';
import {
  FINALE_FRENZY_MS,
  FULL_TICK_PAY,
  actBonus,
  actSizes,
  fullBand,
  visitorScale,
} from '../../src/scenes/show/showRules';
import { padlockBonus } from '../../src/scenes/show/climax/climaxRules';
import { rampFor } from '../../src/scenes/show/journeyRamp';
import { FIRST_SHOW_TIME_SCALE, showLimitMs, timeBonus } from '../../src/scenes/show/showClock';
import { SpinnerState } from '../../src/entities/spinner/spinner.types';
import { formatCount } from '../../src/utils/formatCount';

/** config.ts pulls in Phaser (which needs a canvas); the pay rules only want the two canvas sizes. */
vi.mock('../../src/config', () => ({ GAME_WIDTH: 1280, GAME_HEIGHT: 720 }));

/** The most coins a player is meant to hold: seven digits, shown in full. */
const BANK_CAP = 9_999_999;
/** The starter blasters that cost nothing: the pistol, the hose and the Shark Soaker. */
const FREE_BLASTERS = 3;

/**
 * The assumptions of the journey sum. They are all generous, so the answer is an upper bound:
 *  - 25 places, each played once, three stars, in map order, nothing ever bought with coins;
 *  - the player holds the blaster the previous chest gave (place k holds ladder order k + 2:
 *    the Shark Soaker at the Garden, then one rung up per place restored);
 *  - the groove sits at its top level (x5) for the whole show;
 *  - the three acts are won in ACT_SECONDS each, and the show's one clock (the place's time, the
 *    Garden's first show with the longer first-show clock) pays every whole second left once, at
 *    the last act's size;
 *  - each act lasts 15 s with every musician on stage at full speed (a full band wins an act in
 *    about nine seconds, DRY_SPELL_PLAN section 2), and pays a full-band bonus at a stroke
 *    besides the act's own bonus;
 *  - the Frenzy lasts its 8 s, paying double, and the player taps four times a second in it,
 *    each tap paying two full ticks;
 *  - the Big Finish pays every bow doubled (full band);
 *  - three treats a show, each paying the treat share of the visitor scale;
 *  - three padlocks a show, each paying the same (even a replay, which is an over-count).
 */
const ACT_SECONDS = 15;
const FRENZY_TAPS_PER_SECOND = 4;
const FRENZY_TAP_TICKS = 2;
const TREATS_PER_SHOW = 3;
/** The three padlocks of a first rescue each pay a treat's worth. */
const PADLOCKS_PER_SHOW = 3;
const MS_PER_SECOND = 1000;

/** The coins one show pays at `band` musicians with the blaster's `boost`, by the assumptions above. */
function showCoins(band: number, boost: number, fill: number, timeScale = 1): number {
  const groove = MAX_GROOVE_LEVEL;
  const ticksPerAct = (ACT_SECONDS * MS_PER_SECOND) / PAY_TICK_MS;
  let coins = 0;
  const sizes = actSizes(band);
  const left = showLimitMs(fill, timeScale) - sizes.length * ACT_SECONDS * MS_PER_SECOND;
  coins += timeBonus(left, sizes[sizes.length - 1] ?? band, FULL_TICK_PAY, boost);
  sizes.forEach((size) => {
    coins += ticksPerAct * size * FULL_TICK_PAY * groove * boost;
    coins += actBonus(size, FULL_TICK_PAY, groove, boost);
    coins += actBonus(size, FULL_TICK_PAY, groove, boost) / 2;
  });
  const frenzyTicks = FINALE_FRENZY_MS / PAY_TICK_MS;
  coins += frenzyTicks * band * FULL_TICK_PAY * groove * boost * 2;
  const taps = (FINALE_FRENZY_MS / MS_PER_SECOND) * FRENZY_TAPS_PER_SECOND;
  coins += taps * FULL_TICK_PAY * FRENZY_TAP_TICKS * groove * boost;
  coins += band * bowBonus(SpinnerState.FULL, groove, boost, true);
  coins += TREATS_PER_SHOW * VISIT_PAY.treatFraction * visitorScale(band, boost);
  coins += PADLOCKS_PER_SHOW * padlockBonus(band, boost);
  return coins;
}

/** The whole first journey: every place once, with the blaster the previous chest gave. */
function journeyCoins(): number {
  return MAP_PLACES.reduce((sum, place, index) => {
    const world = WORLD_DEFS.find((w) => w.id === place.id);
    const gun = GUN_LADDER[FREE_BLASTERS - 1 + index];
    if (!world || !gun) throw new Error(`no world or blaster for ${place.id}`);
    const scale = index === 0 ? FIRST_SHOW_TIME_SCALE : 1;
    return sum + showCoins(fullBand(world), gun.coinBoost, rampFor(place.id).fill, scale);
  }, 0);
}

describe('what a first journey pays', () => {
  it('plays twenty-five places', () => {
    expect(MAP_PLACES).toHaveLength(25);
  });

  it('keeps the bank of a whole first journey under 9,999,999, with no pay scaling needed', () => {
    const total = journeyCoins();
    expect(total).toBeGreaterThan(1_000_000);
    expect(total).toBeLessThan(BANK_CAP);
  });

  it('makes a bank at the cap fit the full-digit readout', () => {
    expect(formatCount(BANK_CAP)).toBe('9,999,999');
  });

  it('never makes a late show pay more than a few of the blaster the chest then gives', () => {
    const lastIndex = MAP_PLACES.length - 1;
    const world = WORLD_DEFS.find((w) => w.id === MAP_PLACES[lastIndex]?.id);
    const held = GUN_LADDER[FREE_BLASTERS - 1 + lastIndex];
    const next = GUN_LADDER[FREE_BLASTERS + lastIndex];
    if (!world || !held || !next) throw new Error('missing');
    expect(showCoins(fullBand(world), held.coinBoost, rampFor(world.id).fill)).toBeLessThan(
      next.cost,
    );
  });
});
