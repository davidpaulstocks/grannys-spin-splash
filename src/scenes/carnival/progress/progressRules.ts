/**
 * The road's rules (pure, unit-tested): which places a rail shows and how, where the bus is on the
 * world's road, which places are milestones and how far the next band is from complete, where every
 * place stands on the road ahead, and when the welcome back is shown.
 */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { isPassed } from '../../../systems/Journey';
import type { SaveData } from '../../../types/save';
import { freedIndices } from '../win/album';
import { AHEAD, BAND_OF, RAIL, ROAD_STEPS } from './progress.data';

/** Places on the journey. */
export const JOURNEY = MAP_PLACES.length;

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Whether journey index `i` completes a band (the fifth, tenth... place; the last place is one too). */
export function isMilestone(i: number, total: number = JOURNEY): boolean {
  return i >= 0 && i < total && ((i + 1) % BAND_OF === 0 || i === total - 1);
}

/** The first milestone at or after `i`, or -1 off the journey. */
export function milestoneFrom(i: number, total: number = JOURNEY): number {
  if (i < 0 || i >= total) return -1;
  for (let k = i; k < total; k++) if (isMilestone(k, total)) return k;
  return total - 1;
}

/** The places of the band milestone `m` completes (the five up to it, fewer at a short last band). */
export function bandOf(m: number, total: number = JOURNEY): number[] {
  if (!isMilestone(m, total)) return [];
  const first = Math.floor(m / BAND_OF) * BAND_OF;
  const out: number[] = [];
  for (let i = Math.min(first, m); i <= m; i++) out.push(i);
  return out;
}

/** How many singers of milestone `m`'s band are free, of how many. */
export function bandProgress(
  m: number,
  done: ReadonlySet<number>,
  total: number = JOURNEY,
): { have: number; need: number } {
  const band = bandOf(m, total);
  return { have: band.filter((i) => done.has(i)).length, need: band.length };
}

/** True when freeing place `i` (now in `done`) has just completed its band. */
export function bandCompletedBy(
  i: number,
  done: ReadonlySet<number>,
  total: number = JOURNEY,
): boolean {
  if (!isMilestone(i, total)) return false;
  const p = bandProgress(i, done, total);
  return p.have === p.need;
}

/** The places that count as done: in the album, or passed on the journey (an older save). */
export function doneIndices(save: SaveData): Set<number> {
  const out = freedIndices(save);
  MAP_PLACES.forEach((p, i) => {
    if (isPassed(save, p.id)) out.add(i);
  });
  return out;
}

export type StopRole = 'done' | 'missed' | 'current' | 'next' | 'later';

/** One place on a rail: its journey index, how it is shown, and whether a gold record (or the crown) marks it. */
export interface RoadStop {
  readonly index: number;
  readonly role: StopRole;
  readonly milestone: boolean;
  readonly final: boolean;
}

function stop(index: number, role: StopRole, total: number): RoadStop {
  return { index, role, milestone: isMilestone(index, total), final: index === total - 1 };
}

/** The rail while world `current` is played: the place before it (when there is one), it, and up to `ahead` after it. */
export function railStops(
  current: number,
  done: ReadonlySet<number>,
  ahead: number,
  total: number = JOURNEY,
): RoadStop[] {
  const at = clamp(Math.floor(current), 0, total - 1);
  const out: RoadStop[] = [];
  if (at > 0) out.push(stop(at - 1, done.has(at - 1) ? 'done' : 'missed', total));
  out.push(stop(at, 'current', total));
  for (let k = 1; k <= ahead && at + k < total; k++)
    out.push(stop(at + k, k === 1 ? 'next' : 'later', total));
  return out;
}

/** The bus's step on the world's road: one stone for each wave cleared (0 to 5), the last stone while the villain is fought. */
export function roadStepOf(cleared: number, bossOut: boolean): number {
  if (bossOut) return ROAD_STEPS - 1;
  return clamp(Math.floor(cleared), 0, ROAD_STEPS - 1);
}

/** The part of the screen the rail may use. */
export interface RailView {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly portrait: boolean;
}

export interface RailBadge {
  readonly stop: RoadStop;
  readonly x: number;
  readonly d: number;
}

export interface RailLayout {
  readonly y: number;
  readonly badges: readonly RailBadge[];
  /** The five stones (the waves), left to right. */
  readonly stones: readonly number[];
  /** Where the bus sets off (the stop before, or the start post) and where the world's badge begins. */
  readonly roadFrom: number;
  readonly roadTo: number;
  /** The start post when there is no stop before (the first world). */
  readonly post: number | null;
  readonly left: number;
  readonly right: number;
  readonly scale: number;
}

const POST_PX = 14;
/** The rail is drawn no smaller than this before a place ahead is left off. */
const RAIL_MIN_SCALE = 0.84;

