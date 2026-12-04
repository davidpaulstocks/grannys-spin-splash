/**
 * Which visitor pictures have actually been painted and shipped. Only these
 * are loaded (BootScene) and shown; every other visitor keeps its drawn
 * stand-in (visitorDrawings.ts). To switch one on: run `npm run visitors`,
 * then add the ids it prints here. Painted pictures should face right.
 */

import { LATER_WORLDS } from '../world/laterWorlds.data';
import { LATER_CASTS } from './visitor.later.ids';
import type { VisitorId } from './visitor.types';

export const VISITOR_ART_READY: readonly VisitorId[] = [
  'baby_dragon',
  'balloons',
  'bananas',
  'bloomers',
  'candyfloss',
  'cat',
  'crab',
  'crown',
  'cupcake',
  'dodgem',
  'dust_sheet',
  'fishing_net',
  'flamingo',
  'gnome',
  'golden_compass',
  'golden_idol',
  'golden_key',
  'jungle_leaf',
  'knight_shield',
  'monkey',
  'parrot',
  'pigeon',
  'piggy_bank',
  'raven',
  'royal_banner',
  'rubber_duck',
  'seagull',
  'ship_sail',
  'squirrel',
  'tea_towel',
  'toucan',
  'treasure_chest',
  'trophy',
  'umbrella',
  'vine_curtain',
  'watering_can',
  // A later world is listed (laterWorlds.data.ts) only once its sheet is painted and cut.
  ...LATER_WORLDS.flatMap((world) => LATER_CASTS[world.id]),
];

/** Painted pictures that were drawn facing left; they are mirrored once so every visitor faces right before it is turned to face the way it is going. */
export const VISITOR_ART_FACES_LEFT: readonly VisitorId[] = [
  'flamingo',
  'piggy_bank',
  'watering_can',
  'dodgem',
  'toucan',
  'windup_mouse',
  'pufferfish',
  'baby_raptor',
  'golden_fish',
  'dolphin',
];
