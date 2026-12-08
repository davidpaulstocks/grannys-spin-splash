/** Kept apart from config.ts (which loads Phaser) so pure modules and their unit tests can read it. */

/**
 * The Dry Spell (docs/DRY_SPELL_PLAN.md): when true the game is the new one, a first launch goes into
 * the Garden's show and every other launch to the map. False keeps the gig game exactly as it was.
 * Turned on 2026-12-08, once a first launch had been run end to end (the Garden's show, its chest,
 * the map's advance to the Kitchen). In a build with test links `?dry=0` plays the old gig game and
 * `?dry=1` the new one, whatever this says (`drySpellOn` in systems/testSave.ts).
 */
export const DRY_SPELL_ENABLED = true;
