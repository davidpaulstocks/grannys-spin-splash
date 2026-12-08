/** What the map reports to the dev tools (src/dev/mapDebug.ts), and how it is worked out from the scene's parts. */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { isPlaceOpen, placeStars } from '../../systems/Journey';
import type { SaveData } from '../../types/save';
import type { BuiltMap } from './buildMap';
import type { WalkRig } from './buildWalk';
import type { MapModel } from './mapModel';

export interface MapDebugState {
  readonly scroll: number;
  readonly maxScroll: number;
  readonly minScroll: number;
  readonly wide: boolean;
  readonly selected: string | null;
  readonly next: string | null;
  readonly open: readonly string[];
  readonly restored: readonly string[];
  readonly busy: boolean;
  /** The mist line along the scroll axis, or null when every place is restored. */
  readonly mist: number | null;
  /** The place whose band is playing, and whether a peek is open. */
  readonly singing: string | null;
  readonly peeking: boolean;
}

/** Where Granny is (map shares), how she looks and whether she moves. */
export interface MapDebugGranny {
  readonly x: number;
  readonly y: number;
  readonly facing: string;
  readonly flipX: boolean;
  readonly moving: boolean;
  readonly selected: string | null;
  readonly led: boolean;
}

/** The scene's parts the report is read from. */
export interface MapDebugParts {
  readonly model: MapModel;
  readonly built: BuiltMap;
  readonly rig: WalkRig;
  readonly save: SaveData;
  readonly selected: string | null;
  readonly next: string | null;
  readonly busy: boolean;
  readonly singing: string | null;
  readonly peeking: boolean;
}

/** The whole report. */
export function describeMap(p: MapDebugParts): MapDebugState {
  const { min, max } = p.rig.camera.range;
  return {
    scroll: p.rig.camera.offset,
    maxScroll: max,
    minScroll: min,
    wide: p.model.wide,
    selected: p.selected,
    next: p.next,
    open: MAP_PLACES.filter((m) => isPlaceOpen(p.save, m.id)).map((m) => m.id),
    restored: MAP_PLACES.filter((m) => placeStars(p.save, m.id) > 0).map((m) => m.id),
    busy: p.busy,
    mist: p.built.mist.line,
    singing: p.singing,
    peeking: p.peeking,
  };
}

/** Granny's report. */
export function describeGranny(p: MapDebugParts): MapDebugGranny {
  const { walker } = p.rig;
  const at = walker.position;
  const m = p.model;
  return {
    x: at.x / (m.wide ? m.length : m.thickness),
    y: at.y / (m.wide ? m.thickness : m.length),
    facing: walker.look.pose,
    flipX: walker.look.flipX,
    moving: walker.moving,
    selected: p.selected,
    led: walker.led,
  };
}

/** A point given as shares of the map's size, in map px. */
export function fromShares(m: MapModel, sx: number, sy: number): { x: number; y: number } {
  return { x: sx * (m.wide ? m.length : m.thickness), y: sy * (m.wide ? m.thickness : m.length) };
}
