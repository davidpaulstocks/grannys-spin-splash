/**
 * Where Home's pieces stand (pure: it is given the view, so it is unit-tested). Home asks only
 * "who, with what, where" and then PLAY: Granny with her gun, three choice cards (GRANNY, GUN,
 * WORLD) and one giant PLAY. Upright the screen is laid out from both ends (readouts and wordmark
 * from the top, PLAY and the cards from the bottom) and Granny fills what is left between;
 * sideways Granny is on the left and the cards and PLAY on the right.
 */

import { MENU_EDGE, menuBottom, menuTop, type MenuView } from '../../ui/menu/menuFrame';

export type HomeView = MenuView;

export interface Spot {
  readonly x: number;
  readonly y: number;
}

/** A choice card's size, logical px. */
export const CARD_WIDTH = 216;
export const CARD_HEIGHT = 270;
/** The ribbon on a card's top edge sticks out this far above it. */
export const CARD_RIBBON_RISE = 27;
/** The giant PLAY's drawn height (face and lip), for places that must keep clear of it. */
export const PLAY_HEIGHT = 152;
/** About how wide a granny's picture is, as a share of its height (for keeping clear of her). */
export const GRANNY_ASPECT = 0.6;

export interface HomeLayout {
  readonly coins: Spot;
  readonly stars: Spot;
  readonly gift: Spot;
  readonly title: Spot & { readonly height: number };
  readonly granny: Spot & { readonly height: number };
  /** Centres of the GRANNY, GUN and WORLD cards, left to right. */
  readonly cards: readonly [Spot, Spot, Spot];
  readonly play: Spot & { readonly minWidth: number };
}

const CENTRE_X = 640;
const PILL_WIDTH = 150;
const PILL_GAP = 16;
/** Half the width the daily gift's button takes, so it is pinned by its centre. */
const GIFT_HALF_WIDTH = 150;

const UP_PILL_Y = 44;
const UP_TITLE_Y = 170;
const UP_TITLE_HEIGHT = 110;
const UP_PLAY_RISE = 110;
const UP_CARDS_ABOVE_PLAY = 265;
const UP_CARD_GAP = 12;
const UP_PLAY_MIN_WIDTH = 560;
const UP_GRANNY_MARGIN = 30;
const UP_GRANNY_MIN = 360;
const UP_GRANNY_MAX = 560;
/** The gun stands to Granny's right, so she sits a little left of centre. */
const UP_GRANNY_SHIFT = 20;

const SIDE_PILL_Y = 56;
const SIDE_TITLE_Y = 62;
const SIDE_TITLE_HEIGHT = 90;
const SIDE_GRANNY_SHARE = 0.27;
const SIDE_GRANNY_HEIGHT = 470;
const SIDE_GRANNY_Y = 410;
const SIDE_RIGHT_SHARE = 0.69;
const SIDE_CARDS_Y = 300;
const SIDE_CARD_GAP = 16;
const SIDE_PLAY_Y = 566;
const SIDE_PLAY_MIN_WIDTH = 520;

function cardRow(cx: number, y: number, gap: number): readonly [Spot, Spot, Spot] {
  const step = CARD_WIDTH + gap;
  return [
    { x: cx - step, y },
    { x: cx, y },
    { x: cx + step, y },
  ];
}

function readouts(v: HomeView, y: number): Pick<HomeLayout, 'coins' | 'stars' | 'gift'> {
  const first = v.left + MENU_EDGE + PILL_WIDTH / 2;
  return {
    coins: { x: first, y },
    stars: { x: first + PILL_WIDTH + PILL_GAP, y },
    gift: { x: v.right - MENU_EDGE - GIFT_HALF_WIDTH, y },
  };
}

function upright(v: HomeView): HomeLayout {
  const top = menuTop(v);
  const playY = menuBottom(v) - UP_PLAY_RISE;
  const cardsY = playY - UP_CARDS_ABOVE_PLAY;
  const titleY = top + UP_TITLE_Y;
  const spaceTop = titleY + UP_TITLE_HEIGHT / 2;
  const spaceBottom = cardsY - CARD_HEIGHT / 2 - CARD_RIBBON_RISE;
  const space = spaceBottom - spaceTop;
  const height = Math.min(UP_GRANNY_MAX, Math.max(UP_GRANNY_MIN, space - UP_GRANNY_MARGIN));
  return {
    ...readouts(v, top + UP_PILL_Y),
    title: { x: CENTRE_X, y: titleY, height: UP_TITLE_HEIGHT },
    granny: { x: CENTRE_X - UP_GRANNY_SHIFT, y: (spaceTop + spaceBottom) / 2, height },
    cards: cardRow(CENTRE_X, cardsY, UP_CARD_GAP),
    play: { x: CENTRE_X, y: playY, minWidth: UP_PLAY_MIN_WIDTH },
  };
}

function sideways(v: HomeView): HomeLayout {
  const width = v.right - v.left;
  const rightX = v.left + SIDE_RIGHT_SHARE * width;
  return {
    ...readouts(v, SIDE_PILL_Y),
    title: { x: CENTRE_X, y: SIDE_TITLE_Y, height: SIDE_TITLE_HEIGHT },
    granny: {
      x: v.left + SIDE_GRANNY_SHARE * width,
      y: SIDE_GRANNY_Y,
      height: SIDE_GRANNY_HEIGHT,
    },
    cards: cardRow(rightX, SIDE_CARDS_Y, SIDE_CARD_GAP),
    play: { x: rightX, y: SIDE_PLAY_Y, minWidth: SIDE_PLAY_MIN_WIDTH },
  };
}

/** Home's layout for this view. */
export function homeLayout(v: HomeView): HomeLayout {
  return v.portrait ? upright(v) : sideways(v);
}