/** Where the rail's parts stand: centred between the coins and the hearts, badges after the world dropped until it fits. */
export function railLayout(v: RailView, stops: readonly RoadStop[]): RailLayout {
  const k = v.portrait ? 'portrait' : 'landscape';
  const roomL = v.left + RAIL.coinZone;
  const roomR = v.left + v.width - RAIL.heartZone;
  const maxW = Math.max(120, Math.min(RAIL.maxWidth, roomR - roomL));
  const cur = stops.findIndex((s) => s.role === 'current');
  const before = cur > 0 ? stops[cur - 1] : undefined;
  let after = stops.slice(cur + 1, cur + 1 + RAIL.maxAhead[k]);
  const pitch = RAIL.stonePitch[k];
  const widthOf = (n: number): number =>
    (before ? RAIL.other[k] : POST_PX) +
    RAIL.gap +
    pitch * (ROAD_STEPS - 1) +
    RAIL.gap +
    RAIL.current[k] +
    n * (RAIL.aheadGap[k] + RAIL.other[k]);
  // It may shrink a little to keep a place ahead; past that, places ahead are dropped.
  while (after.length > 1 && widthOf(after.length) * RAIL_MIN_SCALE > maxW)
    after = after.slice(0, -1);
  const natural = widthOf(after.length);
  const scale = Math.min(1, maxW / natural);
  const s = (n: number): number => n * scale;
  const width = s(natural);
  const centre = (roomL + roomR) / 2;
  let x = centre - width / 2;
  const badges: RailBadge[] = [];
  let post: number | null = null;
  let roadFrom: number;
  if (before) {
    badges.push({ stop: before, x: x + s(RAIL.other[k]) / 2, d: s(RAIL.other[k]) });
    roadFrom = x + s(RAIL.other[k]);
    x = roadFrom + s(RAIL.gap);
  } else {
    post = x + s(POST_PX) / 2;
    roadFrom = x + s(POST_PX);
    x = roadFrom + s(RAIL.gap);
  }
  const stones: number[] = [];
  for (let i = 0; i < ROAD_STEPS - 1; i++) stones.push(x + s(pitch) * (i + 0.5));
  x += s(pitch * (ROAD_STEPS - 1)) + s(RAIL.gap);
  const roadTo = x;
  const current = stops[cur];
  if (current) badges.push({ stop: current, x: x + s(RAIL.current[k]) / 2, d: s(RAIL.current[k]) });
  x += s(RAIL.current[k]);
  for (const a of after) {
    x += s(RAIL.aheadGap[k]);
    badges.push({ stop: a, x: x + s(RAIL.other[k]) / 2, d: s(RAIL.other[k]) });
    x += s(RAIL.other[k]);
  }
  return {
    y: v.top + RAIL.y[k],
    badges,
    stones,
    roadFrom,
    roadTo,
    post,
    left: centre - width / 2,
    right: centre + width / 2,
    scale,
  };
}

/** The bus's x for a (fractional) step: from the road's start to the stone of the last wave cleared, then the world's badge. */
export function busX(l: RailLayout, step: number): number {
  const s = clamp(step, 0, ROAD_STEPS);
  if (s <= 0) return l.roadFrom;
  const lo = Math.floor(s);
  const hi = Math.min(ROAD_STEPS, lo + 1);
  const at = (n: number): number =>
    n <= 0 ? l.roadFrom : n >= ROAD_STEPS ? l.roadTo : (l.stones[n - 1] ?? l.roadTo);
  return at(lo) + (at(hi) - at(lo)) * (s - lo);
}

/** The road ahead: every place's x on a strip `w` wide (from 0), the badge size, which places are badges, and the bus's lane. */
export interface AheadLayout {
  readonly xs: readonly number[];
  readonly badgeD: number;
  readonly first: number;
  readonly last: number;
  /** The stretch of road between the place `at` and the next, where the bus drives (equal at the journey's end). */
  readonly laneFrom: number;
  readonly laneTo: number;
}

/**
 * The place `at` and the `ahead` after it are badges and take most of the road, with a lane between
 * `at` and the next for the bus to drive along; every other place is a dot on what is left, so the
 * whole journey (the start to the crown) is always on the strip.
 */
export function aheadLayout(
  w: number,
  at: number,
  badgeMax: number,
  total: number = JOURNEY,
  ahead: number = AHEAD.ahead,
  minPitch: number = AHEAD.minPitch,
  lane: number = AHEAD.lane,
): AheadLayout {
  const a = clamp(Math.floor(at), 0, total - 1);
  const last = Math.min(total - 1, a + ahead);
  const first = Math.max(0, last - ahead);
  const nBig = last - first + 1;
  const nSmall = total - nBig;
  const laneW = a + 1 <= last ? lane : 0;
  const pitch = Math.max(2, Math.min(minPitch, (w * 0.4) / Math.max(1, nSmall)));
  const big = Math.max(8, Math.min(badgeMax * 1.25, (w - nSmall * pitch - laneW) / nBig));
  let x = (w - (nBig * big + nSmall * pitch + laneW)) / 2;
  const xs: number[] = [];
  let laneFrom = 0;
  for (let i = 0; i < total; i++) {
    const cell = i >= first && i <= last ? big : pitch;
    xs.push(x + cell / 2);
    x += cell;
    if (i === a) {
      laneFrom = x;
      x += laneW;
    }
  }
  return {
    xs,
    badgeD: Math.min(badgeMax, big * 0.86),
    first,
    last,
    laneFrom,
    laneTo: laneFrom + laneW,
  };
}

/** The welcome back is shown once a session, to a returning player (a world freed) landing past the first world. */
export function wantsWelcome(o: {
  readonly seen: boolean;
  readonly firstLaunch: boolean;
  readonly index: number;
  readonly doneCount: number;
}): boolean {
  return !o.seen && !o.firstLaunch && o.index > 0 && o.doneCount > 0;
}
