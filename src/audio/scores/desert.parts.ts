/**
 * The written bars of the Desert caravan, kept out of `desert.ts` so the
 * score reads as an arrangement. Degrees are of D hijaz: 1 D, 2 E flat,
 * 3 F sharp, 4 G, 5 A, 6 B flat, 7 C. Most bars are sixteen tokens, a
 * sixteenth each, because the ornaments of Arabic melody (mordents, turns,
 * grace notes) live between the beats.
 */

import type { Bars } from '../orchestra/score.types';
import { GRANNY_THEME, GRANNY_THEME_THIRD_ABOVE } from './theme';

/**
 * Granny's theme as the ney plays it. The notes are the theme's, bar for bar
 * (A F# A D, C Bb A Eb, ...); what the ney adds is the ornament: a mordent on
 * the long notes (A Bb A, F# G F#, C D C) and a turn on the way down.
 */
export const NEY: Bars = [
  "5 6 5 - 3 - 5 - 1' - 2' 1' 5 - - -",
  "7 1' 7 - 6 - 5 - 2' 3' 2' - 5 - - -",
  "3' 4' 3' - 2' - 1' - 7 1' 7 - 6 - - -",
  "6 7 6 - 1' - 6 - 5 - - - - - 6 5",
  "5 6 5 - 3 - 5 - 1' 2' 1' - 3' - - -",
  "3' 4' 3' - 1' - 7 - 6 7 6 - 5 - - -",
  "6 7 6 - 5 - 6 - 1' 2' 1' - 3' - - -",
  "2' - - - - - 1' - 7 1' 7 - 1' - - -",
];

/** What a barely-spinning oud or ney plays of it: two notes a bar. */
export const NEY_LIGHT: Bars = ['5 5', '7 5', "3' 1'", '6 5', '5 5', "3' 7", '6 6', "2' 1'"];

/**
 * Turns a blown or bowed line into a plucked one: a held note is picked again
 * on every second sixteenth, the way an oud player's plectrum trembles on a
 * long note. The notes and ornaments are unchanged, so the oud and the ney are
 * in unison.
 */
export function pickedFrom(bars: Bars): Bars {
  return bars.map((bar) => {
    let last = '.';
    let holds = 0;
    return bar
      .split(' ')
      .map((token) => {
        if (token !== '-') {
          last = token === '.' ? '.' : token.replace(/[!?]$/, '');
          holds = 0;
          return token;
        }
        holds += 1;
        return last !== '.' && holds % 2 === 0 ? `${last}?` : '.';
      })
      .join(' ');
  });
}

/** The darbuka's maqsum: DUM tek . tek DUM . tek . (the dum is the low drum, the tek is the rim). */
export const DUM = ['x! . . . x . . .', 'x! . . . x . . x?'] as const;
export const TEK = ['. x . x . . x .', '. x . x . x? x .'] as const;

/** The tune plain, as the mizmar and the lantern bells double it: the theme with its last bar brought home to D. */
export const TUNE_PLAIN: Bars = [...GRANNY_THEME.slice(0, 7), "2' - 1' 7 1' - - -"];

/** The strings hold a high chord tone through the first half, then sing a third above the ney. */
export const STRINGS: Bars = [
  'c - - - - - - -',
  'c - - - - - - -',
  'c - - - c - - -',
  'c - - - - - - -',
  ...GRANNY_THEME_THIRD_ABOVE.slice(4, 7),
  "4' - 3' 2' 3' - - -",
];

/** The snake charmer's clarinet, the one counter-melody: it winds only where the ney holds still (the end of bar four and the start of bar eight). */
export const SNAKE: Bars = ['.', '.', '.', '. . . . 3 4 3 2', '.', '.', '.', '3 4 5 4 3 2 . .'];
