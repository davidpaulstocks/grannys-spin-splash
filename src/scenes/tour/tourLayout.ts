/**
 * Where the Tour map's pieces stand (pure: it is given the view, so it is unit-tested). Sideways,
 * one wide card: the venue's picture and star count on the left, its eight gigs (4 x 2) on the
 * right, a page arrow either side of the card and the page dots along the bottom. Upright, one tall
 * card: the picture, the star count, the eight gigs and the Jam tile stacked, with the arrows and
 * the dots under the card.
 */

export interface TourView {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly height: number;
  readonly portrait: boolean;
}

export interface Spot {
  readonly x: number;
  readonly y: number;
}

export interface TourLayout {
  readonly headerY: number;
  readonly back: Spot;
  readonly starsPill: Spot;
  readonly card: Spot & { readonly width: number; readonly height: number };
  readonly art: Spot & { readonly width: number; readonly height: number };
  /** The venue's own "19 / 24" pill. */
  readonly venueStars: Spot;
  /** The middle of the 4 x 2 grid of gigs; its rows stand `nodeRowOffset` above and below. */
  readonly nodes: Spot;
  readonly lockedLine: Spot;
  readonly jam: Spot;
  /** The page arrows: this far either side of the screen's middle, at this height. */
  readonly arrows: { readonly offsetX: number; readonly y: number };
  readonly dotsY: number;
}

const CENTRE_X = 640;
const ART = { width: 400, height: 225 };
const PORTRAIT_BASE_HEIGHT = 1280;

function landscape(v: TourView): TourLayout {
  const card = { x: CENTRE_X, y: 392, width: 980, height: 470 };
  const artX = CENTRE_X - card.width / 2 + 40 + ART.width / 2;
  return {
    headerY: 60,
    back: { x: v.left + 72, y: 60 },
    starsPill: { x: v.right - 104, y: 60 },
    card,
    art: { x: artX, y: card.y - 44, ...ART },
    venueStars: { x: artX, y: card.y + 132 },
    nodes: { x: CENTRE_X + 222, y: card.y },
    lockedLine: { x: CENTRE_X + 222, y: card.y + 188 },
    jam: { x: artX, y: card.y + 200 },
    arrows: { offsetX: card.width / 2 + 54, y: card.y },
    dotsY: 676,
  };
}

function portrait(v: TourView): TourLayout {
  const t = v.top;
  const mid = t + Math.max(0, v.height - PORTRAIT_BASE_HEIGHT) / 2;
  const card = { x: CENTRE_X, y: mid + 580, width: 660, height: 840 };
  const top = card.y - card.height / 2;
  return {
    headerY: t + 60,
    back: { x: v.left + 72, y: t + 60 },
    starsPill: { x: v.right - 104, y: t + 60 },
    card,
    art: { x: CENTRE_X, y: top + 44 + ART.height / 2, ...ART },
    venueStars: { x: CENTRE_X, y: top + 316 },
    nodes: { x: CENTRE_X, y: top + 492 },
    lockedLine: { x: CENTRE_X, y: top + 690 },
    jam: { x: CENTRE_X, y: top + 752 },
    arrows: { offsetX: 270, y: card.y + card.height / 2 + 64 },
    dotsY: card.y + card.height / 2 + 64,
  };
}

/** The widest the row of page dots may be: most of the screen sideways, the gap between the two page arrows upright. */
const DOTS_ROOM = { landscape: 1100, portrait: 440 } as const;
const DOT_SPACING_MAX = 30;
const DOT_RADIUS_MAX = 8;
/** A dot's radius as a share of the spacing, once the dots have to squeeze up. */
const DOT_RADIUS_SHARE = 0.27;

/**
 * How far apart the page dots stand and how big they are, for `count` worlds: as they always were
 * while they fit, closer and smaller once there are too many (twenty-five worlds upright).
 */
export function dotStrip(count: number, portrait: boolean): { spacing: number; radius: number } {
  const room = portrait ? DOTS_ROOM.portrait : DOTS_ROOM.landscape;
  const spacing = Math.min(DOT_SPACING_MAX, room / Math.max(1, count));
  return { spacing, radius: Math.min(DOT_RADIUS_MAX, spacing * DOT_RADIUS_SHARE) };
}

/** The Tour map's layout for this view. */
export function tourLayout(v: TourView): TourLayout {
  return v.portrait ? portrait(v) : landscape(v);
}
