/**
 * How the eight blasters the owner's son designed shoot: each fires what he drew. The Snake Blaster
 * spits pairs of venom drops, the Chicken Egg Blaster eggs, the Pineapple Blaster little pineapples,
 * the Peacock Blaster a fan of three streams of feathers, the Hover Suck Blaster suction rings, the
 * Crystal Blaster twin streams of shards, the Stretch Blue Blaster one fast elastic band, and the
 * Macaron Blaster, the strongest gun in the game, a three-wide spray of macarons. The numbers keep
 * the ladder's rule (`power x streams` and `tank / drain` never go down, a tank lasts a whole gig):
 * a gentle rise in damage, the steep rise is in coins (gun.data.ts).
 */

import { COLOUR, shade } from '../../utils/colour';
import type { GunMechanics } from './gun.types';

const VENOM = shade(COLOUR.mintGreen, 0.95);
const EGG_SHELL = COLOUR.cloud;
const PEACOCK_TEAL = shade(COLOUR.waterBlue, 0.85);
const CRYSTAL_RED = shade(COLOUR.grannyPink, 0.82);
const ELECTRIC_BLUE = shade(COLOUR.waterBlue, 1.25);
const FANG_SPACING = 12;
const FAN_SPACING = 32;
const SHARD_SPACING = 14;
const SPRAY_SPACING = 26;

export const KID_MECHANICS: Readonly<Record<string, GunMechanics>> = {
  snake_blaster: {
    tier: 7,
    tank: 3700,
    drain: 5,
    interval: 100,
    power: 29,
    streams: 2,
    sz: 8,
    type: 'water',
    projectile: 'venom',
    particleColour: VENOM,
    accentColour: COLOUR.sunnyGold,
    barrelSpacing: FANG_SPACING,
  },
  chicken_egg_blaster: {
    tier: 7,
    tank: 3800,
    drain: 5,
    interval: 100,
    power: 60,
    streams: 1,
    sz: 16,
    type: 'water',
    projectile: 'eggs',
    particleColour: EGG_SHELL,
    accentColour: COLOUR.sunnyGold,
  },
  pineapple_blaster: {
    tier: 7,
    tank: 3900,
    drain: 5,
    interval: 95,
    power: 62,
    streams: 1,
    sz: 17,
    type: 'water',
    projectile: 'pineapples',
    particleColour: COLOUR.sunnyGold,
    accentColour: COLOUR.mintGreen,
  },
  peacock_blaster: {
    tier: 7,
    tank: 4000,
    drain: 5,
    interval: 90,
    power: 21,
    streams: 3,
    sz: 10,
    type: 'water',
    projectile: 'feathers',
    particleColour: PEACOCK_TEAL,
    accentColour: COLOUR.mintGreen,
    barrelSpacing: FAN_SPACING,
  },
  hover_suck_blaster: {
    tier: 7,
    tank: 4100,
    drain: 5,
    interval: 85,
    power: 66,
    streams: 1,
    sz: 17,
    type: 'water',
    projectile: 'suction',
    particleColour: COLOUR.waterBlue,
    accentColour: COLOUR.sunnyGold,
  },
  crystal_blaster: {
    tier: 7,
    tank: 4200,
    drain: 5,
    interval: 80,
    power: 34,
    streams: 2,
    sz: 9,
    type: 'water',
    projectile: 'crystals',
    particleColour: CRYSTAL_RED,
    accentColour: ELECTRIC_BLUE,
    barrelSpacing: SHARD_SPACING,
  },
  stretch_blue_blaster: {
    tier: 7,
    tank: 4400,
    drain: 5,
    interval: 72,
    power: 72,
    streams: 1,
    sz: 13,
    type: 'water',
    projectile: 'elastic',
    particleColour: COLOUR.waterBlue,
    accentColour: ELECTRIC_BLUE,
  },
  macaron_blaster: {
    tier: 7,
    tank: 5300,
    drain: 5,
    interval: 62,
    power: 34,
    streams: 3,
    sz: 14,
    type: 'water',
    projectile: 'macarons',
    particleColour: COLOUR.grannyPink,
    accentColour: COLOUR.sunnyGold,
    barrelSpacing: SPRAY_SPACING,
  },
};
