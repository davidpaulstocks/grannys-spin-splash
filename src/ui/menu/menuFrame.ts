/**
 * The frame every menu screen shares (pure: it is given the view, so it is
 * unit-tested). Home and the three pickers (Guns, Worlds, Grannies) all read
 * their places from here, so they keep the same margins, the same top bar and
 * the same shape: a big panel for the thing being looked at (the "hero") and a
 * grid of big tiles to swipe through. Upright the hero is on top and the grid
 * under it; sideways (a phone on its side, a tablet, a desktop) the hero is a
 * column on the left and the grid fills the rest.
 *
 * The menus are for four to eight year olds on a phone: nothing a finger
 * must hit is smaller than `MIN_TAP`, and nothing that matters sits in the
 * top strip of an upright phone, where a notch, the browser's bar or the
 * portal's own button can cover it.
 */

export interface MenuView {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly portrait: boolean;
}

export interface Spot {
  readonly x: number;
  readonly y: number;
}

/** A box by its top-left corner and size. */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** The smallest thing a finger is asked to hit, logical px (about 52 points on a phone). */
export const MIN_TAP = 96;
/** The margin every menu keeps from the screen's edges. */
export const MENU_EDGE = 24;
/** Kept empty at the top of an upright phone (a notch or a browser bar can cover it), and at the bottom. */
export const TOP_CLEAR_UPRIGHT = 56;
export const BOTTOM_CLEAR_UPRIGHT = 40;
/** Sideways the top needs only a small margin. */
export const TOP_CLEAR_SIDEWAYS = 8;
/** The round back button every picker has, top-left. */
export const BACK_DIAMETER = 112;
/** The gap between a tile and the next, and between the hero and the grid. */
export const TILE_GAP = 12;
const BLOCK_GAP = 20;
/** The top bar's height: the back button and the room under it for its lip and shadow. */
const BAR_HEIGHT = BACK_DIAMETER + 28;
/** Half the width a coin or star readout takes, so it is pinned by its centre. */
const PILL_HALF_WIDTH = 80;
/** Sideways, the hero is a column this wide on the left. */
export const HERO_SIDE_WIDTH = 500;
const CENTRE_X = 640;

/** The first y a menu may use: under the strip kept clear at the top. */
export function menuTop(v: MenuView): number {
  return v.top + (v.portrait ? TOP_CLEAR_UPRIGHT : TOP_CLEAR_SIDEWAYS);
}

/** The last y a menu may use. */
export function menuBottom(v: MenuView): number {
  return v.bottom - (v.portrait ? BOTTOM_CLEAR_UPRIGHT : MENU_EDGE / 2);
}

/** What a picker asks of the frame. */
export interface PickerSpec {
  /** The hero's height when it sits on top (upright); sideways it takes the whole column. */
  readonly heroUprightHeight: number;
  /** Tiles are never narrower than this; the columns are as many as fit. */
  readonly minTile: number;
  readonly tileHeightUpright: number;
  readonly tileHeightSideways: number;
}

export interface PickerFrame {
  /** Centres of the back button, the screen's title and the coin or star readout. */
  readonly back: Spot;
  readonly title: Spot;
  readonly pill: Spot;
  readonly hero: Rect;
  /** The window the tile grid scrolls in. */
  readonly grid: Rect;
  readonly columns: number;
  readonly tileWidth: number;
  readonly tileHeight: number;
  readonly gap: number;
  /** Where a toast about a choice appears: over the hero. */
  readonly toast: Spot;
}

/** Where a picker's pieces stand on this screen. */
export function pickerFrame(v: MenuView, spec: PickerSpec): PickerFrame {
  const top = menuTop(v);
  const barY = top + BACK_DIAMETER / 2 + 8;
  const contentTop = top + BAR_HEIGHT;
  const bottom = menuBottom(v);
  const left = v.left + MENU_EDGE;
  const right = v.right - MENU_EDGE;
  const hero: Rect = v.portrait
    ? { x: left, y: contentTop, width: right - left, height: spec.heroUprightHeight }
    : { x: left, y: contentTop, width: HERO_SIDE_WIDTH, height: bottom - contentTop };
  const grid: Rect = v.portrait
    ? {
        x: left,
        y: hero.y + hero.height + BLOCK_GAP,
        width: right - left,
        height: bottom - (hero.y + hero.height + BLOCK_GAP),
      }
    : {
        x: hero.x + hero.width + BLOCK_GAP,
        y: contentTop,
        width: right - (hero.x + hero.width + BLOCK_GAP),
        height: bottom - contentTop,
      };
  const columns = Math.max(1, Math.floor((grid.width + TILE_GAP) / (spec.minTile + TILE_GAP)));
  return {
    back: { x: left + BACK_DIAMETER / 2, y: barY },
    title: { x: CENTRE_X, y: barY },
    pill: { x: right - PILL_HALF_WIDTH, y: barY },
    hero,
    grid,
    columns,
    tileWidth: (grid.width - TILE_GAP * (columns - 1)) / columns,
    tileHeight: v.portrait ? spec.tileHeightUpright : spec.tileHeightSideways,
    gap: TILE_GAP,
    toast: { x: hero.x + hero.width / 2, y: hero.y + hero.height / 2 },
  };
}
