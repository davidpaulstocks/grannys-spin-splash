/**
 * The gun ladder: eighty guns in the order a child climbs them (cost, coin boost, rarity, power
 * rating), the upgrade-level constants, and which pictures are painted. How each gun shoots and
 * what its shots look like is in gunMechanics.data.ts.
 *
 * Tuning history, short (the long version is in git, before 2026-11-27):
 * - `tank` is sized so continuous fire lasts a whole gig (`drain / (interval / 1000) x seconds x
 *   1.05`), so the water bar is a second clock and the orchestra never goes silent on a dry tank.
 * - `power` is balanced against a bot that plays like a child (retargets every 0.9 s, lands 80%):
 *   starter gun, a trio is full in about 5 s; the ladder of gigs, not the gun, keeps Frenzy
 *   reachable. Each hit adds `power / FIRE_DENSITY_SCALE`, so DPS is `power x streams / interval`.
 * - The top of the ladder is deliberately steep in coins but gentle in DPS: a wall that is full
 *   all the time flattens the build-and-release the audio is built on (docs/REWARD_LOOP.md).
 * Still not a substitute for a real playtest.
 */

import type { GunDef, GunLadderEntry, GunRarity } from './gun.types';
import { GUN_LADDER_BASE } from './gunLadderBase.data';
import { GUN_MECHANICS } from './gunMechanics.data';
import { LADDER_PRICES } from './gunPrices.data';
import { THEMED_GUNS } from './gunThemed.data';

/** Upgrade levels (see `gunLevels.ts`): every owned gun runs from level 1 to this. */
export const MIN_GUN_LEVEL = 1;
export const MAX_GUN_LEVEL = 5;
/** Each level above 1 adds this share of the gun's base `coinBoost` (level 5 = base x 1.6). */
export const GUN_LEVEL_COIN_STEP = 0.15;
/** Each level above 1 adds this share of the gun's base fill `power` (level 5 = base x 1.32). */
export const GUN_LEVEL_POWER_STEP = 0.08;
/** The displayed POWER rating grows this share of its base per upgrade level. */
export const GUN_LEVEL_RATING_STEP = 0.08;
/** Upgrade price: `max(min, gun cost x share) x growth ^ (level - 1)`, rounded to the nearest `rounding`. */
export const GUN_UPGRADE_MIN_COST = 1500;
export const GUN_UPGRADE_BASE_COST_SHARE = 0.3;
export const GUN_UPGRADE_COST_GROWTH = 2;
export const GUN_UPGRADE_ROUNDING = 100;
/** The picture grows along the ladder: the pistol is 1, the last gun this much (reveal, and in Granny's hands). */
export const GUN_SHOW_SCALE_MAX = 1.5;
export const GUN_HAND_SCALE_MAX = 1.25;

/**
 * Blasters taken off the ladder (the owner, 2026-12-09: new players start on the Shark Soaker; the
 * Drip Pistol and the Garden Hose go). They are not in `GUN_LADDER` or `GUN_DEFS`, so nothing shows,
 * offers or prices them; their pictures and `GUN_MECHANICS` stay, and a save that owns them keeps
 * the ids (they are simply never looked up; a selected one is swapped for the default on load).
 */
export const RETIRED_GUN_IDS: readonly string[] = ['pistol', 'hose'];

/** The hand-set part of the ladder as players see it: the retired blasters left out and the order numbered again from 1. */
const LIVE_BASE: readonly GunLadderEntry[] = GUN_LADDER_BASE.filter(
  (gun) => !RETIRED_GUN_IDS.includes(gun.id),
).map((gun, index) => ({ ...gun, order: index + 1 }));

/** What MEGA CANNON, the top of the hand-set ladder, costs. */
const MEGA_CANNON_COST = GUN_LADDER_BASE[GUN_LADDER_BASE.length - 1]?.cost ?? 0;

