/**
 * The Colour-In Tour's plain state (pure, unit-tested): which place is which on the journey, its band
 * size, a new run, and which place a launch opens. Lane 8 extends this file with the save's own
 * `restore` record; until then a place counts as done when the Concert freed its bandleader or the
 * Show gave it a star (docs/FINAL_STRATEGY.md, lane 8).
 */

import type { GunDef } from '../../entities/gun/gun.types';
import { GIGS_PER_VENUE, gigFor } from '../../entities/world/gigs.data';
import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { DEFAULT_WORLD_ID, WORLD_DEFS } from '../../entities/world/world.data';
import type { RestorePlace, SaveData } from '../../types/save';
import { isComplete } from '../concert/concertState';
import { MUSICIANS_BY_PLACE, MUSICIANS_LATER } from './restore.data';
import type { RestoreRun } from './restore.types';

/** The place's position on the journey (0 is the Garden); 0 for an id not on the map. */
export function placeIndexOf(placeId: string): number {
  return Math.max(
    0,
    MAP_PLACES.findIndex((p) => p.id === placeId),
  );
}

/** The world's full band: the musicians of its last gig on the ladder (Infinity for an unknown id). */
export function fullBandOf(placeId: string): number {
  const world = WORLD_DEFS.find((w) => w.id === placeId);
  return world ? gigFor(world, GIGS_PER_VENUE - 1).band : Number.POSITIVE_INFINITY;
}

/** Musicians to bring back at the place at `placeIndex`: its row of the table, never above `fullBand`. */
export function musiciansFor(placeIndex: number, fullBand: number): number {
  const table = MUSICIANS_BY_PLACE[placeIndex] ?? MUSICIANS_LATER;
  return Math.max(1, Math.min(table, fullBand));
}

/** The most padlocks a cage holds. */
const PADLOCK_COUNT = 3;

/** The saved record of a place, or an empty one (an older save has none). */
export function placeRecord(save: SaveData, placeId: string): RestorePlace {
  const saved = save.restore?.[placeId];
  return {
    back: Math.max(0, Math.floor(saved?.back ?? 0)),
    padlocks: Math.min(PADLOCK_COUNT, Math.max(0, Math.floor(saved?.padlocks ?? 0))),
    done: saved?.done === true,
    ...(saved?.wash ? { wash: saved.wash } : {}),
  };
}

/**
 * True when the place is finished for the tour's purposes: its own record says so, or the Concert
 * freed its bandleader, or the Show gave it a star (so a player from either keeps their places).
 */
export function isPlaceDone(save: SaveData, placeId: string): boolean {
  return (
    placeRecord(save, placeId).done ||
    isComplete(save, placeId) ||
    (save.showStars?.[placeId] ?? 0) > 0
  );
}

/** Places finished across the journey. */
export function donePlaceCount(save: SaveData): number {
  return MAP_PLACES.filter((p) => isPlaceDone(save, p.id)).length;
}

/**
 * The save with `patch` written into the place's record. Progress only ever grows (musicians back
 * and padlocks never fall; a done place stays done), so a late or repeated write cannot undo a
 * player's colour. Blasters, the bank and every other field are untouched.
 */
export function withPlaceRecord(
  save: SaveData,
  placeId: string,
  patch: Partial<RestorePlace>,
): SaveData {
  const old = placeRecord(save, placeId);
  const wash = patch.wash ?? old.wash;
  const next: RestorePlace = {
    back: Math.max(old.back, Math.floor(patch.back ?? old.back)),
    padlocks: Math.min(PADLOCK_COUNT, Math.max(old.padlocks, patch.padlocks ?? old.padlocks)),
    done: old.done || patch.done === true,
    ...(wash ? { wash } : {}),
  };
  return { ...save, restore: { ...(save.restore ?? {}), [placeId]: next } };
}

/** The place the tour is at: the first not done, else the last place on the journey. */
export function currentRestorePlace(save: SaveData): string {
  const open = MAP_PLACES.find((p) => !isPlaceDone(save, p.id));
  return open?.id ?? MAP_PLACES[MAP_PLACES.length - 1]?.id ?? DEFAULT_WORLD_ID;
}

/** The place after `placeId` on the journey, or null after the last. */
export function nextRestorePlace(placeId: string): string | null {
  const index = MAP_PLACES.findIndex((p) => p.id === placeId);
  return index < 0 ? null : (MAP_PLACES[index + 1]?.id ?? null);
}

function stageOf(padlocks: number): 0 | 1 | 2 | 3 {
  return padlocks >= 3 ? 3 : padlocks === 2 ? 2 : padlocks === 1 ? 1 : 0;
}

/** A run about to open at `placeId`, nothing yet done. */
export function newRestoreRun(o: {
  placeId: string;
  firstEver: boolean;
  blaster: GunDef;
  /** What a saved visit left: the verse and cage the run starts at (none for a place not begun). */
  record?: RestorePlace;
}): RestoreRun {
  const placeIndex = placeIndexOf(o.placeId);
  const padlocks = o.record?.padlocks ?? 0;
  return {
    placeId: o.placeId,
    placeIndex,
    musicians: musiciansFor(placeIndex, fullBandOf(o.placeId)),
    firstEver: o.firstEver,
    blaster: o.blaster,
    stage: stageOf(padlocks),
    padlocks,
    leader: o.record?.done ? 'back' : padlocks >= PADLOCK_COUNT ? 'open' : 'caged',
    bus: 'away',
    started: false,
    live: false,
    wasLive: false,
    leaving: false,
    lastSoakAt: 0,
    lastInputAt: 0,
  };
}
