/**
 * Where a gig's pieces stand when the phone is held upright (pure: it reads only the view, so it
 * is unit-tested). Sideways, every piece keeps the place it has always had and these functions
 * hand back the landscape value they are given. Upright, from the top: the score plate, then a
 * row with the timer on the left and the pause button on the right, then the wall (a narrow, tall
 * grid), then Granny, then the water bar.
 */

import { DESIGN_WIDTH, fromBottom, fromTop, view } from '../../utils/view';

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** The score plate ends this far down (ScoreBar.ts); the timer and pause row sits under it. */
const PLATE_BOTTOM = 116;
const HUD_ROW_GAP = 16;
/** The pause button is 96 square with a 16 margin (PauseButton.ts); the timer pill is 96 by 56. */
const PAUSE_SIZE = 96;
const EDGE_MARGIN = 16;
/** The gap between the two goal plates. */
const GOAL_PLATE_GAP = 8;
const HUD_ROW_CENTRE_Y = PLATE_BOTTOM + HUD_ROW_GAP + PAUSE_SIZE / 2;
const TIMER_HALF_WIDTH = 48;
/** The wall starts under that row and stops this far above the bottom, clear of Granny's head. */
const WALL_TOP = PLATE_BOTTOM + HUD_ROW_GAP + PAUSE_SIZE + HUD_ROW_GAP;
const WALL_ABOVE_BOTTOM = 304;
const WALL_SIDE_MARGIN = 24;
/** The goal plate sits this far above the wall's bottom edge, over Granny's head. */
const GOAL_ABOVE_WALL_BOTTOM = 44;
/** An upright band is at most this many across: three while it is small, four once it is not. */
const SMALL_BAND = 9;
const SMALL_BAND_PER_ROW = 3;
const BIG_BAND_PER_ROW = 4;
/** No world's band is bigger than this (the Disco's 21); only the Grand Finale's 25 is, and it is laid out in wider rows. */
const BIGGEST_WORLD_BAND = 21;
const FINALE_PER_ROW = 7;
const FINALE_PORTRAIT_PER_ROW = 5;

/** The upright wall: nearly the screen's width, from under the HUD to above Granny. */
export function portraitWallArea(): Rect {
  const top = fromTop(WALL_TOP);
  return {
    x: view.left + WALL_SIDE_MARGIN,
    y: top,
    width: view.width - WALL_SIDE_MARGIN * 2,
    height: view.bottom - WALL_ABOVE_BOTTOM - top,
  };
}

/** The wall for this screen: the world's own (art-matched) one sideways, the upright one upright. */
export function gigWallArea(landscape: Rect): Rect {
  return view.portrait ? portraitWallArea() : landscape;
}

/** How many instruments stand in a row, at most: the usual number sideways (undefined), three or four upright, more for the Grand Finale. */
export function bandMaxPerRow(count: number): number | undefined {
  // The Grand Finale's twenty-five: wider rows sideways (four of them), five across upright.
  if (count > BIGGEST_WORLD_BAND) return view.portrait ? FINALE_PORTRAIT_PER_ROW : FINALE_PER_ROW;
  if (!view.portrait) return undefined;
  return count <= SMALL_BAND ? SMALL_BAND_PER_ROW : BIG_BAND_PER_ROW;
}

/** The middle of the wall, where the big messages and the count-in stand. */
export function stageCentreY(landscapeY: number): number {
  if (!view.portrait) return landscapeY;
  const wall = portraitWallArea();
  return wall.y + wall.height / 2;
}

/** The point the mouse's reach boost pushes away from: the wall's bottom centre. */
export function aimPivot(landscape: Point): Point {
  if (!view.portrait) return landscape;
  const wall = portraitWallArea();
  return { x: DESIGN_WIDTH / 2, y: wall.y + wall.height };
}

/** The timer pill's centre: top right sideways (`fromRight` in from the edge), under the plate on the left upright. */
export function timerPoint(fromRight: number, landscapeY: number): Point {
  if (!view.portrait) return { x: view.right - fromRight, y: landscapeY };
  return { x: view.left + EDGE_MARGIN + TIMER_HALF_WIDTH, y: fromTop(HUD_ROW_CENTRE_Y) };
}

/**
 * A goal plate's centre (`slot` 0 is the next blaster, 1 the next world): stacked in the top-left
 * corner sideways (left of the score plate); side by side in the row under the plate upright
 * (between the timer and the pause button).
 */
export function goalBadgePoint(width: number, height: number, slot = 0): Point {
  if (view.portrait) {
    const centre = (view.left + view.right) / 2;
    const side = slot === 0 ? -1 : 1;
    return { x: centre + side * (width / 2 + GOAL_PLATE_GAP / 2), y: fromTop(HUD_ROW_CENTRE_Y) };
  }
  return {
    x: view.left + EDGE_MARGIN + width / 2,
    y: fromTop(EDGE_MARGIN + height / 2 + slot * (height + GOAL_PLATE_GAP)),
  };
}

/** The pause button's tap zone: 144 logical px, about 2 cm on a phone held upright (F2); the drawn button stays 96. */
export const PAUSE_HIT_SIZE = 144;

/** The pause button's centre: the top-right corner sideways, under the plate on the right upright. */
export function pausePoint(): Point {
  const x = view.right - EDGE_MARGIN - PAUSE_SIZE / 2;
  return { x, y: fromTop(view.portrait ? HUD_ROW_CENTRE_Y : EDGE_MARGIN + PAUSE_SIZE / 2) };
}

/** The water bar: `margin` in from each screen edge, pinned to the bottom. `landscapeY` is its top in the 720 box. */
export function waterBarRect(margin: number, landscapeY: number, height: number): Rect {
  const left = view.portrait ? view.left : 0;
  const width = view.portrait ? view.width : DESIGN_WIDTH;
  return { x: left + margin, y: fromBottom(landscapeY), width: width - margin * 2, height };
}

/** The goal plate's centre: beside Granny sideways, above her head upright. */
export function goalCardPoint(landscape: Point): Point {
  if (!view.portrait) return landscape;
  const wall = portraitWallArea();
  return { x: DESIGN_WIDTH / 2, y: wall.y + wall.height - GOAL_ABOVE_WALL_BOTTOM };
}
