/**
 * cast/'s seating (lane 3, pure). The wall itself is laid out once by `ShowWall.layOut` (the layout
 * the Show and the Concert use at every screen shape); this file names each seat's size and checks a
 * plan against what must stay clear of it: other seats, the cage, the rig's floor, and an upright
 * phone's top.
 */

import { MOUNT_RADIUS_SCALE, SPINNER_DEFS } from '../../../entities/spinner/spinner.data';
import { MOUNT_BY_WORLD } from '../../../entities/world/world.data';
import type { WorldDef } from '../../../entities/world/world.types';
import { fitScaleForBand, layoutBand } from '../../../utils/grid';
import { view } from '../../../utils/view';
import { bandMaxPerRow, gigWallArea } from '../../game/gigLayout';
import { showLayout } from '../../show/showLayout';
import type { CastSize, Rect } from '../restore.types';
import {
  CAGE_FOOT_GAP_PX,
  CAGE_MIN_HEIGHT_PX,
  CAGE_WALL_GAP_PX,
  LIFT_GAP_PX,
  LIFT_MAX,
  LIFT_PASSES,
  MIN_SEAT_DIAMETER_PX,
  MIN_SEAT_DIAMETER_SIDEWAYS_PX,
  MIN_WALL_HEIGHT_PX,
  SIZE_PATTERN,
  SIZE_SCALE,
  UPRIGHT_TOP_CLEAR_PX,
} from './cast.data';

