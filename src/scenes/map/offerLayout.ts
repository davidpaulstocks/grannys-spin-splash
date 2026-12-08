/**
 * Where the map's BUY offer stands (pure, unit-tested): a panel that rises from the BLASTER card
 * with the blaster's picture, a NEW flag and a big gold BUY button. It sits above the two cards,
 * its right edge a hair past the BLASTER card's right edge, so it never covers the play button, the place's
 * plate (upright, it stands above the plate and the power row) or, sideways, the next place (which
 * the map keeps clear of the cards). Upright it also reports where the next place should open so
 * the offer does not hide it.
 */

import { CARD_HEIGHT, CARD_WIDTH } from '../home/homeLayout';
import { MENU_EDGE } from '../../ui/menu/menuFrame';
import { PILL_BOTTOM } from './mapMarks';
import { PLATE_HEIGHT_PAD, type MapLayout, type MapView, type Spot } from './mapLayout';
import { POWER_ROW_HEIGHT } from './powerRowSize';

/** The panel's size. */
export const OFFER_WIDTH = 304;
export const OFFER_HEIGHT = 300;
/** The blaster's picture is drawn up to this size (px), over the 150 the owner asked for. */
export const OFFER_PICTURE_SIZE = 150;
/** The BUY button is scaled so it is drawn this tall (over `MIN_TAP`, 96 px). */
export const OFFER_BUY_HEIGHT = 97;
/** The panel reaches this far past the BLASTER card's right edge (the map keeps its places 14 px or more beyond it). */
const OFFER_OVERHANG = 8;
/** The gap between the offer and what is under it, and the little pointer toward the BLASTER card. */
const OFFER_GAP = 12;
/** Inside the panel, from its top: the picture's middle, and from its bottom the button's middle. */
const PICTURE_FROM_TOP = 98;
const BUY_FROM_BOTTOM = 66;
/** The close cross's middle, from the panel's top-right corner. */
const CLOSE_INSET = 8;
/** The close cross's tap zone (the menus' minimum for a finger). */
export const OFFER_CLOSE_ZONE = 96;
/** The least share of the screen the map's focus may take when an offer stands above the plate. */
const MIN_FOCUS = 0.2;

export interface OfferLayout {
  /** The panel's middle, and its size. */
  readonly panel: Spot & { readonly width: number; readonly height: number };
  readonly picture: Spot;
  readonly buy: Spot;
  /** The close cross's middle (its tap zone is `OFFER_CLOSE_ZONE` square around it). */
  readonly close: Spot;
  /** The tip of the pointer under the panel, over the BLASTER card. */
  readonly pointer: Spot;
  /** Where the next place should open on an upright map (share of the view's height) so the offer leaves it clear; null sideways. */
  readonly focus: number | null;
}

/** The offer's layout over `layout`'s cards. */
export function offerLayout(v: MapView, layout: MapLayout): OfferLayout {
  const blaster = layout.cards[1];
  const cardW = CARD_WIDTH * layout.cardScale;
  const cardH = CARD_HEIGHT * layout.cardScale;
  const cardTop = blaster.y - cardH / 2;
  const right = Math.min(blaster.x + cardW / 2 + OFFER_OVERHANG, v.right - MENU_EDGE);
  const x = right - OFFER_WIDTH / 2;
  // Upright, the plate and its power row stand above the cards; the offer stands above those.
  const plateTop = layout.name.y - PLATE_HEIGHT_PAD / 2 - POWER_ROW_HEIGHT;
  const bottom = (v.portrait ? Math.min(plateTop, cardTop) : cardTop) - OFFER_GAP;
  const top = bottom - OFFER_HEIGHT;
  const y = top + OFFER_HEIGHT / 2;
  const focus = v.portrait
    ? Math.max(MIN_FOCUS, (top - PILL_BOTTOM - OFFER_GAP - v.top) / (v.bottom - v.top))
    : null;
  return {
    panel: { x, y, width: OFFER_WIDTH, height: OFFER_HEIGHT },
    picture: { x, y: top + PICTURE_FROM_TOP },
    buy: { x, y: bottom - BUY_FROM_BOTTOM },
    close: {
      x: right - CLOSE_INSET - OFFER_CLOSE_ZONE / 4,
      y: top + CLOSE_INSET + OFFER_CLOSE_ZONE / 4,
    },
    pointer: {
      x: Math.min(Math.max(blaster.x, x - OFFER_WIDTH / 2 + 40), right - 40),
      y: bottom + OFFER_GAP,
    },
    focus,
  };
}
