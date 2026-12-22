/** The play area's one line (owner, 2026-12-22): nothing aimed at lives in the blaster's band at the bottom of the screen. */

import { view } from '../../utils/view';

/** Share of the view's height, from its top, that may hold things to shoot: the rest is the blaster, its flash and the arc's launch. */
export const PLAY_LINE_SHARE = { portrait: 0.6, landscape: 0.68 } as const;

/** Where the line is (y px) for a view of `height` starting at `top`. */
export function playLineFor(top: number, height: number, portrait: boolean): number {
  return top + height * (portrait ? PLAY_LINE_SHARE.portrait : PLAY_LINE_SHARE.landscape);
}

/** The line for the current view; the field's `bounds.bottom` is this, so every spawn, lane, floor and landing spot reads it. */
export function playBottom(): number {
  return playLineFor(view.top, view.height, view.portrait);
}
