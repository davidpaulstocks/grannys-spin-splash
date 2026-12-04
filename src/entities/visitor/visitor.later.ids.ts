/**
 * The visitors of the worlds after the Castle (world nine onward), six a world:
 * two blockers, two coin thieves and two treats, in that order, as each
 * world's painted sheet lists them (docs/NEW_WORLDS_ART_PROMPTS.md). Ids only,
 * importing nothing but a type, so the visitor types can be built from this list.
 */

import type { VisitorKind } from './visitor.types';

export const LATER_CASTS = {
  beach: [
    'beach_umbrella',
    'beach_towel',
    'hermit_crab',
    'pelican',
    'ice_cream',
    'golden_starfish',
  ],
  saloon: ['tumbleweed', 'swing_doors', 'raccoon', 'magpie', 'sheriff_star', 'golden_horseshoe'],
  haunted: ['ghost', 'cobweb', 'bat', 'spider', 'pumpkin', 'golden_sweet'],
  toyshop: ['block_tower', 'kite', 'windup_mouse', 'teddy_bear', 'spinning_top', 'golden_train'],
  sea: ['jellyfish', 'seaweed', 'octopus', 'pufferfish', 'pearl_clam', 'golden_seahorse'],
  dino: ['fern_frond', 'egg_shell', 'baby_raptor', 'pterodactyl', 'dino_egg', 'amber_gem'],
  space: ['asteroid', 'satellite', 'alien', 'robot', 'shooting_star', 'golden_planet'],
  stadium: ['foam_hand', 'scarf', 'fox_cub', 'hedgehog', 'golden_boot', 'golden_football'],
  antarctica: ['iceberg', 'expedition_tent', 'seal_pup', 'albatross', 'snow_globe', 'golden_fish'],
  desert: ['sand_whirlwind', 'flying_rug', 'fennec_fox', 'meerkat', 'watermelon', 'golden_lamp'],
  speedboat: [
    'spray_wave',
    'inflatable_ring',
    'dolphin',
    'cormorant',
    'beach_ball',
    'golden_anchor',
  ],
  office: [
    'flying_papers',
    'swivel_chair',
    'office_mouse',
    'robot_vacuum',
    'doughnut',
    'golden_stapler',
  ],
  cricket: ['cricket_bat', 'pitch_cover', 'mole', 'mallard', 'scone', 'golden_cricket_ball'],
  bowling: ['bowling_ball', 'pin_rack', 'hamster', 'grinning_pin', 'milkshake', 'golden_pin'],
  car: ['road_map', 'fluffy_dice', 'happy_dog', 'bumblebee', 'travel_sweets', 'golden_car_key'],
  train: ['steam_puff', 'suitcases', 'conductor_mouse', 'jackdaw', 'sandwich', 'golden_ticket'],
  mountains: ['fluffy_cloud', 'hang_glider', 'marmot', 'mountain_goat', 'cheese', 'golden_cowbell'],
} as const;

export type LaterWorldId = keyof typeof LATER_CASTS;
export type LaterVisitorId = (typeof LATER_CASTS)[LaterWorldId][number];

/** The later worlds, in the order they open. */
export const LATER_WORLD_IDS = Object.keys(LATER_CASTS) as readonly LaterWorldId[];

/** Every later visitor, world by world. */
export const LATER_VISITOR_IDS: readonly LaterVisitorId[] = LATER_WORLD_IDS.flatMap(
  (world) => LATER_CASTS[world],
);

/** What each place on a later world's sheet is. */
const KIND_BY_PLACE: readonly VisitorKind[] = [
  'blocker',
  'blocker',
  'sitter',
  'sitter',
  'treat',
  'treat',
];

/** The kind of a later visitor (a blocker for an id that is not one). */
export function laterVisitorKind(id: string): VisitorKind {
  for (const world of LATER_WORLD_IDS) {
    const place = (LATER_CASTS[world] as readonly string[]).indexOf(id);
    if (place >= 0) return KIND_BY_PLACE[place] ?? 'blocker';
  }
  return 'blocker';
}
