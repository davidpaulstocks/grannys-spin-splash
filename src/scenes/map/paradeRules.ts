/**
 * Who is in Granny's parade on the map (pure, unit-tested): the bandleaders of the places restored,
 * most recently rescued last, at most `PARADE_MAX` drawn (the rest are counted, not drawn), and
 * where each stands behind her.
 */

import { MAP_PLACES } from '../../entities/world/mapPlaces.data';
import { MAX_SHOW_STARS } from '../../systems/Journey';

/** The most bandleaders drawn behind Granny. */
export const PARADE_MAX = 6;
/** A follower is this share of Granny's height. */
export const PARADE_SCALE = 0.45;
/** How far behind the one in front each follower stands, px. */
export const PARADE_GAP = 50;
/** The bob while walking: how high, and how fast per second (radians), with each follower a little behind the last. */
export const PARADE_BOB_PX = 5;
export const PARADE_BOB_RATE = 14;
export const PARADE_BOB_LAG = 0.8;
/** A follower closes on its spot with this time constant, ms. */
export const PARADE_FOLLOW_MS = 90;
/** The hop out of a freshly restored place: how long, and how high. */
export const PARADE_HOP_MS = 650;
export const PARADE_HOP_PX = 70;

/** The ids of the places whose bandleaders are freed (all three stars; a passed place with fewer is still caged), in journey order. */
export function rescuedIds(starsOf: (id: string) => number): string[] {
  return MAP_PLACES.filter((p) => starsOf(p.id) >= MAX_SHOW_STARS).map((p) => p.id);
}

/**
 * The bandleaders drawn behind Granny, newest first (index 0 stands directly behind her): the
 * `PARADE_MAX` most recently rescued, where recent means later on the journey.
 */
export function paradeOrder(rescued: readonly string[], max = PARADE_MAX): string[] {
  return [...rescued].reverse().slice(0, max);
}

/** How many rescued leaders are counted but not drawn. */
export function hiddenCount(rescued: readonly string[], max = PARADE_MAX): number {
  return Math.max(0, rescued.length - max);
}

/** The distance behind Granny of the follower at `index` (0 is directly behind). */
export function followDistance(index: number, gap = PARADE_GAP): number {
  return gap * (index + 1);
}

/** The height of a bandleader in the parade for a Granny `grannyHeight` tall. */
export function followerHeight(grannyHeight: number): number {
  return grannyHeight * PARADE_SCALE;
}

/** How high the follower at `index` is lifted by its bob at `timeMs`, while walking. */
export function paradeBob(timeMs: number, index: number): number {
  const phase = (timeMs / 1000) * PARADE_BOB_RATE - index * PARADE_BOB_LAG;
  return Math.abs(Math.sin(phase)) * PARADE_BOB_PX;
}
