/**
 * How full the stage may be (docs/GARDEN_QA_2026-12-29.md, round 2: "later waves are busy, and some cross
 * the HUD"). Numbers only; the rules are in `crowdRules.ts`. `CROWD_ON = false` puts the old stage back.
 */

export const CROWD_ON = true;

export const STAGE_ROOM = {
  /** The creatures out may cover at most this share of the stage (each counted as a square of its size). */
  share: { portrait: 0.3, landscape: 0.42 },
  /** What one more creature is counted as before it is thrown, px (before the upright scale). */
  nextPx: 130,
  /** Friendly singers out at once: big, tough and wearing a row of drops each. */
  singers: { portrait: 2, landscape: 3 },
  /** Rows of drops shown at once (the oldest gives way). */
  dropRows: { portrait: 3, landscape: 5 },
} as const;

/** Creatures keep this far under the stage's top, px: the HUD's two rows (upright) or its corners (sideways) stay clear. */
export const HUD_CLEAR_PX = { portrait: 112, landscape: 40 } as const;
