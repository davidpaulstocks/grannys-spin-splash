/**
 * The map as the scene sees it, whichever way up the screen is held: an axis-agnostic description
 * (pure, so it is unit-tested). A phone held upright shows the TALL map, which scrolls up and down;
 * a screen held sideways shows the WIDE map, whose height fills the view and which scrolls left and
 * right. Both are a row of slices laid end to end along the scroll axis, with the places at known
 * points; everything that scrolls, colours and travels is written against this description.
 */

import {
  MAP_ART,
  MAP_ART_WIDE,
  MAP_PLACES,
  MAP_PLACES_WIDE,
  type MapPlace,
} from '../../entities/world/mapPlaces.data';

/** One slice of the map: where it starts along the scroll axis and how big it is, in logical px. */
export interface MapSlice {
  readonly index: number;
  /** Distance from the map's start (its top, or its left) to this slice's start. */
  readonly offset: number;
  /** Size along the scroll axis. */
  readonly length: number;
  /** Size across it. */
  readonly width: number;
  readonly height: number;
}

/** A place's point on the map, in logical px from the map's top-left corner. */
export interface MapPoint {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

export interface MapModel {
  /** True for the wide map (scrolls along x), false for the tall one (scrolls along y). */
  readonly wide: boolean;
  /** Logical px per shipped map pixel. */
  readonly scale: number;
  /** Total size along the scroll axis, and across it. */
  readonly length: number;
  readonly thickness: number;
  readonly slices: readonly MapSlice[];
  readonly places: readonly MapPoint[];
}

/** The view a map is built for: its size, in logical px. */
export interface MapViewSize {
  readonly width: number;
  readonly height: number;
}

/** Builds the tall map for a view this wide, or the wide map for a view this tall. */
export function buildMapModel(wide: boolean, size: MapViewSize): MapModel {
  const art = wide ? MAP_ART_WIDE : MAP_ART;
  const placed: readonly MapPlace[] = wide ? MAP_PLACES_WIDE : MAP_PLACES;
  const scale = (wide ? size.height / art.height : size.width / art.width) || 1;
  const width = art.width * scale;
  const height = art.height * scale;
  let offset = 0;
  const slices = art.slices.map((shipped, index): MapSlice => {
    const length = shipped * scale;
    const slice: MapSlice = {
      index,
      offset,
      length,
      width: wide ? length : width,
      height: wide ? height : length,
    };
    offset += length;
    return slice;
  });
  return {
    wide,
    scale,
    length: wide ? width : height,
    thickness: wide ? height : width,
    slices,
    places: placed.map((p) => ({ id: p.id, x: p.x * width, y: p.y * height })),
  };
}

/** A point's distance along the scroll axis. */
export function along(model: MapModel, point: { readonly x: number; readonly y: number }): number {
  return model.wide ? point.x : point.y;
}

/** Room left past each end of the map, so a place at its very edge can be scrolled clear of the controls laid over it. */
export interface ScrollPad {
  readonly start: number;
  readonly end: number;
}

/** The furthest the map scrolls (at its end), given the length of the window it scrolls in and the room past that end. */
export function maxScroll(model: MapModel, windowLength: number, pad: ScrollPad): number {
  return Math.max(-pad.start, model.length - windowLength + pad.end);
}

/** The scroll that puts `position` (along the axis) at `windowLength * fraction` into the window, kept inside the map and its padding. */
export function scrollToPlace(
  model: MapModel,
  position: number,
  windowLength: number,
  fraction: number,
  pad: ScrollPad,
): number {
  const wanted = position - windowLength * fraction;
  return Math.min(maxScroll(model, windowLength, pad), Math.max(-pad.start, wanted));
}
