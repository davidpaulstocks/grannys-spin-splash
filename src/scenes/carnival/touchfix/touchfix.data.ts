/**
 * Every number of the touch fix (docs/GARDEN_TOUCHFIX_2026-12-30.md). The owner, iPhone upright: "still awkward to play; especially hard to hit
 * targets at the bottom of the screen; it requires a really delicate press." Lengths in the first group are CSS px (what a finger measures),
 * the rest logical px. Touch only: a mouse is never changed.
 */

/** The kill switch: false (or `?touchfix=0` in a test build) and every touch rule is as before. */
export const TOUCHFIX_ON = true;
export const TOUCHFIX_PARAM = 'touchfix';

export const TOUCHFIX = {
  /** A finger-sized creature: its hit circle is never smaller than this radius in CSS px (a thumb pad is about 10 mm across). */
  minHitCssPx: 33,
  /** The pull's angle: a sideways drag of this many CSS px turns the shot to the cone's edge (it was about 245 CSS px on a phone, off the glass). */
  angleFullCssPx: 125,
  /** The share of a sideways drag that counts toward the power (a plain pull counts all of it: 1). */
  sideWeight: 0.3,
  /** A tap: lifted this far off the contact point (a thumb lands below where it was aimed), and drawn onto a creature this near (past its body). */
  tapLiftCssPx: 14,
  tapPadCssPx: 34,
  /** A tap deeper into the garden than this share (of the lawn's depth) keeps the old tap lob, which reaches the fence and the sky. */
  tapExactMaxDepth: 0.8,
  /** The landing's snap onto a creature, for a finger: the core and the release (logical px past the body) are never under these CSS px. */
  snapCoreCssPx: 16,
  snapReleaseCssPx: 52,
  /** A creature within this many CSS px (past its body) of the landing is the target for a finger. */
  padCssPx: 26,
  /** A pulled bomb follows the creature whose body is this near (CSS px past it) its landing. */
  pullPadCssPx: 40,
  /** A bomb that came down this near (CSS px past the body) a creature it missed catches it; twice as near for the one it chased. */
  catchCssPx: 22,
  catchChasedMul: 2,
  /** A finger's chasing bomb turns this many times as fast, and may stretch or cut its way this many times as far. */
  /** The lightest pull of a finger lands this far above the play line (negative: below it), px. */
  nearAbovePx: -100,
  homingTurnMul: 3,
  homingStretchMul: 2.4,
} as const;
