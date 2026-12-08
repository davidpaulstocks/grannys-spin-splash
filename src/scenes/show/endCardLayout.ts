/**
 * Where the rows of the end card stand (pure, so it is unit-tested): the "Almost!" line with the
 * padlocked cage, the stars, the coin line (the show's haul and the bank it is added to), the
 * offer (the next blaster's picture and its BUY button, or its bar of coins) and the buttons, each
 * with a room of its own. Rows are stacked from the card's top edge and the card is as tall as
 * they need, so nothing can overlap.
 */

/** Padding at the card's top and bottom, and the space between rows, px. */
const PAD = 24;
const GAP = 12;
/** The coin line's height, and the buttons' (the giant PLAY with its lip). */
const COIN_ROW_HEIGHT = 64;
const BUTTON_ROW_HEIGHT = 156;
/** The offer row: the blaster's picture beside its BUY button (or bar). */
export const OFFER_ROW_HEIGHT = 112;
/** The blaster block the gig's celebration stands on the wall (`game/BlasterPrize`): the NEW flag, a gap, the picture, a gap and the name's row. */
export const BLASTER_FLAG_HEIGHT = 50;
export const BLASTER_NAME_ROW = 44;
export const BLASTER_PART_GAP = 10;

/** The height of the blaster block for a picture this high. */
export function blasterBlockHeight(pictureHeight: number): number {
  return BLASTER_FLAG_HEIGHT + BLASTER_PART_GAP * 2 + pictureHeight + BLASTER_NAME_ROW;
}

/** The "Almost!" line and the cage with the stars beside it. */
const ALMOST_ROW_HEIGHT = 66;
export const CAGE_HEIGHT_WIDE = 150;
const CAGE_HEIGHT_TALL = 210;
/** The stars: their radius (and outline), smaller on a short card so it fits. */
const STAR_RADIUS_FULL = 56;
const STAR_RADIUS_COMPACT = 34;
export const STAR_OUTLINE = 6;
/** A view taller than this is an upright one, with room for bigger things. */
const TALL_VIEW_PX = 900;
/** The card's width, without and with an Encore button. */
const WIDTH = 620;
const WIDTH_ENCORE = 820;
/** The card with no offer and no "Almost!": its fixed size and where its rows stand from its middle. */
const PLAIN = { height: 500, starY: -150, coinsY: 14, buttonY: 150 } as const;

/** What the card holds. */
export interface EndCardParts {
  /** An Encore button sits beside the others (a wider card). */
  readonly encore: boolean;
  /** The show was not passed: "Almost!" and the cage with its padlocks. */
  readonly almost: boolean;
  /** The next blaster is offered (a BUY button or its bar of coins). */
  readonly offer: boolean;
}

export interface EndCardLayout {
  readonly width: number;
  readonly height: number;
  /** Row centres, px from the card's middle. */
  readonly starY: number;
  readonly starRadius: number;
  readonly almostY: number;
  /** The cage's middle row (it stands beside the stars) and its height. */
  readonly cageY: number;
  readonly cageHeight: number;
  readonly offerY: number;
  readonly coinsY: number;
  readonly buttonY: number;
}

/** The card for these parts, on a view `viewHeight` px tall. */
export function endCardLayout(parts: EndCardParts, viewHeight: number): EndCardLayout {
  const width = parts.encore ? WIDTH_ENCORE : WIDTH;
  if (!parts.almost && !parts.offer) {
    return {
      width,
      ...PLAIN,
      starRadius: STAR_RADIUS_FULL,
      almostY: 0,
      cageY: 0,
      cageHeight: 0,
      offerY: 0,
    };
  }
  const tall = viewHeight > TALL_VIEW_PX;
  // The stars sit beside the cage on an "Almost!" card, so they are small there; elsewhere small only beside an offer on a short screen.
  const starRadius =
    !parts.almost && (tall || !parts.offer) ? STAR_RADIUS_FULL : STAR_RADIUS_COMPACT;
  const cageHeight = parts.almost ? (tall ? CAGE_HEIGHT_TALL : CAGE_HEIGHT_WIDE) : 0;
  const starsHeight = Math.max((starRadius + STAR_OUTLINE) * 2, cageHeight);
  const rows: number[] = [];
  if (parts.almost) rows.push(ALMOST_ROW_HEIGHT);
  rows.push(starsHeight, COIN_ROW_HEIGHT);
  if (parts.offer) rows.push(OFFER_ROW_HEIGHT);
  rows.push(BUTTON_ROW_HEIGHT);
  const height = PAD * 2 + GAP * (rows.length - 1) + rows.reduce((a, b) => a + b, 0);
  let y = -height / 2 + PAD;
  const centre = (h: number): number => {
    const mid = y + h / 2;
    y += h + GAP;
    return mid;
  };
  const almostY = parts.almost ? centre(ALMOST_ROW_HEIGHT) : 0;
  const starY = centre(starsHeight);
  const coinsY = centre(COIN_ROW_HEIGHT);
  const offerY = parts.offer ? centre(OFFER_ROW_HEIGHT) : 0;
  const buttonY = centre(BUTTON_ROW_HEIGHT);
  return {
    width,
    height,
    almostY,
    starY,
    starRadius,
    cageY: starY,
    cageHeight,
    offerY,
    coinsY,
    buttonY,
  };
}
