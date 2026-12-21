/** Kept apart from config.ts (which loads Phaser) so pure modules and their unit tests can read it. */

/**
 * The Colour-In Tour (docs/FINAL_STRATEGY.md): when true a launch goes into `RestoreScene` at the
 * player's current place (a first-ever launch into the Garden's) and never into the Concert, a
 * Show or the map. In a build with test links `?restore=0` plays the Concert exactly as before and
 * `?restore=1` plays the Colour-In Tour, whatever this says (`restoreOn` in systems/testSave.ts).
 */
export const RESTORE_ENABLED = true;

/** The test link that turns the Colour-In Tour on (`=1`) or off (`=0`), where test links work. */
export const RESTORE_PARAM = 'restore';

/** The test link that opens the Colour-In Tour at a named place (`?restoreplace=kitchen`), where test links work. */
export const RESTORE_PLACE_PARAM = 'restoreplace';
