/**
 * The places that stand in 3D (the diorama). A world adds ONE row here and one row in `placeStages.ts`
 * (see docs/WORLD_KITCHEN_2026-12-30.md for the steps). The Garden is the original and has its own pipeline;
 * every other place is built by its row in `placeStages.ts`. Kept apart from that registry so that
 * the flag code does not load any world's painting code.
 */

export const STAGE_PLACES: readonly string[] = ['garden', 'kitchen'];

/** Places whose stage is a still picture shown while it loads (only the Garden has painted stills). */
/** The places with painted bushes and trees to hide behind (`Occluders`); a place without them has none, not the Garden's. */
export const COVER_PLACES: readonly string[] = ['garden'];

export const STILL_PLACES: readonly string[] = ['garden'];

export const inStagePlaces = (placeId: string | undefined): boolean =>
  placeId !== undefined && STAGE_PLACES.includes(placeId);
