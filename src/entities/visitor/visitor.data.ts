/**
 * The visitors: who they are, who comes to which venue and when. How a
 * visit moves and pays is in visitorTuning.data.ts.
 */

import type { VisitorDef, VisitorId } from './visitor.types';
import { CASTLE_VISITOR_DEFS } from './visitor.castle.data';
import { JUNGLE_VISITOR_DEFS } from './visitor.jungle.data';
import { LATER_VENUE_CASTS, LATER_VISITOR_DEFS } from './visitor.later.data';
import { SHIP_VISITOR_DEFS } from './visitor.ship.data';

export const VISITOR_DEFS: Readonly<Record<VisitorId, VisitorDef>> = {
  bloomers: {
    id: 'bloomers',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 230,
    drawScale: 1,
    hitRx: 62,
    hitRy: 52,
    hitOffsetY: 4,
    exitRisePxPerS: 0,
  },
  umbrella: {
    id: 'umbrella',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 170,
    drawScale: 1.7,
    hitRx: 70,
    hitRy: 42,
    hitOffsetY: -40,
    exitRisePxPerS: 0,
  },
  balloons: {
    id: 'balloons',
    kind: 'blocker',
    word: 'Pop!',
    artPx: 190,
    drawScale: 1,
    hitRx: 0,
    hitRy: 0,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  flamingo: {
    id: 'flamingo',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 190,
    drawScale: 1,
    hitRx: 80,
    hitRy: 54,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  dust_sheet: {
    id: 'dust_sheet',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 230,
    drawScale: 1,
    hitRx: 66,
    hitRy: 56,
    hitOffsetY: 4,
    exitRisePxPerS: 0,
  },
  tea_towel: {
    id: 'tea_towel',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 210,
    drawScale: 1,
    hitRx: 54,
    hitRy: 58,
    hitOffsetY: 4,
    exitRisePxPerS: 0,
  },
  gnome: {
    id: 'gnome',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 190,
    drawScale: 1,
    hitRx: 50,
    hitRy: 66,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  dodgem: {
    id: 'dodgem',
    kind: 'blocker',
    word: 'Shoo!',
    artPx: 210,
    drawScale: 1,
    hitRx: 78,
    hitRy: 52,
    hitOffsetY: 6,
    exitRisePxPerS: 0,
  },
  squirrel: {
    id: 'squirrel',
    kind: 'sitter',
    word: 'Shoo!',
    artPx: 110,
    drawScale: 1.5,
    hitRx: 0,
    hitRy: 0,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  pigeon: {
    id: 'pigeon',
    kind: 'sitter',
    word: 'Shoo!',
    artPx: 110,
    drawScale: 1,
    hitRx: 0,
    hitRy: 0,
    hitOffsetY: 0,
    exitRisePxPerS: 150,
  },
  cat: {
    id: 'cat',
    kind: 'sitter',
    word: 'Shoo!',
    artPx: 110,
    drawScale: 1.5,
    hitRx: 0,
    hitRy: 0,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  seagull: {
    id: 'seagull',
    kind: 'sitter',
    word: 'Shoo!',
    artPx: 110,
    drawScale: 1,
    hitRx: 0,
    hitRy: 0,
    hitOffsetY: 0,
    exitRisePxPerS: 150,
  },
  rubber_duck: {
    id: 'rubber_duck',
    kind: 'treat',
    word: 'Quack!',
    artPx: 110,
    drawScale: 2,
    hitRx: 54,
    hitRy: 46,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  watering_can: {
    id: 'watering_can',
    kind: 'treat',
    word: 'Golden!',
    artPx: 110,
    drawScale: 1,
    hitRx: 54,
    hitRy: 46,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  cupcake: {
    id: 'cupcake',
    kind: 'treat',
    word: 'Yum!',
    artPx: 100,
    drawScale: 1,
    hitRx: 50,
    hitRy: 50,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  piggy_bank: {
    id: 'piggy_bank',
    kind: 'treat',
    word: 'Ka-ching!',
    artPx: 110,
    drawScale: 1,
    hitRx: 56,
    hitRy: 46,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
  candyfloss: {
    id: 'candyfloss',
    kind: 'treat',
    word: 'Yum!',
    artPx: 110,
    drawScale: 1,
    hitRx: 50,
    hitRy: 56,
    hitOffsetY: -6,
    exitRisePxPerS: 0,
  },
  ...SHIP_VISITOR_DEFS,
  ...JUNGLE_VISITOR_DEFS,
  ...CASTLE_VISITOR_DEFS,
  ...LATER_VISITOR_DEFS,
  trophy: {
    id: 'trophy',
    kind: 'treat',
    word: 'Winner!',
    artPx: 110,
    drawScale: 1,
    hitRx: 50,
    hitRy: 54,
    hitOffsetY: 0,
    exitRisePxPerS: 0,
  },
};

/** Who may visit each venue: a blocker or two, a sitter, the duck and the venue's own treat. */
export const VENUE_CAST: Readonly<Record<string, readonly VisitorId[]>> = {
  garden: ['bloomers', 'gnome', 'cat', 'rubber_duck', 'watering_can'],
  workshop: ['dust_sheet', 'umbrella', 'squirrel', 'rubber_duck', 'piggy_bank'],
  kitchen: ['tea_towel', 'cat', 'rubber_duck', 'cupcake'],
  funfair: ['balloons', 'dodgem', 'seagull', 'rubber_duck', 'candyfloss'],
  disco: ['flamingo', 'pigeon', 'rubber_duck', 'trophy'],
  ship: [
    'ship_sail',
    'fishing_net',
    'parrot',
    'crab',
    'rubber_duck',
    'treasure_chest',
    'golden_compass',
  ],
  jungle: [
    'jungle_leaf',
    'vine_curtain',
    'monkey',
    'toucan',
    'rubber_duck',
    'bananas',
    'golden_idol',
  ],
  castle: [
    'royal_banner',
    'knight_shield',
    'baby_dragon',
    'raven',
    'rubber_duck',
    'crown',
    'golden_key',
  ],
  ...LATER_VENUE_CASTS,
};

/** Venue used when an id has no cast of its own. */
export const DEFAULT_CAST_VENUE = 'garden';

/** When visitors come, in ms since the first squirt unless stated. */
export const VISIT_SCHEDULE = {
  /** Visitors come from this gig index: the very first gig. */
  firstGigIndex: 0,
  /** In a venue's gigs up to this index the first visitor is always a treat: a nice surprise before a nuisance. */
  treatFirstUntilGigIndex: 0,
  /**
   * In these worlds ONLY treats come (2026-12-07, Poki's playtests: a blocker over the instruments
   * with the coins stalled is where struggling players left, in the second batch and again in the
   * fifth). Thieves and blockers begin in the third world.
   */
  treatsOnlyVenues: ['garden', 'workshop'] as readonly string[],
  /** From this gig index two visitors may be on screen at once. */
  twoLiveFromGigIndex: 5,
  firstDelayMs: { min: 5000, max: 8000 },
  gapMs: { min: 7000, max: 11000 },
  /** Nothing starts this close to the final whistle. */
  noStartLastMs: 3000,
  /** A sitter that found no instrument to land on tries again after this. */
  retryMs: 1500,
} as const;
