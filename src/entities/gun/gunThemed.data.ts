/**
 * The forty-eight themed blasters of the later worlds (painted 2026-12-04 as gun sheets 5 to 12),
 * weakest first: who they are and how they shoot. They come after the seven the owner's son
 * designed and before his Macaron Blaster, which stays last. What each fires is one row of
 * `projectiles/kit/kitShots.data.ts` under the same id.
 *
 * Damage rises only gently across them, half a point of fill power a gun (a wall that is full all
 * the time flattens the build and release the music is made of): the rise is in coins, as for every gun past MEGA CANNON (gun.data.ts).
 * They differ in what they throw, in how many barrels they have and in how big each shot is.
 */

import { COLOUR, shade } from '../../utils/colour';
import type { KitStyle } from '../waterParticle/projectiles/kit/kitShots.data';
import type { GunMechanics, GunRarity } from './gun.types';

const PINK = COLOUR.grannyPink;
const BLUE = COLOUR.waterBlue;
const GOLD = COLOUR.sunnyGold;
const ORANGE = COLOUR.heatOrange;
const MINT = COLOUR.mintGreen;
const SLATE = COLOUR.softSlate;
const CREAM = COLOUR.cloud;
const LEAF = shade(MINT, 0.8);
const SILVER = 0xc9d3e0;
const BROWN = 0x8a5234;
const SNOW = 0xcfeaf7;
const GHOST = 0xdce6fa;
const LILAC = 0xc9a7f5;
const SAND = 0xe8c98a;
const RED = 0xd8344a;
const DEEP_BLUE = shade(BLUE, 0.7);

/** One row: id, name, barrels, shot size in px, main colour, second colour, and the gap between barrels if more than one. */
type Row = readonly [KitStyle, string, number, number, number, number, number?];

const ROWS: readonly Row[] = [
  ['banana_blaster', 'Banana Blaster', 1, 15, GOLD, MINT],
  ['tiki_torrent', 'Tiki Torrent', 1, 14, BLUE, ORANGE],
  ['vine_whipper', 'Vine Whipper', 2, 11, LEAF, PINK, 16],
  ['castle_cannon', 'Castle Cannon', 1, 17, SLATE, CREAM],
  ['knights_lance', "Knight's Lance", 1, 15, SILVER, GOLD],
  ['crown_jewel', 'Crown Jewel', 2, 12, PINK, GOLD, 18],
  ['surf_soaker', 'Surf Soaker', 2, 12, BLUE, CREAM, 18],
  ['coconut_cannon', 'Coconut Cannon', 1, 16, BROWN, MINT],
  ['snowball_slinger', 'Snowball Slinger', 2, 12, SNOW, CREAM, 20],
  ['penguin_popper', 'Penguin Popper', 1, 15, BLUE, ORANGE],
  ['cactus_cannon', 'Cactus Cannon', 1, 16, MINT, PINK],
  ['lasso_looper', 'Lasso Looper', 1, 15, GOLD, ORANGE],
  ['ghost_gusher', 'Ghost Gusher', 1, 16, GHOST, MINT],
  ['pumpkin_pumper', 'Pumpkin Pumper', 1, 16, ORANGE, LEAF],
  ['teddy_blaster', 'Teddy Blaster', 2, 12, PINK, GOLD, 20],
  ['windup_zapper', 'Wind-Up Zapper', 1, 15, MINT, ORANGE],
  ['jellyfish_jet', 'Jellyfish Jet', 1, 16, PINK, LILAC],
  ['submarine_soaker', 'Submarine Soaker', 2, 13, GOLD, BLUE, 18],
  ['triceratops_tank', 'Triceratops Tank', 3, 11, MINT, ORANGE, 22],
  ['meteor_blaster', 'Meteor Blaster', 1, 17, SLATE, ORANGE],
  ['rocket_ship_soaker', 'Rocket Ship Soaker', 1, 16, PINK, BLUE],
  ['saucer_spinner', 'Saucer Spinner', 1, 16, BLUE, MINT],
  ['black_hole_blaster', 'Black Hole Blaster', 1, 17, PINK, BLUE],
  ['supernova', 'SUPERNOVA', 3, 13, GOLD, PINK, 26],
  ['goal_getter', 'Goal Getter', 1, 16, CREAM, PINK],
  ['whistle_blaster', 'Whistle Blaster', 1, 16, GOLD, PINK],
  ['iceberg_cannon', 'Iceberg Cannon', 2, 13, SNOW, CREAM, 20],
  ['seal_splasher', 'Seal Splasher', 1, 16, BLUE, PINK],
  ['aurora_blaster', 'Aurora Blaster', 3, 10, MINT, PINK, 16],
  ['oasis_soaker', 'Oasis Soaker', 2, 13, BLUE, MINT, 18],
  ['scarab_spinner', 'Scarab Spinner', 1, 16, GOLD, MINT],
  ['sandstorm_blower', 'Sandstorm Blower', 1, 17, SAND, GOLD],
  ['jetski_jetter', 'Jet-Ski Jetter', 2, 13, BLUE, PINK, 20],
  ['anchor_launcher', 'Anchor Launcher', 1, 16, GOLD, BLUE],
  ['speedboat_spray', 'Speedboat Spray', 2, 13, MINT, PINK, 22],
  ['stapler_squirter', 'Stapler Squirter', 2, 12, SILVER, PINK, 14],
  ['coffee_cannon', 'Coffee Cannon', 1, 16, BROWN, CREAM],
  ['paper_plane_launcher', 'Paper Plane Launcher', 2, 13, CREAM, BLUE, 22],
  ['cricket_bat_blaster', 'Cricket Bat Blaster', 1, 16, RED, CREAM],
  ['tea_kettle_torrent', 'Tea Kettle Torrent', 1, 16, BLUE, CREAM],
  ['bowling_ball_blaster', 'Bowling Ball Blaster', 1, 18, DEEP_BLUE, GOLD],
  ['strike_popper', 'Strike Popper', 2, 13, CREAM, RED, 22],
  ['hot_rod_hose', 'Hot Rod Hose', 2, 13, ORANGE, GOLD, 18],
  ['traffic_light_blaster', 'Traffic Light Blaster', 3, 11, SLATE, CREAM, 18],
  ['steam_train_soaker', 'Steam Train Soaker', 2, 14, BLUE, GOLD, 22],
  ['alphorn_avalanche', 'Alphorn Avalanche', 2, 14, SNOW, CREAM, 24],
  ['summit_storm', 'Summit Storm', 3, 12, SNOW, GOLD, 22],
  ['omega_soaker', 'OMEGA SOAKER', 4, 12, BLUE, GOLD, 20],
];

