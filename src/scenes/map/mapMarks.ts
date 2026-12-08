/**
 * The sizes of the markers a place wears on the map (pure numbers, so the layout can keep clear of
 * them and be unit-tested without Phaser). The painted landmark is the place: these are small
 * markers over it.
 */

import type { MapModel } from './mapModel';
import type { Point } from './mapRules';

/** A place's round tap area, logical px across, centred on its point. */
export const PLACE_SIZE = 150;
/** The ring around the next or selected place, outer size. */
export const RING_SIZE = 176;
/** The pill of three stars under an open place: its size and how far below the point it is centred. */
export const PILL_WIDTH = 104;
export const PILL_HEIGHT = 36;
export const PILL_DROP = 86;
/** The padlock badge on a locked place. */
export const LOCK_SIZE = 60;
/** From a place's point to the bottom edge of its pill. */
export const PILL_BOTTOM = PILL_DROP + PILL_HEIGHT / 2;

/** The peek's window is this many logical px across, and sits this far clear of a place's ring. */
export const PEEK_SIZE = 260;
export const PEEK_GAP_PX = 14;

/** A peek is laid below a place nearer the map's top than this (up the screen), where there is no room above it. */
const TOP_ROOM_PX = PEEK_SIZE + RING_SIZE / 2 + PEEK_GAP_PX + 20;

/** Where the window's centre goes for a landmark: above it, or below when there is no room above. */
export function peekSpot(
  model: MapModel,
  place: Point,
): { readonly x: number; readonly y: number } {
  const reach = RING_SIZE / 2 + PEEK_GAP_PX + PEEK_SIZE / 2;
  const limit = model.wide ? model.length : model.thickness;
  const x = Math.min(limit - PEEK_SIZE / 2, Math.max(PEEK_SIZE / 2, place.x));
  return { x, y: place.y + (place.y < TOP_ROOM_PX ? reach : -reach) };
}
