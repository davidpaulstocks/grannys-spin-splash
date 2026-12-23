/** Kept apart from config.ts (which loads Phaser) so pure modules and their unit tests can read it. */

/**
 * The Carnival is the game (docs/PLAIN_BUILD_CARNIVAL.md): when true every launch plays it, a first
 * launch in the first world's cold open with the teaching hand and a returning player at the next
 * world not yet freed. The older flows (the Concert, the Colour-In Tour, the Show and map, the gig
 * game) are reachable only in a build with test links, by naming them: `?verb=concert`,
 * `?verb=restore`, `?verb=show`, `?dry=0`, or the older `?concert=` / `?restore=` / `?show=` /
 * `?venue=` / `?map=1` / `?listen` links (`carnivalOn` in systems/testSave.ts).
 */
export const CARNIVAL_ENABLED = true;
