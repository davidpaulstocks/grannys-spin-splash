/** The calm-stage rules (pure, unit-tested): numbers in calm.data.ts. */

import { CALM_FROM_PLACE, CALM_HELPER_CAP, CALM_STREAK_SHARE, CALM_UNTIL_PLACE } from './calm.data';

/** True for the places whose cosmetic extras are thinned. */
export function isCalmPlace(placeIndex: number): boolean {
  return placeIndex >= CALM_FROM_PLACE && placeIndex < CALM_UNTIL_PLACE;
}

/** How many rain streaks to draw when `count` would be drawn elsewhere (at least 1). */
export function calmStreaks(count: number, placeIndex: number): number {
  return isCalmPlace(placeIndex) ? Math.max(1, Math.round(count * CALM_STREAK_SHARE)) : count;
}

/** How many helpers throw at once when `count` would elsewhere. */
export function calmHelpers(count: number, placeIndex: number): number {
  return isCalmPlace(placeIndex) ? Math.min(count, CALM_HELPER_CAP) : count;
}
