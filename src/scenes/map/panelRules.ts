/**
 * Which of the map's painted panels (slices) are wanted (pure, unit-tested). The map is a few
 * panels laid end to end; only those in view, and one window's worth of lookahead ahead of and
 * behind the view, are fetched, and a panel is fetched once. Walking far ahead therefore loads
 * the panels she is heading for a window before she can see them.
 */

import type { MapSlice } from './mapModel';

/** How many window-lengths of lookahead are kept loaded either side of the view. */
export const PANEL_LOOKAHEAD = 0.75;

/** The indexes of the panels that touch the stretch `scroll` to `scroll + windowLength`, grown by the lookahead on both sides. */
export function panelsWanted(
  slices: readonly MapSlice[],
  scroll: number,
  windowLength: number,
  lookahead = PANEL_LOOKAHEAD,
): readonly number[] {
  const reach = windowLength * lookahead;
  const from = scroll - reach;
  const to = scroll + windowLength + reach;
  return slices.filter((s) => s.offset + s.length >= from && s.offset <= to).map((s) => s.index);
}

/** The wanted panels that are not loaded and not already being fetched. */
export function panelsToFetch(
  wanted: readonly number[],
  loaded: ReadonlySet<number>,
  pending: ReadonlySet<number>,
): readonly number[] {
  return wanted.filter((i) => !loaded.has(i) && !pending.has(i));
}
