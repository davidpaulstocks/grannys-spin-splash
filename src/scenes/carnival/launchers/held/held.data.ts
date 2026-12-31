/** A world is as hard as it was with the launcher the player used to hold there (docs/WIN_AND_WHEEL_PLAN_2026-12-31.md P5): the numbers. */

/**
 * The ladder rung a middling player held at each world's villain before one blaster a world: none new
 * before the first three villains (their chests came after the fight), then what the shop's simulated casual
 * player had bought by then (`simulateJourney('casual')`; checked by `tests/unit/oneGoal.test.ts`).
 */
export const BEFORE_RUNG: readonly number[] = [
  0, 1, 2, 5, 6, 7, 9, 10, 11, 12, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 22, 23, 23, 24,
];

export const HELD = {
  /** How far a bomb may land from the aimed spot and still meet a villain's body, px. */
  bodyPx: 110,
  /** A throw at him travels about this far, px (a fan opens with it). */
  throwPx: 450,
  /** The pull a burst's count is read at. */
  pull: 0.85,
  /** Never less than this share of a hit, nor more. */
  min: 0.2,
  max: 5,
} as const;
