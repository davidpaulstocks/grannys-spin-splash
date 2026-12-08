/**
 * Where the map screen's pieces stand (pure: it is given the view, so it is unit-tested). The map
 * fills the screen and scrolls under a few things laid over it: a coin pill and a restored-count
 * pill at the top, GRANNY and BLASTER cards, the selected place's name with its stars, and the
 * giant play button. Upright (the tall map) they run along the bottom; sideways (the wide map) the
 * cards are bottom-left and the name, stars and play button bottom-right, with a soft fade under
 * them so they read against the painting.
 */

import { CARD_HEIGHT, CARD_WIDTH } from '../home/homeLayout';
import { PILL_BOTTOM, PLACE_SIZE } from './mapMarks';
import { MENU_EDGE, menuBottom, menuTop, type MenuView } from '../../ui/menu/menuFrame';

export type MapView = MenuView;

export interface Spot {
  readonly x: number;
  readonly y: number;
}

/** A box by its top-left corner and size. */
export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface MapLayout {
  /** The coin pill and the restored-count pill. */
  readonly coins: Spot;
  readonly restored: Spot;
  /** The Grand Finale's button: its middle (it is `FINALE_BUTTON_SIZE` square), under the coin pill. */
  readonly finale: Spot;
  /** The band counter's pill (a bandleader's face and "N / 25"), just left of the restored pill. */
  readonly band: Spot;
  /** Centres of the GRANNY and BLASTER cards, and the scale they are drawn at. */
  readonly cards: readonly [Spot, Spot];
  readonly cardScale: number;
  /** The selected place's name (centred, no wider than `maxWidth`) and its three stars. */
  readonly name: Spot & { readonly maxWidth: number };
  readonly stars: Spot;
  readonly play: Spot & { readonly minWidth: number };
  /** The "take me back" button's middle, at the right edge just above the controls. */
  readonly back: Spot;
  /** The soft fade under the controls. */
  readonly fade: Box;
  /** Where on the screen, as a share of the view along the scroll axis, the next place sits when the map opens. */
  readonly focus: number;
  /** Room the map may be scrolled past its start and its end, so a place at an edge can clear the controls. */
  readonly pad: { readonly start: number; readonly end: number };
}

const CENTRE_X = 640;
const PILL_HALF_WIDTH = 75;
/** The restored pill is wider than the coin pill, for "17 / 25"; the band counter a little wider for its face. */
export const RESTORED_PILL_WIDTH = 170;
export const BAND_PILL_WIDTH = 176;
/** The Grand Finale's button is this many px square: over the 96 a finger needs. */
export const FINALE_BUTTON_SIZE = 112;
/** The coin pill is this high; the finale button hangs this far under it. */
const COIN_PILL_HEIGHT = 52;
const FINALE_GAP = 16;
const PILL_GAP = 12;
const PLAY_MIN_WIDTH_UPRIGHT = 224;
const PLAY_MIN_WIDTH_SIDEWAYS = 240;
/** The giant play button's drawn height (face and lip). */
const PLAY_HEIGHT = 152;
const NAME_RISE = 70;
const STARS_RISE = 28;
const FADE_RISE = 70;
const UP_PILL_Y = 44;
const UP_FOCUS = 0.56;
/** A place and its pill are kept this far clear of the controls when the map opens. */
const PILL_MARGIN = 14;
/** The plate under the name and stars is this much taller than the two rows it holds. */
export const PLATE_HEIGHT_PAD = 56;
/** Past the top of the tall map (under the pills), and past its bottom (under the cards, less a margin). */
const UP_PAD_START = 120;
const UP_PAD_END_TRIM = 40;

/** The back button's middle sits this far above the fade's top edge. */
const BACK_RISE = 40;

const SIDE_PILL_Y = 40;
/** Compact, so the band along the bottom starts low (the wide map's lower row of places reaches y 563). */
const SIDE_CARD_SCALE = 0.62;
/** The name and its stars stand on a plate to the left of the play button, on the same row. */
const SIDE_NAME_WIDTH = 280;
const SIDE_PLATE_GAP = 12;
const SIDE_NAME_LIFT = 24;
const SIDE_STARS_DROP = 26;
const SIDE_FADE_RISE = 52;
const SIDE_FOCUS = 0.42;
const SIDE_PAD_START_TRIM = 60;
const SIDE_PAD_END = 400;

