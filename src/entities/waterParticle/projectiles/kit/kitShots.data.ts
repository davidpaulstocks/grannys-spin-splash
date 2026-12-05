/**
 * What each of the forty-eight themed blasters fires, one row a gun (the key is the gun's id, which
 * is also its projectile style). A row says which things fly, how often and how big, how they turn
 * and what trails behind them; the gun's own two colours (gunThemed.data.ts) tint the rest. The
 * reveal's muzzle burst and the splash where a shot lands are worked out from the same row.
 */

import { COLOUR } from '../../../../utils/colour';
import type { KitImpact, KitMuzzle, KitShot, Motion, Trail } from './kit.types';
import type { ThingName } from './things';

const PINK = COLOUR.grannyPink;
const BLUE = COLOUR.waterBlue;
const GOLD = COLOUR.sunnyGold;
const ORANGE = COLOUR.heatOrange;
const MINT = COLOUR.mintGreen;
const CREAM = COLOUR.cloud;
/** Colours of things the eight-colour palette has no word for: wood, snow, steam, bone. */
const BROWN = 0x8a5234;
const SNOW = 0xcfeaf7;
const STEAM = 0xeaf4fa;
const BONE = 0xf5e9c9;

type Row = KitShot<ThingName>;

/**
 * One row: the things that fly (cycled), every how-many-th shot is one, their size, how they turn,
 * the trail, the muzzle burst's bits, the pieces of the landing, then (optionally) the colours the
 * things cycle through and the size of the flash under the landing.
 */
function shot(
  things: readonly ThingName[],
  every: number,
  scale: number,
  motion: Motion,
  trail: Trail,
  muzzle: KitMuzzle,
  impact: KitImpact,
  palette?: readonly number[],
  flash?: number,
): Row {
  return {
    things,
    every,
    scale,
    motion,
    trail,
    muzzle,
    impact,
    ...(palette ? { palette } : {}),
    ...(flash ? { flash } : {}),
  };
}

