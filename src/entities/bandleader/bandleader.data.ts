/**
 * The painted extras of 2026-12-08 (tools/bandleader-sheets.json, `npm run bandleaders`): one cartoon
 * animal who leads each world's band, the five Dry-lings and ten objects for the world map and the show. They are
 * fetched by the screens that use them, never at start-up (tools/budget-check.ts leaves them out of
 * the first download). Nothing in a scene uses them yet.
 */

import { SPRITE_KEYS } from '../../assets/keys';

/** One world's band leader: who it is, and where its picture is. */
export interface BandleaderDef {
  readonly worldId: string;
  /** A short, warm, alliterative first name with the animal. */
  readonly name: string;
  /** The short name a banner can shout ("FREE FERN!"): one easy word. */
  readonly short: string;
  readonly spriteKey: string;
  readonly path: string;
  /** The sad picture, shown while the leader is locked in its cage. */
  readonly sadKey: string;
  readonly sadPath: string;
}

const BANDLEADER_ROWS: readonly (readonly [worldId: string, name: string, short: string])[] = [
  ['garden', 'Frogzilla Fern', 'Fern'],
  ['kitchen', 'Chester Chops', 'Chester'],
  ['workshop', 'Buzzsaw Barney', 'Barney'],
  ['toyshop', 'Teddy Thunder', 'Teddy'],
  ['funfair', 'Mayhem Max', 'Max'],
  ['disco', 'Fierce Flora', 'Flora'],
  ['bowling', 'Bruiser Bruno', 'Bruno'],
  ['office', 'Ozzy Hoot', 'Ozzy'],
  ['stadium', 'King Leo Roar', 'Leo'],
  ['cricket', 'Clive Chirp', 'Clive'],
  ['car', 'Shaggy Sadie', 'Sadie'],
  ['train', 'Bandit Basil', 'Basil'],
  ['saloon', 'Dusty Ada', 'Ada'],
  ['desert', 'Sandstorm Cora', 'Cora'],
  ['jungle', 'Tropic Tilly', 'Tilly'],
  ['dino', 'Rex Rumble', 'Rex'],
  ['beach', 'Clawsome Cleo', 'Cleo'],
  ['speedboat', 'Slick Sully', 'Sully'],
  ['ship', 'Captain Squawk', 'Squawk'],
  ['sea', 'Inkster Olive', 'Olive'],
  ['castle', 'Sir Spikealot', 'Spike'],
  ['haunted', 'Vamp Bertie', 'Bertie'],
  ['mountains', 'Gruff Gus', 'Gus'],
  ['antarctica', 'Frostbite Pippa', 'Pippa'],
  ['space', 'Robo Rebel', 'Robo'],
];

/** Every world's band leader, by world id. */
export const BANDLEADERS: readonly BandleaderDef[] = BANDLEADER_ROWS.map(([worldId, name, short]) => ({
  worldId,
  name,
  short,
  spriteKey: SPRITE_KEYS.bandleader(worldId),
  path: SPRITE_KEYS.bandleaderPath(worldId),
  sadKey: SPRITE_KEYS.bandleaderSad(worldId),
  sadPath: SPRITE_KEYS.bandleaderSadPath(worldId),
}));

/** A picture with a name and a path, for the Dry-lings and the map objects. */
export interface ExtraPictureDef {
  readonly id: string;
  readonly name: string;
  readonly spriteKey: string;
  readonly path: string;
}

const DRYLING_ROWS: readonly (readonly [string, string])[] = [
  ['sponge', 'Grumpy Sponge'],
  ['hairdryer', 'Cheeky Hairdryer'],
  ['sunlamp', 'Smug Sun Lamp'],
  ['towel', 'Sly Towel'],
  ['boss', 'Sir Blowdry'],
];

/** The five Dry-lings; the last is their boss. */
export const DRYLINGS: readonly ExtraPictureDef[] = DRYLING_ROWS.map(([id, name]) => ({
  id,
  name,
  spriteKey: SPRITE_KEYS.dryling(id),
  path: SPRITE_KEYS.drylingPath(id),
}));

const MAP_OBJECT_ROWS: readonly (readonly [string, string])[] = [
  ['chest_closed', 'Closed treasure chest'],
  ['chest_open', 'Open treasure chest'],
  ['watering_can', 'Watering can'],
  ['map_coin', 'Gold coin'],
  ['map_star', 'Gold star'],
  ['signpost', 'Signpost'],
  ['cage', 'Cage for a captured bandleader'],
  ['cage_back', 'Cage, the layer behind the bandleader'],
  ['cage_front', 'Cage, the layer in front of the bandleader'],
  ['padlock', 'Golden padlock with the Dry Spell sun'],
];

/** The ten objects for the world map and the show: the six map objects, the cage a captured bandleader sits in (`cage` whole, and its two layers) and its padlock. */
export const MAP_OBJECTS: readonly ExtraPictureDef[] = MAP_OBJECT_ROWS.map(([id, name]) => ({
  id,
  name,
  spriteKey: SPRITE_KEYS.mapObject(id),
  path: SPRITE_KEYS.mapObjectPath(id),
}));

/** The band leader of `worldId`, or undefined for a world with none. */
export function bandleaderFor(worldId: string): BandleaderDef | undefined {
  return BANDLEADERS.find((leader) => leader.worldId === worldId);
}

/**
 * Where a bandleader stands in the two-layer cage, as fractions of the cage picture (`cage_back` and
 * `cage_front` are the same size and are placed at the same point, so one box places both). Draw order:
 * `cage_back`, then the bandleader, then `cage_front`. The bandleader's feet go at (feetX, feetY), on the
 * floor ellipse between the far rim and the near rim, and it is scaled to fit inside an
 * innerWidth x innerHeight box standing on that point (bottom centre at the feet), so the near bars cross it.
 * Derived from tools/cage-layers.json (floor at y 294 of 360).
 */
export const CAGE_FIT = {
  feetX: 0.5,
  feetY: 0.81,
  innerWidth: 0.66,
  innerHeight: 0.58,
} as const;

/**
 * Which picture a leader wears: the sad one while caged, the happy one once free. A sad picture
 * that is not loaded falls back to the happy one; null when neither is loaded.
 */
export function leaderPictureKey(
  def: BandleaderDef,
  caged: boolean,
  loaded: (key: string) => boolean,
): string | null {
  if (caged && loaded(def.sadKey)) return def.sadKey;
  return loaded(def.spriteKey) ? def.spriteKey : null;
}

/** The pictures to fetch for a leader: the happy one always, the sad one while it may be caged. */
export function leaderPictures(
  def: BandleaderDef,
  caged: boolean,
): readonly { readonly key: string; readonly path: string }[] {
  const happy = { key: def.spriteKey, path: def.path };
  return caged ? [{ key: def.sadKey, path: def.sadPath }, happy] : [happy];
}
