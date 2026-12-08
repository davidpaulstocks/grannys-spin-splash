/** The Toy Shop's long written lines, kept apart so the score stays short. */

import type { Bars } from '../orchestra/score.types';
import { GRANNY_THEME, GRANNY_THEME_THIRD_ABOVE } from './theme';

/** The music box: Granny's theme with a turn on every long note, sixteen to the bar. */
export const MUSIC_BOX: Bars = [
  "5 . 6? 5 3 . 5 . 1' . 2'? 1' 5 . . .",
  "7 . 1'? 7 6 . 5 . 2' . 3'? 2' 5 . . .",
  "3' . 4'? 3' 2' . 1' . 7 . 1'? 7 6 . 5 6",
  "6 . 7? 6 1' . 6 . 5 . 6? 5 3 . 4? 5",
  "5 . 6? 5 3 . 5 . 1' . 2'? 1' 3' . . .",
  "3' . 4'? 3' 1' . 7 . 6 . 7? 6 5 . 6 5",
  "6 . 7? 6 5 . 6 . 1' . 2'? 1' 3' . 2' 1'",
  "2' . 3'? 2' . . 1' . 7 . 1'? 7 1' . . .",
];

/** A third above the theme on a square lead, in the second half only. */
export const SQUARE_HARMONY: Bars = [
  '.',
  '.',
  '.',
  '.',
  ...GRANNY_THEME_THIRD_ABOVE.slice(4, 7),
  "4' - - 3' 2' - 3' -",
];

/** The plain tune with its last bar settled on the home note, for the doublings (an octave up on the square lead, in unison on the xylophone). */
export const HOME_THEME: Bars = [...GRANNY_THEME.slice(0, 7), "2' - - 1' 7 - 1' -"];

/** The console's arpeggios: three-note runs, up in the verse and up-and-back at the turnarounds. */
export const ARPEGGIOS: Bars = [
  'a b c a b c a b c a b c a b c a',
  'a b c a b c a b c a b c a b c a',
  'a b c a b c a b c a b c a b c a',
  'a b c a b c a b c b a b c b a b',
  'a b c a b c a b c a b c a b c a',
  'a b c a b c a b c a b c a b c a',
  'a b c a b c a b c a b c b a b c',
  'a b c a b c a b c b c d c b c d',
];

/** The wind-up key: a ratchet at the top of every fourth bar. */
export const WIND_UP: Bars = ['.', '.', '.', 'x . . . . . . .', '.', '.', '.', 'x . . . . . . .'];