/** A gun beyond MEGA CANNON: priced and boosted by the rule below, in the order listed. */
interface LadderGun {
  readonly id: string;
  readonly name: string;
  readonly rarity?: GunRarity;
}

/** Guns beyond MEGA CANNON, weakest first: the six mythic guns, the seven the owner's son designed, then the forty-eight themed blasters (gunThemed.data.ts). */
const EXTENDED_GUNS: readonly LadderGun[] = [
  { id: 'volcano_blaster', name: 'Volcano Blaster' },
  { id: 'unicorn_sparkler', name: 'Unicorn Sparkler' },
  { id: 'kraken_cannon', name: 'Kraken Cannon' },
  { id: 'star_pony', name: 'Star Pony' },
  { id: 'robo_rex', name: 'Robo-Rex' },
  { id: 'phoenix_fury', name: 'Phoenix Fury' },
  { id: 'snake_blaster', name: 'Snake Blaster' },
  { id: 'chicken_egg_blaster', name: 'Chicken Egg Blaster' },
  { id: 'pineapple_blaster', name: 'Pineapple Blaster' },
  { id: 'peacock_blaster', name: 'Peacock Blaster' },
  { id: 'hover_suck_blaster', name: 'Hover Suck Blaster' },
  { id: 'crystal_blaster', name: 'Crystal Blaster' },
  { id: 'stretch_blue_blaster', name: 'Stretch Blue Blaster' },
  ...THEMED_GUNS,
];
/**
 * The Macaron Blaster, drawn by the owner's son, is the most powerful blaster in the game: it is
 * ALWAYS the last gun on the ladder, in a rarity of its own. New guns go in the list above, never
 * after it.
 */
const LAST_GUN: LadderGun = {
  id: 'macaron_blaster',
  name: 'Macaron Blaster',
  rarity: 'ultimate',
};
/**
 * The most a blaster costs: the last on the ladder (the Macaron Blaster) is priced at exactly this.
 * It was 160 billion with a fixed 1.2 step (2026-12-05); a child cannot read that, and the Dry
 * Spell plan (docs/DRY_SPELL_PLAN.md section 5) asks that the largest number a player sees is in
 * the low millions, so the step is now worked out to land here (2026-12-08).
 */
export const LADDER_TOP_COST = 5_000_000;
/** How many blasters stand above MEGA CANNON: the extended ones and the Macaron Blaster. */
const BLASTERS_PAST_TOP = EXTENDED_GUNS.length + 1;
/**
 * Price and power rise together past MEGA CANNON: each new gun costs this many times the last and
 * pays this many times the coins, so a new gun keeps arriving at the same pace. The step is the
 * one that takes the last gun to `LADDER_TOP_COST` (about 1.015). The displayed POWER keeps its
 * own, steeper step (`LADDER_RATING_STEP`, 1.2) so later blasters still look stronger.
 */
export const LADDER_PRICE_STEP = (LADDER_TOP_COST / MEGA_CANNON_COST) ** (1 / BLASTERS_PAST_TOP);
export const LADDER_BOOST_STEP = LADDER_PRICE_STEP;
export const LADDER_RATING_STEP = 1.2;
/** Prices and ratings are rounded to this many significant digits (tidy figures); boosts to one decimal. */
const LADDER_SIGNIFICANT_DIGITS = 2;
const LADDER_BOOST_DECIMALS = 1;

/** `value` rounded to `digits` significant digits: 3,906,250 -> 3,900,000. */
function roundSignificant(value: number, digits: number): number {
  const magnitude = 10 ** (Math.floor(Math.log10(value)) - digits + 1);
  return Math.round(value / magnitude) * magnitude;
}

