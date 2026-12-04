/**
 * The Castle's six visitors: two blockers, two thieves and two treats. All
 * six are painted (visitorArt.data.ts); the drawn stand-ins in
 * castleDrawings.ts are the fallback for a picture that has not arrived.
 * Sizes follow the Jungle's.
 */

import type { VisitorDef } from './visitor.types';

export type CastleVisitorId =
  | 'royal_banner'
  | 'knight_shield'
  | 'baby_dragon'
  | 'raven'
  | 'crown'
  | 'golden_key';

/**
 * The baby dragon and the raven are both painted holding a gold coin, like the Pirate Ship's crab:
 * squirting one off pays this share of the third-star target (the crab's share, David's rule of 2026-11-27).
 */
const COIN_CARRIER_FRACTION = 0.05;

export const CASTLE_VISITOR_DEFS: Readonly<Record<CastleVisitorId, VisitorDef>> = {
  royal_banner: {
    id: 'royal_banner',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 220,
    drawScale: 1,
    hitRx: 62,
    hitRy: 70,
    hitOffsetY: 4,
    exitRisePxPerS: 0,
  },
  knight_shield: {
    id: 'knight_shield',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 220,
    drawScale: 1,
    hitRx: 68,
    hitRy: 68,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  baby_dragon: {
    id: 'baby_dragon',
    kind: 'sitter',
    word: 'Shoo!',
    shooFraction: COIN_CARRIER_FRACTION,
    artPx: 120,
    drawScale: 1.1,
    hitRx: 0,
    hitRy: 0,
    hitOffsetY: 0,
    exitRisePxPerS: 150,
  },
  raven: {
    id: 'raven',
    kind: 'sitter',
    word: 'Shoo!',
    shooFraction: COIN_CARRIER_FRACTION,
    artPx: 115,
    drawScale: 1,
    hitRx: 0,
    hitRy: 0,
    hitOffsetY: 0,
    exitRisePxPerS: 150,
  },
  crown: {
    id: 'crown',
    kind: 'treat',
    word: 'Ooh!',
    artPx: 115,
    drawScale: 1,
    hitRx: 56,
    hitRy: 44,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  golden_key: {
    id: 'golden_key',
    kind: 'treat',
    word: 'Ooh!',
    artPx: 115,
    drawScale: 1,
    hitRx: 48,
    hitRy: 52,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
};
