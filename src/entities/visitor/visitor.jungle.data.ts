/**
 * The Jungle's six visitors: two blockers, two thieves and two treats. All
 * six are painted (visitorArt.data.ts); the drawn stand-ins in
 * jungleDrawings.ts are the fallback for a picture that has not arrived.
 * Sizes follow the Pirate Ship's.
 */

import type { VisitorDef } from './visitor.types';

export type JungleVisitorId =
  | 'jungle_leaf'
  | 'vine_curtain'
  | 'monkey'
  | 'toucan'
  | 'bananas'
  | 'golden_idol';

/**
 * The monkey and the toucan are both painted holding a gold coin, like the Pirate Ship's crab:
 * squirting one off pays this share of the third-star target (the crab's share, David's rule of 2026-11-27).
 */
const COIN_CARRIER_FRACTION = 0.05;

export const JUNGLE_VISITOR_DEFS: Readonly<Record<JungleVisitorId, VisitorDef>> = {
  jungle_leaf: {
    id: 'jungle_leaf',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 230,
    drawScale: 1,
    hitRx: 70,
    hitRy: 58,
    hitOffsetY: 4,
    exitRisePxPerS: 0,
  },
  vine_curtain: {
    id: 'vine_curtain',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 220,
    drawScale: 1,
    hitRx: 72,
    hitRy: 56,
    hitOffsetY: 4,
    exitRisePxPerS: 0,
  },
  monkey: {
    id: 'monkey',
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
  toucan: {
    id: 'toucan',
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
  bananas: {
    id: 'bananas',
    kind: 'treat',
    word: 'Yum!',
    artPx: 115,
    drawScale: 1,
    hitRx: 56,
    hitRy: 44,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  golden_idol: {
    id: 'golden_idol',
    kind: 'treat',
    word: 'Ooh!',
    artPx: 115,
    drawScale: 1,
    hitRx: 46,
    hitRy: 54,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
};
