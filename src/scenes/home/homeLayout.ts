/**
 * Where Home's pieces stand (pure: it is given the view, so it is unit-tested). Sideways, each
 * piece is where it has always been, with the edge-pinned ones following the screen's edges.
 * Upright, the same pieces are stacked: the pills and the daily gift, then ALL GIGS, the title
 * and SHOP, then Granny with the "saving for" strip beside her, her talent tag, the gig card,
 * PLAY (with JAM beside it), and three world tiles along the bottom.
 */

export interface HomeView {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly height: number;
  readonly portrait: boolean;
}

export interface Spot {
  readonly x: number;
  readonly y: number;
}

export interface HomeLayout {
  readonly coins: Spot;
  readonly stars: Spot;
  readonly title: Spot;
  readonly shop: Spot;
  readonly gift: Spot;
  readonly allGigs: Spot;
  readonly saving: Spot;
  readonly granny: Spot & { readonly height: number };
  /** The NEW badge's height on the screen; it sits by her shoulder. */
  readonly badgeY: number;
  readonly tag: Spot;
  readonly card: Spot;
  readonly play: Spot & { readonly minWidth: number };
  readonly jam: Spot;
  /** The strip of world tiles: its centre line, how many show at once, and where its arrows sit (null = at the tiles' own height). */
  readonly stripY: number;
  readonly stripPageSize: number;
  readonly stripArrowsY: number | null;
}

const CENTRE_X = 640;
/** The design box upright is 1280 tall; a taller screen's extra room is shared above and below the middle block. */
const PORTRAIT_BASE_HEIGHT = 1280;

/** Sideways: the places Home has always used (the 1280x720 design), edge-pinned pieces following the edges. */
function landscape(v: HomeView): HomeLayout {
  return {
    coins: { x: v.left + 104, y: 50 },
    stars: { x: v.left + 264, y: 50 },
    title: { x: CENTRE_X, y: 50 },
    shop: { x: 440, y: 52 },
    gift: { x: v.right - 176, y: 54 },
    allGigs: { x: v.left + 104, y: 480 },
    saving: { x: v.left + 136, y: 194 },
    granny: { x: 380, y: 350, height: 400 },
    badgeY: 196,
    tag: { x: 380, y: 556 },
    card: { x: 890, y: 302 },
    play: { x: 890, y: 524, minWidth: 420 },
    jam: { x: 1190, y: 524 },
    stripY: 652,
    stripPageSize: 5,
    stripArrowsY: null,
  };
}

/** Upright: one column, measured down from the top of the screen, the strip pinned to the bottom. */
function portrait(v: HomeView): HomeLayout {
  const t = v.top;
  // The block from Granny to PLAY moves down by half of whatever a taller screen adds.
  const slack = Math.max(0, v.height - PORTRAIT_BASE_HEIGHT) / 2;
  const mid = t + slack;
  const stripY = v.bottom - 68;
  return {
    coins: { x: v.left + 104, y: t + 50 },
    stars: { x: v.left + 264, y: t + 50 },
    gift: { x: v.right - 126, y: t + 54 },
    allGigs: { x: v.left + 64, y: t + 132 },
    title: { x: CENTRE_X, y: t + 136 },
    shop: { x: v.right - 80, y: t + 136 },
    granny: { x: v.left + 200, y: mid + 372, height: 330 },
    badgeY: mid + 250,
    saving: { x: v.right - 136, y: mid + 320 },
    tag: { x: CENTRE_X, y: mid + 566 },
    card: { x: CENTRE_X, y: mid + 797 },
    play: { x: CENTRE_X, y: mid + 1021, minWidth: 400 },
    jam: { x: v.right - 80, y: mid + 1021 },
    stripY,
    stripPageSize: 3,
    stripArrowsY: stripY - 104,
  };
}

/** Home's layout for this view. */
export function homeLayout(v: HomeView): HomeLayout {
  return v.portrait ? portrait(v) : landscape(v);
}
