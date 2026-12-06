/** The Worlds screen's few rules, pure over the save so they are unit-tested. */

import type { WorldDef } from '../../entities/world/world.types';
import { frontier, isVenueOpen } from '../../systems/Progress';
import type { SaveData } from '../../types/save';

/** Which world the screen opens on: the one asked for if open, else the saved selection if open, else the frontier. */
export function openingWorldId(
  save: SaveData,
  worlds: readonly WorldDef[],
  asked: string | undefined,
): string {
  for (const id of [asked, save.selectedWorldId]) {
    const world = worlds.find((w) => w.id === id);
    if (world && isVenueOpen(save, world)) return world.id;
  }
  return frontier(save, worlds).venueId;
}

/** What the toast says when a locked world is tapped. */
export function lockedWorldLine(name: string, toGo: number): string {
  return `${toGo} more ${toGo === 1 ? 'star opens' : 'stars open'} the ${name}`;
}