function pills(v: MapView, y: number): Pick<MapLayout, 'coins' | 'restored' | 'band' | 'finale'> {
  const restoredX = v.right - MENU_EDGE - RESTORED_PILL_WIDTH / 2;
  return {
    coins: { x: v.left + MENU_EDGE + PILL_HALF_WIDTH, y },
    restored: { x: restoredX, y },
    band: { x: restoredX - RESTORED_PILL_WIDTH / 2 - PILL_GAP - BAND_PILL_WIDTH / 2, y },
    finale: {
      x: v.left + MENU_EDGE + FINALE_BUTTON_SIZE / 2,
      y: y + COIN_PILL_HEIGHT / 2 + FINALE_GAP + FINALE_BUTTON_SIZE / 2,
    },
  };
}

function upright(v: MapView): MapLayout {
  const bottom = menuBottom(v);
  const rowY = bottom - CARD_HEIGHT / 2;
  const cardTop = rowY - CARD_HEIGHT / 2;
  const reach = PLAY_MIN_WIDTH_UPRIGHT / 2 + PILL_GAP / 2 + CARD_WIDTH / 2;
  const nameY = cardTop - NAME_RISE;
  const fadeTop = nameY - FADE_RISE;
  const plateTop = nameY - PLATE_HEIGHT_PAD / 2;
  return {
    ...pills(v, menuTop(v) + UP_PILL_Y),
    cards: [
      { x: CENTRE_X - reach, y: rowY },
      { x: CENTRE_X + reach, y: rowY },
    ],
    cardScale: 1,
    name: { x: CENTRE_X, y: nameY, maxWidth: v.right - v.left - MENU_EDGE * 2 },
    stars: { x: CENTRE_X, y: cardTop - STARS_RISE },
    play: { x: CENTRE_X, y: rowY, minWidth: PLAY_MIN_WIDTH_UPRIGHT },
    back: { x: v.right - MENU_EDGE - FINALE_BUTTON_SIZE / 2, y: fadeTop - BACK_RISE },
    fade: { x: v.left, y: fadeTop, width: v.right - v.left, height: v.bottom - fadeTop },
    focus: Math.min(UP_FOCUS, (plateTop - PILL_BOTTOM - PILL_MARGIN - v.top) / (v.bottom - v.top)),
    pad: { start: UP_PAD_START, end: v.bottom - fadeTop - UP_PAD_END_TRIM },
  };
}

function sideways(v: MapView): MapLayout {
  const bottom = menuBottom(v);
  const cardW = CARD_WIDTH * SIDE_CARD_SCALE;
  const cardH = CARD_HEIGHT * SIDE_CARD_SCALE;
  const rowY = bottom - cardH / 2;
  const firstX = v.left + MENU_EDGE + cardW / 2;
  const playX = v.right - MENU_EDGE - PLAY_MIN_WIDTH_SIDEWAYS / 2;
  const playY = bottom - PLAY_HEIGHT / 2;
  const plateX = playX - PLAY_MIN_WIDTH_SIDEWAYS / 2 - SIDE_PLATE_GAP - SIDE_NAME_WIDTH / 2;
  const fadeTop = Math.min(rowY - cardH / 2, playY - PLAY_HEIGHT / 2) - SIDE_FADE_RISE;
  // The next place sits where the cards and the plate leave room for its tap area and ring.
  const clearReach = PLACE_SIZE / 2 + PILL_MARGIN;
  const minX = firstX + cardW + PILL_GAP + cardW / 2 + clearReach;
  const maxX = plateX - SIDE_NAME_WIDTH / 2 - clearReach;
  return {
    ...pills(v, menuTop(v) + SIDE_PILL_Y),
    cards: [
      { x: firstX, y: rowY },
      { x: firstX + cardW + PILL_GAP, y: rowY },
    ],
    cardScale: SIDE_CARD_SCALE,
    name: { x: plateX, y: playY - SIDE_NAME_LIFT, maxWidth: SIDE_NAME_WIDTH },
    stars: { x: plateX, y: playY + SIDE_STARS_DROP },
    play: { x: playX, y: playY, minWidth: PLAY_MIN_WIDTH_SIDEWAYS },
    back: { x: v.right - MENU_EDGE - FINALE_BUTTON_SIZE / 2, y: fadeTop - BACK_RISE },
    fade: { x: v.left, y: fadeTop, width: v.right - v.left, height: v.bottom - fadeTop },
    focus: Math.min(
      Math.max(SIDE_FOCUS, (minX - v.left) / (v.right - v.left)),
      (maxX - v.left) / (v.right - v.left),
    ),
    pad: { start: cardW * 2 + MENU_EDGE + PILL_GAP - SIDE_PAD_START_TRIM, end: SIDE_PAD_END },
  };
}

/** The map screen's layout for this view. */
export function mapLayout(v: MapView): MapLayout {
  return v.portrait ? upright(v) : sideways(v);
}
