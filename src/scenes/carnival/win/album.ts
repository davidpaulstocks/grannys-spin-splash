/**
 * The band's album (pure over the save, unit-tested): which singers have been freed and the stars
 * each was won with, kept for good; and, for this session only, how many rounds each place's villain
 * has won (a knock-out, or a fight he outlasted), which is what the stars are counted from.
 */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';

/** What the album needs of a save. */
export interface AlbumSave {
  readonly carnivalFreed?: Readonly<Record<string, number>>;
}

/** The save with `placeId` freed at `stars`: a singer is never lost and its best stars are kept. */
export function withFreed<T extends AlbumSave>(save: T, placeId: string, stars: number): T {
  const had = save.carnivalFreed?.[placeId] ?? 0;
  if (had >= stars) return save;
  return { ...save, carnivalFreed: { ...save.carnivalFreed, [placeId]: stars } };
}

/** The journey indices of the singers in the album. */
export function freedIndices(save: AlbumSave): Set<number> {
  const out = new Set<number>();
  MAP_PLACES.forEach((p, i) => {
    if ((save.carnivalFreed?.[p.id] ?? 0) > 0) out.add(i);
  });
  return out;
}

/** How many singers are in the album. */
export function freedCount(save: AlbumSave): number {
  return freedIndices(save).size;
}

/** The stars a singer was won with (0 when it is not in the album). */
export function starsOf(save: AlbumSave, placeId: string): number {
  return save.carnivalFreed?.[placeId] ?? 0;
}

const losses = new Map<string, number>();

/** The villain of `placeId` won a round. */
export function noteLoss(placeId: string): void {
  losses.set(placeId, (losses.get(placeId) ?? 0) + 1);
}

/** Rounds the villain of `placeId` has won since the world was last won (or the page loaded). */
export function lossesIn(placeId: string): number {
  return losses.get(placeId) ?? 0;
}

/** The world was won: its count starts again. */
export function clearLosses(placeId: string): void {
  losses.delete(placeId);
}
