/** Kept apart from config.ts (which loads Phaser) so pure modules and their unit tests can read it. */

/**
 * The Dry Spell (docs/DRY_SPELL_PLAN.md): when true the game is the new one, a first launch goes into
 * the Garden's show and every other launch to the map. False keeps the gig game exactly as it was;
 * `?dry=1` turns it on in a build with test links (`drySpellOn` in systems/testSave.ts).
 */
export const DRY_SPELL_ENABLED = false;