export const KIT_SHOTS = {
  // The Jungle and the Castle.
  banana_blaster: shot(['crescent'], 3, 1.15, 'tumble', 'dots', 'blob', 'circle'),
  tiki_torrent: shot(['flower', 'drop'], 3, 1.05, 'tumble', 'ribbon', 'drop', 'ring', [
    PINK,
    BLUE,
    ORANGE,
    BLUE,
  ]),
  vine_whipper: shot(['leaf'], 3, 1, 'nose', 'wave', 'shard', 'spark'),
  castle_cannon: shot(['ball'], 5, 1.35, 'upright', 'dust', 'blob', 'circle', undefined, 20),
  knights_lance: shot(['lance'], 4, 0.85, 'nose', 'sparkles', 'shard', 'spark'),
  crown_jewel: shot(['gem', 'crown', 'gem'], 3, 1, 'tumble', 'sparkles', 'star', 'star', [
    PINK,
    GOLD,
    BLUE,
    MINT,
  ]),
  // The Beach, Antarctica, the Desert and the Wild West.
  surf_soaker: shot(['drop'], 4, 0.9, 'nose', 'wave', 'drop', 'ring'),
  coconut_cannon: shot(['coconut'], 4, 1.25, 'tumble', 'dots', 'blob', 'circle'),
  snowball_slinger: shot(['ball', 'snowflake'], 3, 1.1, 'tumble', 'sparkles', 'shard', 'spark'),
  penguin_popper: shot(['fish'], 3, 1.05, 'nose', 'bubbles', 'bubble', 'ring'),
  cactus_cannon: shot(['cactus', 'flower'], 4, 1.1, 'tumble', 'dots', 'blob', 'circle', [
    MINT,
    PINK,
  ]),
  lasso_looper: shot(['ring', 'star'], 3, 1, 'tumble', 'dots', 'band', 'star'),
  // The Haunted House, the Toy Shop and Under the Sea.
  ghost_gusher: shot(['ghost'], 4, 1.2, 'sway', 'sparkles', 'bubble', 'ring'),
  pumpkin_pumper: shot(['pumpkin'], 4, 1.2, 'tumble', 'dots', 'blob', 'circle'),
  teddy_blaster: shot(['heart'], 3, 1.05, 'sway', 'sparkles', 'star', 'star'),
  windup_zapper: shot(['bolt', 'ring'], 3, 1, 'nose', 'rings', 'jag', 'spark', [ORANGE, MINT]),
  jellyfish_jet: shot(['jelly'], 4, 1.15, 'nose', 'bubbles', 'bubble', 'ring'),
  submarine_soaker: shot(['torpedo'], 4, 1, 'nose', 'bubbles', 'bubble', 'ring'),
  // Dinosaur Valley and the Space Station.
  triceratops_tank: shot(['horn'], 3, 0.9, 'nose', 'dots', 'shard', 'spark', [BONE]),
  meteor_blaster: shot(['rock'], 4, 1.25, 'tumble', 'fire', 'flame', 'circle', undefined, 26),
  rocket_ship_soaker: shot(['rocket'], 4, 1.05, 'nose', 'fire', 'flame', 'star'),
  saucer_spinner: shot(['saucer'], 4, 1.15, 'sway', 'rings', 'band', 'ring'),
  black_hole_blaster: shot(['vortex'], 3, 1.3, 'nose', 'rings', 'band', 'ring', undefined, 28),
  supernova: shot(
    ['star', 'gem', 'star'],
    2,
    1.15,
    'tumble',
    'sparkles',
    'star',
    'star',
    [GOLD, PINK, BLUE],
    34,
  ),
  // The Football Stadium, Antarctica again and the Desert.
  goal_getter: shot(['football'], 4, 1.2, 'tumble', 'dots', 'blob', 'circle'),
  whistle_blaster: shot(['wave'], 3, 1.1, 'nose', 'none', 'band', 'ring'),
  iceberg_cannon: shot(['cube', 'snowflake'], 3, 1.15, 'tumble', 'sparkles', 'shard', 'spark'),
  seal_splasher: shot(['beachball'], 4, 1.2, 'tumble', 'ribbon', 'drop', 'circle'),
  aurora_blaster: shot(['star'], 5, 0.7, 'tumble', 'wave', 'band', 'star', [GOLD, PINK]),
  oasis_soaker: shot(['drop', 'leaf'], 3, 1, 'nose', 'ribbon', 'drop', 'ring', [BLUE, MINT]),
  // The Desert, the Speedboat and the Office.
  scarab_spinner: shot(['beetle'], 4, 1.05, 'nose', 'sparkles', 'star', 'star'),
  sandstorm_blower: shot(['vortex'], 5, 0.9, 'nose', 'dust', 'blob', 'circle'),
  jetski_jetter: shot(['wave', 'drop'], 3, 0.95, 'nose', 'bubbles', 'drop', 'ring'),
  anchor_launcher: shot(['anchor'], 4, 1.1, 'nose', 'dots', 'shard', 'ring'),
  speedboat_spray: shot(['wave'], 3, 1, 'nose', 'ribbon', 'drop', 'ring'),
  stapler_squirter: shot(['staple'], 2, 0.8, 'nose', 'none', 'shard', 'spark'),
  // The Office, the Cricket Pitch and the Bowling Alley.
  coffee_cannon: shot(['bean', 'bean', 'cloud'], 3, 1, 'tumble', 'dots', 'blob', 'circle', [
    BROWN,
    BROWN,
    STEAM,
  ]),
  paper_plane_launcher: shot(['plane'], 4, 1.1, 'nose', 'dots', 'shard', 'spark', [
    CREAM,
    SNOW,
    PINK,
  ]),
  cricket_bat_blaster: shot(['seamball'], 4, 1.1, 'tumble', 'dots', 'blob', 'circle'),
  tea_kettle_torrent: shot(['cloud'], 3, 1.1, 'upright', 'ribbon', 'bubble', 'ring', [STEAM]),
  bowling_ball_blaster: shot(
    ['holeball'],
    5,
    1.4,
    'tumble',
    'dots',
    'blob',
    'circle',
    undefined,
    22,
  ),
  strike_popper: shot(['pin'], 3, 1.1, 'tumble', 'none', 'blob', 'spark'),
  // In the Car, On the Train and the Mountains.
  hot_rod_hose: shot(['flame', 'flame', 'wheel'], 3, 1.05, 'nose', 'fire', 'flame', 'circle'),
  traffic_light_blaster: shot(['ball'], 3, 1, 'upright', 'dots', 'band', 'circle', [
    PINK,
    GOLD,
    MINT,
  ]),
  steam_train_soaker: shot(
    ['cloud', 'cloud', 'wheel'],
    3,
    1.15,
    'tumble',
    'dust',
    'bubble',
    'ring',
    [STEAM, STEAM, GOLD],
  ),
  alphorn_avalanche: shot(
    ['ball', 'ball', 'snowflake'],
    2,
    1.2,
    'tumble',
    'dust',
    'shard',
    'spark',
    undefined,
    24,
  ),
  summit_storm: shot(
    ['bolt', 'cloud'],
    3,
    1.15,
    'nose',
    'sparkles',
    'jag',
    'spark',
    [GOLD, STEAM],
    28,
  ),
  omega_soaker: shot(
    ['star', 'crown', 'gem', 'heart'],
    2,
    1.1,
    'tumble',
    'ribbon',
    'star',
    'star',
    [GOLD, GOLD, BLUE, PINK],
    38,
  ),
} satisfies Record<string, Row>;

/** A themed gun's projectile style: its own id. */
export type KitStyle = keyof typeof KIT_SHOTS;

/** The row for a projectile style, if it is a themed gun's. */
export function kitShot(style: string): Row | undefined {
  return (KIT_SHOTS as Readonly<Record<string, Row>>)[style];
}
