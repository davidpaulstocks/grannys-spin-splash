/**
 * The visitors of the worlds after the Castle, built from the id list
 * (visitor.later.ids.ts): every blocker, thief and treat of those worlds has
 * the same size and behaviour as the Jungle's and the Castle's, so a new
 * world's cast is one line of ids, not six hand-written entries.
 */

import {
  LATER_CASTS,
  LATER_VISITOR_IDS,
  LATER_WORLD_IDS,
  laterVisitorKind,
  type LaterVisitorId,
} from './visitor.later.ids';
import type { VisitorDef, VisitorId, VisitorKind } from './visitor.types';

/**
 * Every later thief is painted holding a gold coin, like the Pirate Ship's crab: squirting one
 * off pays this share of the third-star target (the crab's share, David's rule of 2026-11-27).
 */
const COIN_CARRIER_FRACTION = 0.05;

/** What the three kinds share, apart from the id. */
const SHAPE_BY_KIND: Readonly<Record<VisitorKind, Omit<VisitorDef, 'id'>>> = {
  blocker: {
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 220,
    drawScale: 1,
    hitRx: 68,
    hitRy: 62,
    hitOffsetY: 2,
    exitRisePxPerS: 0,
  },
  sitter: {
    kind: 'sitter',
    word: 'Shoo!',
    shooFraction: COIN_CARRIER_FRACTION,
    artPx: 118,
    drawScale: 1,
    hitRx: 0,
    hitRy: 0,
    hitOffsetY: 0,
    exitRisePxPerS: 150,
  },
  treat: {
    kind: 'treat',
    word: 'Ooh!',
    artPx: 115,
    drawScale: 1,
    hitRx: 52,
    hitRy: 50,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
};

export const LATER_VISITOR_DEFS = Object.fromEntries(
  LATER_VISITOR_IDS.map((id) => [id, { id, ...SHAPE_BY_KIND[laterVisitorKind(id)] }]),
) as Readonly<Record<LaterVisitorId, VisitorDef>>;

/** The treat every venue shares, sent between a later world's thieves and its own treats. */
const SHARED_TREAT: VisitorId = 'rubber_duck';
const THIEVES_END = 4;

/** Who may visit each later world: its six, with the shared treat among them. */
export const LATER_VENUE_CASTS: Readonly<Record<string, readonly VisitorId[]>> = Object.fromEntries(
  LATER_WORLD_IDS.map((world) => {
    const six: readonly VisitorId[] = LATER_CASTS[world];
    return [world, [...six.slice(0, THIEVES_END), SHARED_TREAT, ...six.slice(THIEVES_END)]];
  }),
);
