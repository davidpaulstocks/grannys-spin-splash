/**
 * The Grand Finale (docs/DRY_SPELL_PLAN.md, section 8): when all twenty-five places are restored, one
 * show on one stage with every bandleader. It is not a place on the map and not one of `WORLD_DEFS`;
 * its world is made here from the Garden's, with a wider wall that seats twenty-five, hubs that wear
 * the bandleaders' pictures, and the Garden's backdrop in full colour.
 */

import { BANDLEADERS } from '../bandleader/bandleader.data';
import { WORLD_DEFS } from './world.data';
import type { WorldDef } from './world.types';

/** The id of the Grand Finale's show and its score. */
export const FINALE_ID = 'finale';
/** Whose painting is behind the finale: the Garden's, in full colour. */
export const FINALE_BACKDROP_ID = 'garden';
/** How many bandleaders stand on the stage. */
export const FINALE_BAND = BANDLEADERS.length;
/** The wall: wide and tall enough for four rows of seven (sideways) or five of five (upright). */
const FINALE_WALL_AREA = { x: 90, y: 84, width: 1100, height: 390 } as const;

const GARDEN = WORLD_DEFS.find((w) => w.id === FINALE_BACKDROP_ID) ?? WORLD_DEFS[0];

/** The Grand Finale's world: the Garden's, with its own wall and a bandleader on every hub. */
export const FINALE_WORLD: WorldDef = {
  ...(GARDEN as WorldDef),
  id: FINALE_ID,
  name: 'Grand Finale',
  starsToOpen: 0,
  wallArea: FINALE_WALL_AREA,
  // Seat by seat in the score's line-up, which is the journey order, which is the bandleaders' order.
  seatPictures: BANDLEADERS.map((leader) => leader.spriteKey),
};

/** The world a show is played in: the Grand Finale's, or the place with this id (the first when unknown). */
export function showWorldFor(id: string | undefined): WorldDef {
  if (id === FINALE_ID) return FINALE_WORLD;
  return WORLD_DEFS.find((w) => w.id === id) ?? (WORLD_DEFS[0] as WorldDef);
}

/** Whether a show id is the Grand Finale. */
export function isFinale(id: string | undefined): boolean {
  return id === FINALE_ID;
}
