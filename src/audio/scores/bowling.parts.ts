/**
 * The written bars of the Bowling Alley band, kept out of `bowling.ts` so the
 * score reads as an arrangement. Everything here is in 12/8: twelve steps to
 * the bar, three to a beat, so a beat is a triplet and the shuffle is the
 * first and third step of each beat (`X . X`). Bass lines are in scale degrees
 * of E mixolydian (the 7th is the flattened one, D natural, the blues note).
 */

import type { Bars } from '../orchestra/score.types';

/** The boogie-woogie bass: root, third, fifth, sixth, flat seventh, and back (E7, A and B shapes). */
const BOOGIE_E = '1 . 3 5 . 6 7 . 6 5 . 3';
const BOOGIE_A = "4 . 6 1' . 2' 1' . 2' 1' . 6";
const BOOGIE_B = "5 . 2' 3' . 2' 5 . 2' 3' . 2'";

/** The slap bass, through the eight-bar blues: E, E (up to the octave), A, E, B, A, E, then E into B. */
export const BOOGIE: Bars = [
  BOOGIE_E,
  "1 . 3 5 . 6 1' . 7 6 . 5",
  BOOGIE_A,
  BOOGIE_E,
  BOOGIE_B,
  "4 . 6 1' . 2' 1' . 6 4 . 6",
  BOOGIE_E,
  "1 . 3 5 . 6 5 . . 5 . 2'",
];

/** What the bass plays when barely spinning: root and fifth, a beat each. */
export const BOOGIE_LIGHT: Bars = [
  '1 . 5 .',
  '1 . 5 .',
  "4 . 1' .",
  '1 . 5 .',
  "5 . 2' .",
  "4 . 1' .",
  '1 . 5 .',
  '1 . 5 5',
];

/** Granny's theme honked by the sax: each long note chopped into the repeated notes of a rock and roll tenor. */
export const HONK: Bars = [
  "5 . 5 3 . 5 1' . 1' 5 . 5",
  "7 . 7 6 . 5 2' . 2' 5 . 5",
  "3' . 3' 2' . 1' 7 . 7 6 . 6",
  "6 . 6 1' . 6 5 . 5 5 . 5",
  "5 . 5 3 . 5 1' . 1' 3' . 3'",
  "3' . 3' 1' . 7 6 . 6 5 . 5",
  "6 . 6 5 . 6 1' . 1' 3' . 3'",
  "2' . 2' 1' . 7 1' . 1' 1' . 1'",
];

/** The honk, two notes a bar. */
export const HONK_LIGHT: Bars = [
  "5 . 1' .",
  "7 . 2' .",
  "3' . 7 .",
  '6 . 5 .',
  "5 . 1' .",
  "3' . 6 .",
  "6 . 1' .",
  "2' . 1' .",
];

/** The guitar chops the backbeat, two and four, and nothing else: it keeps out of the tune's way. */
export const GUITAR_CHOP: Bars = ['. . . a+b+c . . . . . a+b+c . .'];

/** At full speed the guitar rides along a third above the theme in the second half: the twin voice. */
export const GUITAR_THIRD: Bars = [
  '.',
  '.',
  '.',
  '.',
  "7 . . 5 . 7 3' . . 5' . .",
  "5' . . 3' . 2' 1' . . 7 . .",
  "1' . . 7 . 1' 3' . . 5' . .",
  "4' . . 3' . 2' 3' . . . . .",
];

/** The piano hammers a high third on every triplet, an accent on each beat. */
export const PIANO_TRIPLETS: Bars = ['b!+c! b+c b+c b!+c! b+c b+c b!+c! b+c b+c b!+c! b+c b+c'];

/** The snare on two and four with ghost notes just before, and a fill every four bars. */
const BACKBEAT = '. . x? x! . . . . x? x! . .';
export const SNARE: Bars = [
  BACKBEAT,
  BACKBEAT,
  BACKBEAT,
  '. . x? x! . . . . x? x! x x!',
  BACKBEAT,
  BACKBEAT,
  BACKBEAT,
  '. . x? x! . . x? x? x x x! x!',
];

/** The rolling ball: nothing until the last bar, then a roll down the toms that ends on the pins. */
export const BALL: Bars = ['.', '.', '.', '.', '.', '.', '.', 'x? x? x? x? x x x x x x! x! x!'];

/** Trumpet stabs: a beat or two a bar, more as the form goes on. */
export const TRUMPET: Bars = [
  '.',
  '. . . a+c',
  '. a+c . a+c',
  '. . . a+c',
  '. a+c . a+c',
  'a+c . a+c .',
  '. . . a+c',
  'a+c a+c a+c a+c',
];

/** The piano glissando at the very end of the form: the whole keyboard, falling. */
export const SLIDE: Bars = ['.', '.', '.', '.', '.', '.', '.', "1' 7 6 5 4 3 2 1 . . . ."];