/** One seat: its centre and its radius on screen. */
export interface SeatShape {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** The size of the musician in line-up seat `seat`. */
export function castSizeFor(seat: number): CastSize {
  return SIZE_PATTERN[seat % SIZE_PATTERN.length] ?? 'medium';
}

/** A seat's radius on screen once its size is applied to the spinner's plain radius. */
export function seatRadius(plainRadius: number, size: CastSize): number {
  return plainRadius * SIZE_SCALE[size];
}

/**
 * The seats `wallBuilder.buildWall` makes for `count` musicians of `world` (the same positions and
 * fit; each radius is the spinner kind's, sized by `castSizeFor`, then lifted on an upright phone
 * as the cast lifts them). A model of what the scene builds, for tests and checks.
 */
export function modelSeats(world: WorldDef, count: number): SeatShape[] {
  const cast = castWorld(world);
  const area = gigWallArea(cast.wallArea ?? { x: 0, y: 0, width: 0, height: 0 });
  const { positions, cols, rows } = layoutBand(
    count,
    area.x,
    area.y,
    area.width,
    area.height,
    bandMaxPerRow(count),
  );
  const radii = cast.types.map((k) => SPINNER_DEFS.find((d) => d.type === k)?.r ?? 0);
  const mounted = MOUNT_BY_WORLD[cast.id] !== undefined;
  const maxRadius = Math.max(...radii) * (mounted ? MOUNT_RADIUS_SCALE : 1);
  const fit = fitScaleForBand(cols, rows, area.width, area.height, maxRadius);
  const plain = positions.map((p, seat) => ({
    x: p.x,
    y: p.y,
    r: seatRadius((radii[seat % radii.length] ?? 0) * fit, castSizeFor(seat)),
  }));
  return liftSeats(plain, minSeatDiameter());
}

/** The smallest a seat is lifted to: 96 px across upright (a phone), `MIN_SEAT_DIAMETER_SIDEWAYS_PX` sideways. */
export function minSeatDiameter(): number {
  return view.portrait ? MIN_SEAT_DIAMETER_PX : MIN_SEAT_DIAMETER_SIDEWAYS_PX;
}

/** What a plan must clear. */
export interface SeatKeepOut {
  readonly rects: readonly Rect[];
  readonly circles: readonly SeatShape[];
  /** An upright phone: the view's top edge (seats stay `UPRIGHT_TOP_CLEAR_PX` below it). Omit sideways. */
  readonly uprightTop?: number;
  /** Seats must be at least this many px across (a phone); omit to skip the check. */
  readonly minDiameter?: number;
}

function circleHitsRect(c: SeatShape, r: Rect): boolean {
  const nx = Math.max(r.x, Math.min(c.x, r.x + r.width));
  const ny = Math.max(r.y, Math.min(c.y, r.y + r.height));
  return Math.hypot(c.x - nx, c.y - ny) < c.r;
}

/** Every way `seats` breaks the keep-out, as short sentences (empty when it is clean). */
export function seatProblems(seats: readonly SeatShape[], keep: SeatKeepOut): string[] {
  const out: string[] = [];
  const minD = keep.minDiameter ?? 0;
  seats.forEach((s, i) => {
    if (s.r * 2 < minD) out.push(`seat ${i} is ${(s.r * 2).toFixed(0)} px across`);
    if (keep.uprightTop !== undefined && s.y - s.r < keep.uprightTop + UPRIGHT_TOP_CLEAR_PX)
      out.push(`seat ${i} is under the top of the screen`);
    keep.rects.forEach((r, k) => {
      if (circleHitsRect(s, r)) out.push(`seat ${i} touches keep-out box ${k}`);
    });
    keep.circles.forEach((c, k) => {
      if (Math.hypot(s.x - c.x, s.y - c.y) < s.r + c.r)
        out.push(`seat ${i} touches keep-out disc ${k}`);
    });
    for (let j = i + 1; j < seats.length; j++) {
      const o = seats[j];
      if (o && Math.hypot(s.x - o.x, s.y - o.y) < s.r + o.r)
        out.push(`seat ${i} overlaps seat ${j}`);
    }
  });
  return out;
}

/** The smallest diameter among `seats`, px (Infinity for none). */
export function smallestDiameter(seats: readonly SeatShape[]): number {
  return seats.length === 0 ? Number.POSITIVE_INFINITY : Math.min(...seats.map((s) => s.r * 2));
}

/** The lowest the wall may end sideways so a cage of at least `CAGE_MIN_HEIGHT_PX` stands clear under it (the cage stands on the Show's ground line). */
export function wallBottomLimit(): number {
  return showLayout().bar.y - CAGE_FOOT_GAP_PX - CAGE_MIN_HEIGHT_PX - CAGE_WALL_GAP_PX;
}

/** `area` with its bottom raised to `limit` where it runs lower (never under `MIN_WALL_HEIGHT_PX` tall). */
export function clampWallArea(area: Rect, limit: number): Rect {
  const bottom = area.y + area.height;
  if (bottom <= limit) return area;
  return { ...area, height: Math.max(MIN_WALL_HEIGHT_PX, limit - area.y) };
}

/**
 * The world as the cast lays it out: sideways its wall ends high enough for the cage underneath.
 * Upright the wall already ends well above the cage, so the world is handed back as it is.
 */
export function castWorld(world: WorldDef): WorldDef {
  if (view.portrait || !world.wallArea) return world;
  const clamped = clampWallArea(gigWallArea(world.wallArea), wallBottomLimit());
  return clamped === world.wallArea ? world : { ...world, wallArea: clamped };
}

/**
 * Grows every seat narrower than `minDiameter` up to it, as far as its neighbours allow
 * (`LIFT_GAP_PX` kept between any two seats, no seat grown past `LIFT_MAX` times). Seats already wide
 * enough keep their size; a seat that would crowd a neighbour gives back its extra first.
 */
export function liftSeats(seats: readonly SeatShape[], minDiameter: number): SeatShape[] {
  const out = seats.map((s) => ({
    ...s,
    r: Math.min(s.r * LIFT_MAX, Math.max(s.r, minDiameter / 2)),
  }));
  for (let pass = 0; pass < LIFT_PASSES; pass++) {
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const a = out[i];
        const b = out[j];
        const base = seats[i];
        const baseB = seats[j];
        if (!a || !b || !base || !baseB) continue;
        const room = Math.hypot(a.x - b.x, a.y - b.y) - LIFT_GAP_PX;
        const over = a.r + b.r - room;
        if (over <= 0) continue;
        const spareA = a.r - base.r;
        const spareB = b.r - baseB.r;
        const spare = spareA + spareB;
        if (spare <= 0) continue;
        const take = Math.min(over, spare);
        a.r -= (take * spareA) / spare;
        b.r -= (take * spareB) / spare;
      }
    }
  }
  return out;
}

export { MIN_SEAT_DIAMETER_PX };
