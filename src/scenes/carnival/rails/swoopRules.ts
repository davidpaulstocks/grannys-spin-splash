/** The swoopers' pure rules: which path, how it is shaped and timed, where the character is on it, where a bomb should aim to meet it, and how its playing pays. */

import type { Rng } from '../behaviours';
import type { SwoopKind } from './swoopTypes';
import {
  DURATION_LAST_SCALE,
  DURATION_S,
  FULL_PLAY,
  HIT_MIN_R,
  HIT_SCALE,
  HITS_3_FROM,
  HITS_4_FROM,
  KIND_FROM_PLACE,
  LAST_PLACE_INDEX,
  MAX_PLAY,
  MOTIONS,
  SECOND_CHANCE,
  SECOND_FROM_PLACE,
  PLAY_DECAY_PER_S,
  SWOOP_GAP_MS,
  SWOOP_ID_BASE,
  SWOOP_ID_SPAN,
  SWOOP_R_MAX,
  SWOOP_R_MIN,
  SWOOP_R_SHARE,
  WIN_PAY,
  WIN_PAY_PER_PLACE,
} from './swoop.data';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const between = (rng: Rng, lo: number, hi: number): number => lo + (hi - lo) * rng();
const along = (idx: number): number => clamp01(idx / LAST_PLACE_INDEX);

/** The hit radius for a playfield `width` by `height` px: a share of the smaller side, capped. */
export function swoopRadius(width: number, height: number): number {
  return Math.max(SWOOP_R_MIN, Math.min(SWOOP_R_MAX, Math.min(width, height) * SWOOP_R_SHARE));
}

/** The hit radius: the disc, never under the phone-friendly floor. */
export function swoopHitRadius(r: number): number {
  return Math.max(HIT_MIN_R, r * HIT_SCALE);
}

/** Hits it takes to reach full speed at place `idx` (2, then 3, then 4). */
export function hitsNeeded(idx: number): number {
  return idx >= HITS_4_FROM ? 4 : idx >= HITS_3_FROM ? 3 : 2;
}

/** Play one hit adds at place `idx`: so that `hitsNeeded` of them reach full with half a hit of slack for the fade (and one fewer does not). */
export function hitPlay(idx: number): number {
  return FULL_PLAY / (hitsNeeded(idx) - 0.5);
}

/** The play level after a hit and after `dtS` seconds with none. */
export const playUp = (play: number, idx: number): number =>
  Math.min(MAX_PLAY, play + hitPlay(idx));
export const playDown = (play: number, dtS: number): number =>
  Math.max(0, play - PLAY_DECAY_PER_S * dtS);
export const isFull = (play: number): boolean => play >= FULL_PLAY;

/** The gold for a full solo. */
export function winPay(idx: number): number {
  return Math.round(WIN_PAY * (1 + WIN_PAY_PER_PLACE * idx));
}

/** The shapes open at place `idx`. */
export function kindsFor(idx: number): SwoopKind[] {
  return (Object.keys(KIND_FROM_PLACE) as SwoopKind[]).filter((k) => idx >= KIND_FROM_PLACE[k]);
}

/** A shape that is never `prev` (the same one twice in a row) and is open at `idx`. */
export function pickKind(prev: SwoopKind | null, idx: number, rng: Rng): SwoopKind {
  const open = kindsFor(idx).filter((k) => k !== prev);
  return open[Math.min(open.length - 1, Math.floor(rng() * open.length))] ?? 'sine';
}

/** An index into `count` characters that is never `prev`. */
export function pickIcon(prev: number, count: number, rng: Rng): number {
  if (count <= 1) return 0;
  const i = Math.floor(rng() * (count - 1));
  return i >= prev ? i + 1 : i;
}

/** One of the characters' funny motions. */
export function pickMotion(rng: Rng): (typeof MOTIONS)[number] {
  return MOTIONS[Math.min(MOTIONS.length - 1, Math.floor(rng() * MOTIONS.length))] ?? 'wobble';
}

/** The crossing's time, seconds: random, and quicker toward the last place. */
export function durationFor(idx: number, rng: Rng): number {
  const scale = 1 - (1 - DURATION_LAST_SCALE) * along(idx);
  return between(rng, DURATION_S[0], DURATION_S[1]) * scale;
}

/** Ms of quiet before the next swoop's warning. */
export function nextGapMs(rng: Rng): number {
  return between(rng, SWOOP_GAP_MS[0], SWOOP_GAP_MS[1]);
}

/** Whether a second swooper follows this one (rarely, and only in later places). */
export function wantsSecond(idx: number, rng: Rng): boolean {
  return idx >= SECOND_FROM_PLACE && rng() < SECOND_CHANCE;
}

/** The id of the `n`th swooper's hittable, and whether an id is a swooper's. */
export const swooperId = (n: number): number => SWOOP_ID_BASE - (n % SWOOP_ID_SPAN);
export const isSwooperId = (id: number): boolean =>
  id <= SWOOP_ID_BASE && id > SWOOP_ID_BASE - SWOOP_ID_SPAN;

export * from './swoopPath';
export type { SwoopBox, SwoopKind, SwoopPlan } from './swoopTypes';
