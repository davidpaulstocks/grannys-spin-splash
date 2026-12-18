/**
 * The tour bus's route over the painted map (pure, unit-tested): the road between the place just
 * left and the next, read from the map's own curve (`roadPoint`), where the bus parks at each end,
 * where a chest stands on the way, which way the bus faces and leans, where the camera is, and
 * which map panels the ride needs. Works for the wide map (sideways) and the tall one (upright).
 */

import { along, buildMapModel, type MapModel, type MapViewSize } from '../../map/mapModel';
import { roadPoint, type Point } from '../../map/mapRules';
import { panelsWanted } from '../../map/panelRules';
import { journeyDirection } from '../../map/walkRules';
import { BUS_MAP } from './busMap.data';

/** The road from one parking spot to the next. */
export interface BusRoute {
  readonly model: MapModel;
  /** The landmarks the ride joins; `toLandmark` is where the bus ends (an exit point after the last place). */
  readonly fromLandmark: Point;
  readonly toLandmark: Point;
  /** Where the bus parks at each end. */
  readonly start: Point;
  readonly end: Point;
  /** The road's samples and the distance along it at each, px. */
  readonly samples: readonly Point[];
  readonly cumulative: readonly number[];
  readonly length: number;
  /** The chest on the road and the progress where the bus stops for it (both null when there is none). */
  readonly chest: Point | null;
  readonly stopAt: number | null;
  readonly windowLength: number;
  /** The scroll limits of the camera: it may go a little past either end of the map, so a place at an end can stand in the middle of the screen. */
  readonly scrollMin: number;
  readonly scrollMax: number;
  /** True when `toId` was a real place (false: the bus drives off the end of the journey). */
  readonly toIsPlace: boolean;
}

/** The model of the map for a screen of `size` (the wide map sideways, the tall one upright). */
export function busMapModel(size: MapViewSize, portrait: boolean): MapModel {
  return buildMapModel(!portrait, size);
}

/** Where the bus parks at `place`: `BUS_MAP.parkAlong` px from its middle toward `toward`. */
export function parkingSpot(place: Point, toward: Point): Point {
  const dx = toward.x - place.x;
  const dy = toward.y - place.y;
  const d = Math.max(1, Math.hypot(dx, dy));
  return {
    x: place.x + (dx / d) * BUS_MAP.parkAlong,
    y: place.y + (dy / d) * BUS_MAP.parkAlong,
  };
}

/** The point just past the end of the journey the bus drives to after the last place. */
function exitPoint(model: MapModel, from: Point): Point {
  const d = journeyDirection(model) * BUS_MAP.exitPx;
  return model.wide ? { x: from.x + d, y: from.y } : { x: from.x, y: from.y + d };
}

/**
 * The route from place `fromId` to place `toId` (null after the last place: the bus drives off the
 * end), with a chest on the way when `withChest`. Null when `fromId` is not on the map.
 */
export function buildBusRoute(
  model: MapModel,
  fromId: string,
  toId: string | null,
  withChest: boolean,
  windowLength: number,
): BusRoute | null {
  const from = model.places.find((p) => p.id === fromId);
  if (!from) return null;
  const to = toId === null ? undefined : model.places.find((p) => p.id === toId);
  const toLandmark: Point = to ?? exitPoint(model, from);
  const start = parkingSpot(from, toLandmark);
  const end = to ? parkingSpot(to, from) : exitPoint(model, start);
  const samples: Point[] = [];
  const cumulative: number[] = [];
  let length = 0;
  for (let i = 0; i <= BUS_MAP.samples; i++) {
    const p = roadPoint(start, end, i / BUS_MAP.samples);
    const last = samples[samples.length - 1];
    if (last) length += Math.hypot(p.x - last.x, p.y - last.y);
    samples.push(p);
    cumulative.push(length);
  }
  const route: BusRoute = {
    model,
    fromLandmark: from,
    toLandmark,
    start,
    end,
    samples,
    cumulative,
    length,
    chest: null,
    stopAt: null,
    windowLength,
    scrollMin: -windowLength * BUS_MAP.overscroll,
    scrollMax: Math.max(0, model.length - windowLength * (1 - BUS_MAP.overscroll)),
    toIsPlace: to !== undefined,
  };
  if (!withChest) return route;
  const chestAt = BUS_MAP.chestAt;
  const stop = Math.max(0.12, chestAt - BUS_MAP.stopGap / Math.max(1, length));
  return { ...route, chest: routePoint(route, chestAt), stopAt: Math.min(stop, chestAt - 0.05) };
}

/** The point at progress `p` (0 to 1, by distance) along the road. */
export function routePoint(route: BusRoute, p: number): Point {
  const wanted = Math.min(1, Math.max(0, p)) * route.length;
  const { cumulative, samples } = route;
  let i = 1;
  while (i < cumulative.length - 1 && (cumulative[i] ?? 0) < wanted) i++;
  const a = samples[i - 1];
  const b = samples[i];
  if (!a || !b) return route.start;
  const span = (cumulative[i] ?? 0) - (cumulative[i - 1] ?? 0);
  const t = span <= 0 ? 0 : (wanted - (cumulative[i - 1] ?? 0)) / span;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** The direction of travel at progress `p`, radians (0 = right, down is positive): the top-down bus turns to face it. */
export function routeAngle(route: BusRoute, p: number): number {
  const a = routePoint(route, p - BUS_MAP.headingSpan);
  const b = routePoint(route, p + BUS_MAP.headingSpan);
  return Math.atan2(b.y - a.y, b.x - a.x);
}

/**
 * The camera's scroll at progress `p`: it keeps the bus about `BUS_MAP.focus` of the way along the
 * window, from centred on the place just left to centred on the next, never leaving the map.
 */
export function routeScroll(route: BusRoute, p: number): number {
  const share = Math.min(1, Math.max(0, p));
  const bus = routePoint(route, p);
  const lean = {
    x:
      (route.fromLandmark.x - route.start.x) * (1 - share) +
      (route.toLandmark.x - route.end.x) * share,
    y:
      (route.fromLandmark.y - route.start.y) * (1 - share) +
      (route.toLandmark.y - route.end.y) * share,
  };
  const at = along(route.model, { x: bus.x + lean.x, y: bus.y + lean.y });
  return Math.min(
    route.scrollMax,
    Math.max(route.scrollMin, at - route.windowLength * BUS_MAP.focus),
  );
}

/** The panels of the map the ride shows: those near the camera at the start, along the road and at the end. */
export function routePanels(route: BusRoute): readonly number[] {
  const wanted = new Set<number>();
  for (let i = 0; i <= 8; i++) {
    const scroll = routeScroll(route, i / 8);
    for (const index of panelsWanted(route.model.slices, scroll, route.windowLength, 0.1)) {
      wanted.add(index);
    }
  }
  return [...wanted].sort((a, b) => a - b);
}