/** The guns past MEGA CANNON, each a step above the last (the chain runs on unrounded values so rounding never drifts). */
function extendLadder(base: readonly GunLadderEntry[]): GunLadderEntry[] {
  const top = base[base.length - 1] as GunLadderEntry;
  let cost = top.cost;
  let boost = top.coinBoost;
  let rating = top.powerRating;
  let priced = top.cost;
  return [...EXTENDED_GUNS, LAST_GUN].map((gun, i) => {
    cost *= LADDER_PRICE_STEP;
    boost *= LADDER_BOOST_STEP;
    rating *= LADDER_RATING_STEP;
    // Rounded to two figures but never below the blaster before (rounding must not reorder prices).
    priced = Math.max(priced, roundSignificant(cost, LADDER_SIGNIFICANT_DIGITS));
    return {
      order: top.order + i + 1,
      id: gun.id,
      name: gun.name,
      rarity: gun.rarity ?? 'mythic',
      cost: priced,
      coinBoost: Number(boost.toFixed(LADDER_BOOST_DECIMALS)),
      powerRating: roundSignificant(rating, LADDER_SIGNIFICANT_DIGITS),
    };
  });
}

/** The whole ladder, cheapest first: the hand-set sixteen (two retired), then the rest by the rule above, the Macaron Blaster last. Every price comes from `LADDER_PRICES` (2026-12-08); the hand-set and rule-made prices only fix the boost and rating steps. */
export const GUN_LADDER: readonly GunLadderEntry[] = [...LIVE_BASE, ...extendLadder(LIVE_BASE)].map(
  (gun, index) => ({ ...gun, cost: LADDER_PRICES[index] ?? gun.cost }),
);

/**
 * Which gun pictures have been painted and shipped (public/sprites/guns/<id>/0.webp + anchor.json).
 * A gun not listed is left out of the game entirely: no Shop slot, no rack cell, no reward, no
 * texture loaded. To switch one on: save the owner's sheets in `_art_inbox/guns/`, run
 * `npm run guns`, look at each picture, then add the ids it prints here.
 */
export const GUN_ART_READY: readonly string[] = [
  'pistol',
  'squirter',
  'hose',
  'bubble_blitz',
  'splashjr',
  'hydro_blaster',
  'slime_slinger',
  'soaker3000',
  'shark_soaker',
  'blizzard_blaster',
  'thunder_soaker',
  'inferno',
  'rainbow_rocket',
  'turbo_tornado',
  'dragon_drencher',
  'neptunes_trident',
  'galaxy_blaster',
  'mega_cannon',
  'volcano_blaster',
  'unicorn_sparkler',
  'kraken_cannon',
  'star_pony',
  'robo_rex',
  'phoenix_fury',
  'snake_blaster',
  'chicken_egg_blaster',
  'pineapple_blaster',
  'peacock_blaster',
  'hover_suck_blaster',
  'crystal_blaster',
  'stretch_blue_blaster',
  'macaron_blaster',
  ...THEMED_GUNS.map((gun) => gun.id),
];

/** Fully built gun for one ladder entry: ladder facts + mechanics + the size it is shown at. */
function buildGun(entry: GunLadderEntry): GunDef {
  const mechanics = GUN_MECHANICS[entry.id];
  const along = (entry.order - 1) / (GUN_LADDER.length - 1);
  return {
    ...entry,
    ...mechanics,
    spriteKey: `gun_${entry.id}`,
    showScale: 1 + (GUN_SHOW_SCALE_MAX - 1) * along,
    handScale: 1 + (GUN_HAND_SCALE_MAX - 1) * along,
  };
}

/** All of them, painted or not: for the ladder tests and for planning. The game uses GUN_DEFS. */
export const GUN_LADDER_DEFS: readonly GunDef[] = GUN_LADDER.map(buildGun);

/** The guns that exist in the game today: the ladder, minus any whose picture is not yet painted. */
export const GUN_DEFS: readonly GunDef[] = GUN_LADDER_DEFS.filter((g) =>
  GUN_ART_READY.includes(g.id),
);

/** First-run default — appears selected on splash screen for new players. */
export const DEFAULT_GUN_ID = 'shark_soaker';
