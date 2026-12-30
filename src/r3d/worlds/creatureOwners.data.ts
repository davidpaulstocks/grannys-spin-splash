/** Which place's own cast a modelled creature belongs to: ONE ROW A WORLD (a world's models are fetched only where it is played). A creature not listed belongs to every place. */

import { KITCHEN_CREATURES } from '../creatures/cast.kitchen.data';

const own = (place: string, ids: readonly string[]): [string, string][] =>
  ids.map((id) => [id, place]);

export const CREATURE_OWNER: Readonly<Record<string, string>> = Object.fromEntries([
  ...own('kitchen', Object.keys(KITCHEN_CREATURES)),
]);

/** Whether the creature `id` is wanted in `place`: its own place's, or everyone's. */
export const creatureHere = (id: string, place: string): boolean => {
  const owner = Object.hasOwn(CREATURE_OWNER, id) ? CREATURE_OWNER[id] : undefined;
  return owner === undefined || owner === place;
};
