/**
 * The painted extras of 2026-12-08 (tools/bandleader-sheets.json, `npm run bandleaders`): one cartoon
 * animal who leads each world's band, the five Dry-lings and eight objects for the world map and the show. They are
 * fetched by the screens that use them, never at start-up (tools/budget-check.ts leaves them out of
 * the first download). Nothing in a scene uses them yet.
 */

import { SPRITE_KEYS } from '../../assets/keys';

/** One world's band leader: who it is, and where its picture is. */
export interface BandleaderDef {
  readonly worldId: string;
  /** A short, warm, alliterative first name with the animal. */
  readonly name: string;
  readonly spriteKey: string;
  readonly path: string;
}

const BANDLEADER_ROWS: readonly (readonly [worldId: string, name: string])[] = [
  ['garden', 'Fern the Frog'],
  ['kitchen', 'Chester the Cat'],
  ['workshop', 'Barney the Beaver'],
  ['toyshop', 'Teddy the Bear'],
  ['funfair', 'Max the Monkey'],
  ['disco', 'Flora the Flamingo'],
  ['bowling', 'Bruno the Bulldog'],
  ['office', 'Oswald the Owl'],
  ['stadium', 'Leo the Lion'],
  ['cricket', 'Clive the Cricket'],
  ['car', 'Sadie the Sheepdog'],
  ['train', 'Basil the Badger'],
  ['saloon', 'Ada the Armadillo'],
  ['desert', 'Cora the Camel'],
  ['jungle', 'Tilly the Toucan'],
  ['dino', 'Dexter the Dinosaur'],
  ['beach', 'Cleo the Crab'],
  ['speedboat', 'Sully the Seal'],
  ['ship', 'Polly the Parrot'],
  ['sea', 'Olive the Octopus'],
  ['castle', 'Hugo the Hedgehog'],
  ['haunted', 'Bertie the Bat'],
  ['mountains', 'Gus the Goat'],
  ['antarctica', 'Pippa the Penguin'],
  ['space', 'Robbie the Robot'],
];

/** Every world's band leader, by world id. */
export const BANDLEADERS: readonly BandleaderDef[] = BANDLEADER_ROWS.map(([worldId, name]) => ({
  worldId,
  name,
  spriteKey: SPRITE_KEYS.bandleader(worldId),
  path: SPRITE_KEYS.bandleaderPath(worldId),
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
  ['padlock', 'Golden padlock with the Dry Spell sun'],
];

/** The eight objects for the world map and the show: the six map objects, the cage a captured bandleader sits in and its padlock. */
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