/** The three rarities above mythic, in order, and how many guns each holds: SUPERNOVA tops cosmic and OMEGA SOAKER tops titan. */
const TIERS: readonly (readonly [GunRarity, number])[] = [
  ['fabled', 12],
  ['cosmic', 12],
  ['titan', 24],
];
/** The gun before these (Stretch Blue Blaster) has fill power 72 and a tank of 880 shots; each of these adds a sliver. */
const FILL_POWER_FROM = 72;
const FILL_POWER_STEP = 0.5;
const TANK_SHOTS_FROM = 880;
const TANK_SHOTS_STEP = 2;
const DRAIN = 5;
/** They fire a little faster as they go, 71 ms a shot down to 66. */
const INTERVAL_FROM = 71;
const INTERVAL_STEP = 0.1;
const TOP_TIER = 7;

function rarityAt(index: number): GunRarity {
  let from = 0;
  for (const [rarity, count] of TIERS) {
    if (index < from + count) return rarity;
    from += count;
  }
  return 'titan';
}

/** The forty-eight on the ladder, weakest first: id, name and rarity. Price, coin boost and POWER follow the ladder's rule. */
export const THEMED_GUNS: readonly { id: string; name: string; rarity: GunRarity }[] = ROWS.map(
  ([id, name], index) => ({ id, name, rarity: rarityAt(index) }),
);

/** How each of the forty-eight shoots. */
export const THEMED_MECHANICS: Readonly<Record<string, GunMechanics>> = Object.fromEntries(
  ROWS.map(([id, , streams, sz, particleColour, accentColour, barrelSpacing], index) => {
    const step = index + 1;
    const mechanics: GunMechanics = {
      tier: TOP_TIER,
      tank: (TANK_SHOTS_FROM + TANK_SHOTS_STEP * step) * DRAIN,
      drain: DRAIN,
      interval: Math.round(INTERVAL_FROM - INTERVAL_STEP * step),
      power: (FILL_POWER_FROM + FILL_POWER_STEP * step) / streams,
      streams,
      sz,
      type: 'water',
      projectile: id,
      particleColour,
      accentColour,
      ...(barrelSpacing === undefined ? {} : { barrelSpacing }),
    };
    return [id, mechanics];
  }),
);
