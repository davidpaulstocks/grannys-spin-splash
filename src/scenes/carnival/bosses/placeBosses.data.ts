/**
 * A boss for every place (docs/BREAKTHROUGH_STRATEGY.md, the boss framework): which painted
 * creature of that place stands in as its boss, its name, how it attacks and where its weak point
 * is. No new painting: each is a visitor picture from the place's own cast, drawn big. Garden,
 * Castle and Pirate Ship keep the three bosses the framework began with (their `existing` def).
 */

import type { VisitorId } from '../../../entities/visitor/visitor.types';
import { GARDEN_BALANCE_ON } from '../waves/swarm.data';
import { asVisitorId, villainOf, type BossPoses } from './villains.data';

/** How a boss fights: which attacks lead each phase. */
export type Archetype = 'bomber' | 'sprinkler' | 'fanner' | 'ringer';

export interface PlaceBoss {
  readonly placeId: string;
  readonly picture: VisitorId;
  readonly name: string;
  readonly archetype: Archetype;
  /** A boss def already in targets.data.ts that draws it (with its staggered picture), when there is one. */
  readonly existing?: string;
  /** The weak point's centre as shares of the picture from its middle, and its radius share. Default: the face. */
  readonly weak?: { readonly x: number; readonly y: number; readonly r: number };
  /** Longest side on screen, px (default `DEFAULT_BOSS_PX`). */
  readonly sizePx?: number;
  /** Painted poses of a place villain (idle, wind-up, hurt, defeated), swapped by state. */
  readonly poses?: BossPoses;
}

export const DEFAULT_BOSS_PX = 480;
export const DEFAULT_WEAK = { x: 0, y: -0.12, r: 0.12 } as const;

