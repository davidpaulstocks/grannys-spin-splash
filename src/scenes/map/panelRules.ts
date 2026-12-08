/**
 * Which of the map's painted panels (slices) are wanted (pure, unit-tested). The map is a few
 * panels laid end to end; only those in view, and one window's worth of lookahead ahead of and
 * behind the view, are fetched, and a panel is fetched once. Walking far ahead therefore loads
 * the panels she is heading for a window before she can see them.
 */

import type { MapModel, MapSlice } from './mapModel';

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

/** The opening view's lookahead is shorter than the walking one: only the panels she can reach in the first moments. */
const OPENING_LOOKAHEAD = 0.4;
/** Where in the window the opening view puts Granny (the camera's own share). */
const OPENING_FRACTION = 0.45;

/**
 * The panels to load with the scene: those around Granny's start (`startAlong`, along the scroll axis).
 * The tall map also loads its first panel, whose top rows give the sky its colour.
 */
export function initialPanels(
  model: MapModel,
  startAlong: number,
  windowLength: number,
): readonly number[] {
  const scroll = startAlong - windowLength * OPENING_FRACTION;
  const wanted = panelsWanted(model.slices, scroll, windowLength, OPENING_LOOKAHEAD);
  return model.wide || wanted.includes(0) ? wanted : [0, ...wanted];
}
