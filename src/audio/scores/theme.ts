/**
 * Granny's theme: the one tune every place plays in its own style
 * (docs/DRY_SPELL_PLAN.md, section 3). It is the Garden's flute tune, the first
 * music the owner heard and liked, written in scale degrees so it takes on the
 * key and mode of whichever band plays it: bright in the Garden's G major,
 * wistful in A minor on the Space Station, salty in D dorian on the Pirate Ship.
 *
 * The Garden keeps its own copy in `garden.ts` and is not changed by this file;
 * `tests/unit/theme.test.ts` keeps the two in step.
 */

import type { Bars } from '../orchestra/score.types';

/** The theme in four beats to a bar, eight eighth-notes each. */
export const GRANNY_THEME: Bars = [
  "5 - 3 5 1' - 5 -",
  "7 - 6 5 2' - 5 -",
  "3' - 2' 1' 7 - 6 -",
  "6 - 1' 6 5 - - -",
  "5 - 3 5 1' - 3' -",
  "3' - 1' 7 6 - 5 -",
  "6 - 5 6 1' - 3' -",
  "2' - - 1' 7 - 2' -",
];

/** What a barely-spinning musician plays of it: two notes a bar. */
export const GRANNY_THEME_LIGHT: Bars = [
  "5 1'",
  "7 2'",
  "3' 7",
  '6 5',
  "5 1'",
  "3' 6",
  "6 1'",
  "2' 7",
];

/**
 * The theme in compound time (6/8, a twelve-step bar): six eighth-notes to a
 * bar, the long-short lilt of a jig. Same notes in the same order, re-barred.
 */
export const GRANNY_THEME_COMPOUND: Bars = [
  "5 - 3 5 - 1'",
  "7 - 6 5 - 2'",
  "3' - 2' 1' 7 6",
  "6 1' 6 5 - -",
  "5 - 3 5 1' 3'",
  "3' - 1' 7 6 5",
  "6 - 5 6 1' 3'",
  "2' - - 1' 7 2'",
];

/** The compound theme's two-notes-a-bar outline. */
export const GRANNY_THEME_COMPOUND_LIGHT: Bars = [
  '5 5',
  '7 5',
  "3' 1'",
  '6 5',
  '5 5',
  "3' 7",
  '6 6',
  "2' 1'",
];

/** The theme a third higher, for a second voice to sing above it (4/4). */
export const GRANNY_THEME_THIRD_ABOVE: Bars = [
  "7 - 5 7 3' - 7 -",
  "2' - 1' 7 4' - 7 -",
  "5' - 4' 3' 2' - 1' -",
  "1' - 3' 1' 7 - - -",
  "7 - 5 7 3' - 5' -",
  "5' - 3' 2' 1' - 7 -",
  "1' - 7 1' 3' - 5' -",
  "4' - - 3' 2' - 4' -",
];
