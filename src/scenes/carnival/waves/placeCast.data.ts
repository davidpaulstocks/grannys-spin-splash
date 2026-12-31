/**
 * Each world's own pictures for the two wave themes that used to be the same everywhere: the big one
 * (once the pink bloomers in every world, a giant 32-hit pair of pants) and the third of the bouncy
 * bunch (once always the tumble dryer). Both are a painted visitor from that world's own cast, drawn
 * with the old creature's size, hit points and pay (`placeCastTargets.ts`), so only the picture moves.
 */

import type { VisitorId } from '../../../entities/visitor/visitor.types';

/** A gang member's own still (public/sprites/visitors/<id>.webp) that is no visitor of the old game: its skeleton stands for it. */
const own = (id: string): VisitorId => id as VisitorId;

/** The wave 'The big one': a giant from the world's own cast, never one of its set pieces or its boss. */
export const BIG_ONE_PICTURE: Readonly<Record<string, VisitorId>> = {
  garden: 'watering_can',
  kitchen: 'scone',
  workshop: 'dust_sheet',
  toyshop: 'block_tower',
  funfair: 'candyfloss',
  disco: 'spinning_top',
  bowling: 'milkshake',
  office: 'doughnut',
  stadium: 'scarf',
  cricket: 'pitch_cover',
  car: 'bumblebee',
  train: 'suitcases',
  saloon: 'swing_doors',
  desert: 'watermelon',
  jungle: 'vine_curtain',
  dino: 'fern_frond',
  beach: 'beach_umbrella',
  speedboat: 'inflatable_ring',
  ship: 'ship_sail',
  sea: 'jellyfish',
  castle: 'royal_banner',
  haunted: 'pumpkin',
  mountains: own('mount_glider'),
  antarctica: 'snow_globe',
  space: 'shooting_star',
};

/** The third of the 'Bouncy bunch' (with the ball of wool and the sock puppet): a small bouncer from the world's cast. */
export const BOUNCY_PICTURE: Readonly<Record<string, VisitorId>> = {
  garden: 'cat',
  kitchen: 'cupcake',
  workshop: 'umbrella',
  toyshop: 'teddy_bear',
  funfair: 'rubber_duck',
  disco: 'trophy',
  bowling: 'hamster',
  office: 'office_mouse',
  stadium: 'fox_cub',
  cricket: 'mole',
  car: 'road_map',
  train: 'pigeon',
  saloon: 'tumbleweed',
  desert: 'meerkat',
  jungle: 'bananas',
  dino: 'dino_egg',
  beach: 'ice_cream',
  speedboat: 'cormorant',
  ship: 'crab',
  sea: 'pearl_clam',
  castle: 'crown',
  haunted: 'bat',
  mountains: own('mount_marmot'),
  antarctica: 'ice_snowball' as VisitorId,
  space: 'crown',
};

export const bigOneId = (placeId: string): string => `bigone_${placeId}`;
export const bouncyId = (placeId: string): string => `bounce_${placeId}`;
