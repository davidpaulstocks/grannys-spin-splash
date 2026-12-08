/**
 * Where the rows of the end card stand (pure, so it is unit-tested): the stars, the chest's blaster
 * with its flag and name, the coin line and the buttons, each with a room of its own. Rows are
 * stacked from the card's top edge and the card is as tall as they need, so nothing can overlap.
 */

/** Padding at the card's top and bottom, and the space between rows, px. */
const PAD = 28;
const GAP = 14;
/** The coin line's height, and the buttons' (the giant PLAY with its lip). */
const COIN_ROW_HEIGHT = 72;
const BUTTON_ROW_HEIGHT = 156;
/** The blaster block: the NEW flag, a gap, the picture, a gap and the name's row. */
export const BLASTER_FLAG_HEIGHT = 50;
export const BLASTER_NAME_ROW = 44;
export const BLASTER_PART_GAP = 10;
/** The picture's height in the blaster block: small on a wide screen's short card, big on an upright one. */
const PICTURE_HEIGHT_WIDE = 130;
const PICTURE_HEIGHT_TALL = 300;
/** The stars: their radius (and outline), smaller beside a chest on a short screen so the card fits. */
const STAR_RADIUS_FULL = 56;
const STAR_RADIUS_COMPACT = 40;
export const STAR_OUTLINE = 6;
/** A view taller than this is an upright one, with room for a bigger blaster. */
const TALL_VIEW_PX = 900;
/** The card's width, without and with an Encore button. */
const WIDTH = 620;
const WIDTH_ENCORE = 820;
/** The card with no chest: its fixed size and where its rows stand from its middle. */
const PLAIN = { height: 500, starY: -150, coinsY: 14, buttonY: 150 } as const;

export interface EndCardLayout {
  readonly width: number;
  readonly height: number;
  /** Row centres, px from the card's middle. */
  readonly starY: number;
  readonly starRadius: number;
  readonly blasterY: number;
  readonly coinsY: number;
  readonly buttonY: number;
  /** The blaster block's picture height, and the block's whole height (0 with no chest). */
  readonly pictureHeight: number;
  readonly blockHeight: number;
}

/** The height of the blaster block for a picture this high. */
export function blasterBlockHeight(pictureHeight: number): number {
  return BLASTER_FLAG_HEIGHT + BLASTER_PART_GAP * 2 + pictureHeight + BLASTER_NAME_ROW;
}

/** The card for a show with or without a chest and an Encore button, on a view `viewHeight` px tall. */
export function endCardLayout(chest: boolean, encore: boolean, viewHeight: number): EndCardLayout {
  const width = encore ? WIDTH_ENCORE : WIDTH;
  if (!chest) {
    return {
      width,
      ...PLAIN,
      starRadius: STAR_RADIUS_FULL,
      blasterY: 0,
      pictureHeight: 0,
      blockHeight: 0,
    };
  }
  const tall = viewHeight > TALL_VIEW_PX;
  const starRadius = tall ? STAR_RADIUS_FULL : STAR_RADIUS_COMPACT;
  const pictureHeight = tall ? PICTURE_HEIGHT_TALL : PICTURE_HEIGHT_WIDE;
  const starsHeight = (starRadius + STAR_OUTLINE) * 2;
  const blockHeight = blasterBlockHeight(pictureHeight);
  const height =
    PAD * 2 + GAP * 3 + starsHeight + blockHeight + COIN_ROW_HEIGHT + BUTTON_ROW_HEIGHT;
  let y = -height / 2 + PAD;
  const starY = y + starsHeight / 2;
  y += starsHeight + GAP;
  const blasterY = y + blockHeight / 2;
  y += blockHeight + GAP;
  const coinsY = y + COIN_ROW_HEIGHT / 2;
  y += COIN_ROW_HEIGHT + GAP;
  const buttonY = y + BUTTON_ROW_HEIGHT / 2;
  return {
    width,
    height,
    starY,
    starRadius,
    blasterY,
    coinsY,
    buttonY,
    pictureHeight,
    blockHeight,
  };
}