/** In journey order (the map's order): the cast creature that stands in for a place with no villain of its own. */
const CAST_BOSSES: readonly PlaceBoss[] = [
  {
    placeId: 'garden',
    picture: 'bloomers',
    name: 'Big Bloomers',
    archetype: 'bomber',
    existing: 'boss_bloomers',
  },
  {
    placeId: 'kitchen',
    picture: 'tea_towel',
    name: 'Tea Towel Tornado',
    archetype: 'sprinkler',
    weak: { x: 0, y: 0, r: 0.14 },
  },
  { placeId: 'workshop', picture: 'squirrel', name: 'Nutty Nibbles', archetype: 'bomber' },
  {
    placeId: 'toyshop',
    picture: 'teddy_bear',
    name: 'Bad Ted',
    archetype: 'fanner',
    weak: { x: 0, y: -0.22, r: 0.12 },
  },
  {
    placeId: 'funfair',
    picture: 'dodgem',
    name: 'Bumper Boss',
    archetype: 'ringer',
    weak: { x: 0, y: 0.02, r: 0.14 },
  },
  {
    placeId: 'disco',
    picture: 'flamingo',
    name: 'Flamingo Fever',
    archetype: 'sprinkler',
    weak: { x: -0.28, y: -0.28, r: 0.12 },
  },
  {
    placeId: 'bowling',
    picture: 'grinning_pin',
    name: 'Strike Pin',
    archetype: 'bomber',
    weak: { x: -0.1, y: -0.12, r: 0.12 },
  },
  {
    placeId: 'office',
    picture: 'robot_vacuum',
    name: 'Vacuum Vex',
    archetype: 'ringer',
    weak: { x: -0.02, y: -0.1, r: 0.14 },
  },
  {
    placeId: 'stadium',
    picture: 'foam_hand',
    name: 'Number One',
    archetype: 'fanner',
    weak: { x: 0, y: 0.05, r: 0.15 },
  },
  {
    placeId: 'cricket',
    picture: 'mallard',
    name: 'Duck for a Duck',
    archetype: 'sprinkler',
    weak: { x: 0.12, y: -0.1, r: 0.12 },
  },
  { placeId: 'car', picture: 'happy_dog', name: 'Dash Hound', archetype: 'bomber' },
  { placeId: 'train', picture: 'conductor_mouse', name: 'Conductor Squeak', archetype: 'fanner' },
  { placeId: 'saloon', picture: 'raccoon', name: 'Bandit Bandana', archetype: 'bomber' },
  { placeId: 'desert', picture: 'fennec_fox', name: 'Dune Fox', archetype: 'ringer' },
  {
    placeId: 'jungle',
    picture: 'monkey',
    name: 'Vine Swinger',
    archetype: 'sprinkler',
    weak: { x: -0.05, y: -0.18, r: 0.12 },
  },
  {
    placeId: 'dino',
    picture: 'baby_raptor',
    name: 'Rex Junior',
    archetype: 'fanner',
    weak: { x: -0.1, y: -0.2, r: 0.12 },
  },
  {
    placeId: 'beach',
    picture: 'pelican',
    name: 'Big Beak',
    archetype: 'bomber',
    weak: { x: 0.1, y: -0.1, r: 0.12 },
  },
  {
    placeId: 'speedboat',
    picture: 'dolphin',
    name: 'Splash Dolphin',
    archetype: 'ringer',
    weak: { x: -0.05, y: -0.05, r: 0.12 },
  },
  {
    placeId: 'ship',
    picture: 'treasure_chest',
    name: 'Treasure Chest',
    archetype: 'ringer',
    existing: 'boss_chest',
  },
  {
    placeId: 'sea',
    picture: 'octopus',
    name: 'Octo Boss',
    archetype: 'sprinkler',
    weak: { x: 0, y: -0.1, r: 0.13 },
  },
  {
    placeId: 'castle',
    picture: 'baby_dragon',
    name: 'Baby Dragon',
    archetype: 'fanner',
    existing: 'boss_dragon',
  },
  {
    placeId: 'haunted',
    picture: 'ghost',
    name: 'Boo Boss',
    archetype: 'ringer',
    weak: { x: 0, y: -0.08, r: 0.13 },
  },
  {
    placeId: 'mountains',
    picture: 'mountain_goat',
    name: 'Peak Goat',
    archetype: 'bomber',
    weak: { x: 0.25, y: -0.12, r: 0.12 },
  },
  {
    placeId: 'antarctica',
    picture: 'seal_pup',
    name: 'Seal of Doom',
    archetype: 'sprinkler',
    weak: { x: -0.15, y: 0.02, r: 0.13 },
  },
  {
    placeId: 'space',
    picture: 'alien',
    name: 'Captain Zorp',
    archetype: 'ringer',
    weak: { x: 0, y: -0.15, r: 0.13 },
  },
];

/** The bosses in journey order: a place's own villain where it has one, else its cast creature. */
export const PLACE_BOSSES: readonly PlaceBoss[] = CAST_BOSSES.map((b) => {
  const v = villainOf(b.placeId);
  if (!v) return b;
  return {
    placeId: b.placeId,
    picture: asVisitorId(v.poses.idle),
    name: v.name,
    archetype: v.archetype,
    weak: v.weak,
    sizePx: v.sizePx,
    poses: v.poses,
  };
});

/** Weak-point hits a boss has at the first place and the extra for each place further along. */
export const BOSS_HP = { first: 14, perPlace: 0.6 } as const;
/**
 * The first three places' bosses have this share of that (Poki phone playtest, 2026-12-23: the two
 * players who met the Garden's villain fought 45 to 70 s with his bar barely moving and left).
 */
// GARDEN BALANCE 2026-12-29: the Garden's share was 0.65 (docs/GARDEN_BALANCE_2026-12-29.md); kill switch `GARDEN_BALANCE_ON`.
export const NEWCOMER_BOSS_HP: readonly number[] = [GARDEN_BALANCE_ON ? 0.8 : 0.65, 0.8, 0.9];
/** Attack counts grow by one per this many places; speeds by this much per place. */
export const BOSS_SCALING = { countEveryPlaces: 6, speedPerPlace: 4 } as const;
