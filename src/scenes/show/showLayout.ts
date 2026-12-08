/**
 * Where the Show's HUD stands, sideways and upright (pure: it reads only the view, so it is
 * unit-tested). The three act pips and the coin bank sit along the top, the pause button in the
 * top-right corner (the gig's own place for it), the wetness bar along the bottom. Upright, the
 * strip at the top of the screen and the one at the bottom are kept clear, as the menus do,
 * because a notch or the browser's bars can cover them. Nothing a finger must hit is under 96 px.
 */

import { BOTTOM_CLEAR_UPRIGHT, MIN_TAP, TOP_CLEAR_UPRIGHT } from '../../ui/menu/menuFrame';
import { fromBottom, view } from '../../utils/view';
import { pausePoint, type Point, type Rect } from '../game/gigLayout';

/** The coin bank's plate. */
export const COIN_PLATE = { width: 300, height: 64 } as const;
/** Where the coin picture sits inside the plate, from its left edge. */
export const COIN_ICON_INSET = 40;
/** One act pip's radius and the gap between pips. */
export const PIP_RADIUS = 28;
export const PIP_GAP = 16;
/** The wetness bar's height; Granny's feet end where it begins. */
export const WETNESS_BAR_HEIGHT = 36;
const EDGE = 24;
/** Sideways, the bar's margin from the design box's sides (the gig's water bar uses the same). */
const WATER_BAR_MARGIN_X = 96;
const TOP_MARGIN_SIDEWAYS = 16;
/** Sideways, the bar's top in the 720-high box (it ends 28 above the bottom edge). */
const BAR_TOP_SIDEWAYS = 656;
const UPRIGHT_SIDE_MARGIN = 24;

/** One act's pip: a centre and a radius. */
export interface PipSpot extends Point {
  readonly r: number;
}

/** Everything the HUD needs to know about where to stand. */
export interface ShowLayout {
  /** The coin bank's plate, by its top-left corner. */
  readonly coinPlate: Rect;
  /** Where the coin picture is, and where flying coins aim for. */
  readonly coinPoint: Point;
  readonly pips: readonly [PipSpot, PipSpot, PipSpot];
  readonly bar: Rect;
  readonly pause: Point;
  /** The pause button's side, for the box it fills. */
  readonly pauseSize: number;
}

/** The HUD's places for the view as it is now. */
export function showLayout(): ShowLayout {
  const portrait = view.portrait;
  const pause = pausePoint();
  const plateTop = portrait ? view.top + TOP_CLEAR_UPRIGHT : view.top + TOP_MARGIN_SIDEWAYS;
  const centreX = (view.left + view.right) / 2;
  const coinPlate: Rect = {
    x: centreX - COIN_PLATE.width / 2,
    y: plateTop,
    width: COIN_PLATE.width,
    height: COIN_PLATE.height,
  };
  // Sideways the pips share the plate's row; upright they take the pause button's row, on the left.
  const pipY = portrait ? pause.y : plateTop + COIN_PLATE.height / 2;
  const pipLeft = view.left + EDGE + PIP_RADIUS;
  const pip = (i: number): PipSpot => ({
    x: pipLeft + i * (PIP_RADIUS * 2 + PIP_GAP),
    y: pipY,
    r: PIP_RADIUS,
  });
  const bar: Rect = portrait
    ? {
        x: view.left + UPRIGHT_SIDE_MARGIN,
        y: view.bottom - BOTTOM_CLEAR_UPRIGHT - WETNESS_BAR_HEIGHT,
        width: view.width - UPRIGHT_SIDE_MARGIN * 2,
        height: WETNESS_BAR_HEIGHT,
      }
    : {
        x: WATER_BAR_MARGIN_X,
        y: fromBottom(BAR_TOP_SIDEWAYS),
        width: 1280 - WATER_BAR_MARGIN_X * 2,
        height: WETNESS_BAR_HEIGHT,
      };
  return {
    coinPlate,
    coinPoint: {
      x: coinPlate.x + COIN_ICON_INSET,
      y: coinPlate.y + coinPlate.height / 2,
    },
    pips: [pip(0), pip(1), pip(2)],
    bar,
    pause,
    pauseSize: MIN_TAP,
  };
}
