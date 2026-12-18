/** Kept apart from config.ts (which loads Phaser) so pure modules and their unit tests can read it. */

/**
 * The Never-Ending Concert (reports/Breakthrough strategy.md, section 7.2): when true a launch goes
 * into the current place's Concert (a first launch into the Garden's) and never into a Show or onto
 * the map. In a build with test links `?concert=0` keeps the Show and Map flow and `?concert=1`
 * plays the Concert, whatever this says (`concertOn` in systems/testSave.ts).
 */
export const CONCERT_ENABLED = true;
