/**
 * Which sound family each blaster's projectile belongs to. The forty-eight themed blasters are
 * grouped into the twelve families by what they throw (things that pop, glug, tinkle, whoosh...),
 * not given forty voices. The table is typed over every projectile style, so a new style that is
 * not given a family is a compile error.
 */

import type { ProjectileStyle } from '../../entities/gun/gun.types';
import { VOICES } from './voices.data';
import type { BlasterVoice, VoiceFamilyId } from './voices.types';

export const STYLE_FAMILY: Readonly<Record<ProjectileStyle, VoiceFamilyId>> = {
  // The base eighteen, the mythic six and the seven the owner's son designed.
  water: 'water',
  bubbles: 'bubbles',
  slime: 'glug',
  shark: 'water',
  ice: 'tinkle',
  lightning: 'crackle',
  flame: 'roar',
  rainbow: 'sparkle',
  tornado: 'whoosh',
  dragon: 'roar',
  trident: 'water',
  laser: 'hum',
  mega: 'heavy',
  lava: 'heavy',
  glitter: 'sparkle',
  kraken: 'bubbles',
  starpony: 'sparkle',
  vortex: 'whoosh',
  phoenix: 'roar',
  venom: 'glug',
  eggs: 'sprinkler',
  pineapples: 'sprinkler',
  feathers: 'whoosh',
  suction: 'glug',
  crystals: 'tinkle',
  elastic: 'glug',
  macarons: 'sparkle',
  // The forty-eight themed blasters.
  banana_blaster: 'glug',
  tiki_torrent: 'water',
  vine_whipper: 'glug',
  castle_cannon: 'heavy',
  knights_lance: 'water',
  crown_jewel: 'sparkle',
  surf_soaker: 'water',
  coconut_cannon: 'glug',
  snowball_slinger: 'tinkle',
  penguin_popper: 'bubbles',
  cactus_cannon: 'sprinkler',
  lasso_looper: 'sprinkler',
  ghost_gusher: 'whoosh',
  pumpkin_pumper: 'glug',
  teddy_blaster: 'sparkle',
  windup_zapper: 'crackle',
  jellyfish_jet: 'bubbles',
  submarine_soaker: 'bubbles',
  triceratops_tank: 'heavy',
  meteor_blaster: 'roar',
  rocket_ship_soaker: 'roar',
  saucer_spinner: 'hum',
  black_hole_blaster: 'whoosh',
  supernova: 'sparkle',
  goal_getter: 'heavy',
  whistle_blaster: 'whoosh',
  iceberg_cannon: 'tinkle',
  seal_splasher: 'water',
  aurora_blaster: 'sparkle',
  oasis_soaker: 'water',
  scarab_spinner: 'sprinkler',
  sandstorm_blower: 'whoosh',
  jetski_jetter: 'water',
  anchor_launcher: 'bubbles',
  speedboat_spray: 'water',
  stapler_squirter: 'crackle',
  coffee_cannon: 'steam',
  paper_plane_launcher: 'whoosh',
  cricket_bat_blaster: 'heavy',
  tea_kettle_torrent: 'steam',
  bowling_ball_blaster: 'heavy',
  strike_popper: 'heavy',
  hot_rod_hose: 'roar',
  traffic_light_blaster: 'sprinkler',
  steam_train_soaker: 'steam',
  alphorn_avalanche: 'heavy',
  summit_storm: 'crackle',
  omega_soaker: 'sparkle',
};

/** The family a projectile style sounds like. */
export function familyOf(style: ProjectileStyle): VoiceFamilyId {
  return STYLE_FAMILY[style];
}

/** The voice a projectile style has. */
export function voiceFor(style: ProjectileStyle): BlasterVoice {
  return VOICES[familyOf(style)];
}

/** The blasters that share a family, for the listening page's card: the base ones by style, the themed by name. */
export function stylesOf(family: VoiceFamilyId): ProjectileStyle[] {
  return (Object.keys(STYLE_FAMILY) as ProjectileStyle[]).filter((s) => STYLE_FAMILY[s] === family);
}
