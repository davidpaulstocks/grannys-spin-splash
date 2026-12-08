/**
 * The musicians of the castle band: the written parts, and the lines they share.
 * Split from `castle.ts` to keep each file short; see that file for the piece itself.
 */

import type { Bars, Part } from '../orchestra/score.types';
import { held, line, struck } from './shared';
import { GRANNY_THEME, GRANNY_THEME_LIGHT } from './theme';

/** The recorder: Granny's theme with the turns and mordents of the period, sixteen steps to a bar. */
export const RECORDER: Bars = [
  "5 . . . 3 . 5 . 1' . 7 1' 5 . . .",
  "7 . . . 6 . 5 . 2' . 1' 2' 5 . . .",
  "3' . . . 2' . 1' . 7 . 1' 7 6 . . .",
  "6 . . . 1' . 6 . 5 . 6 5 . . . .",
  "5 . . . 3 . 5 . 1' . . . 3' . . .",
  "3' . . . 1' . 7 . 6 . 7 6 5 . . .",
  "6 . . . 5 . 6 . 1' . . . 3' . 2' 3'",
  "2' . . . 7 . 1' . 5 . . . 1 . . .",
];

/** The tune without its turns, which the cornett plays an octave below the recorder. */
export const PLAIN_TUNE: Bars = [...GRANNY_THEME.slice(0, 7), "2' - - - 7 - 1' -"];

/** The shawm waits out the first half, then shadows the recorder a fifth below, note for note. */
export const SHAWM: Bars = [
  '.',
  '.',
  '.',
  '.',
  '1 - 6, 1 4 - 6 -',
  '6 - 4 3 2 - 1 -',
  '2 - 1 2 4 - 6 -',
  '5 - - 4 3 - 5 -',
];

export const CASTLE_SEATS: readonly Part[] = [
  struck(
    'tabor',
    'Tabor Drum',
    'tom_hi',
    0,
    1.0,
    [
      'x! . x? x x! . x? x',
      'x! . x? x x! . x? x',
      'x! . x? x x! . x? x',
      'x! . x? x x! x x x!',
      'x! . x? x x! . x? x',
      'x! . x? x x! . x? x',
      'x! . x? x x! . x? x',
      'x! . x? x x! x x x!',
    ],
    { icon: 'tom_toms', light: ['x . x x'], spray: 'tambourine' },
  ),
  held('drone', 'Viola and Cello Drone', 'cello_sus', 36, 0.45, ['1+5 - - - - - - -'], {
    icon: 'cello',
    light: ['1 -'],
    with: [line('viola_sus', 55, 0.35, ['1+5 - - - - - - -'], true)],
  }),
  struck('recorder', 'Recorder', 'flute_stac', 67, 1.1, RECORDER, {
    icon: 'tin_whistle',
    light: GRANNY_THEME_LIGHT,
  }),
  struck(
    'lute',
    'Lute',
    'harp',
    48,
    0.4,
    [
      'r+f . . . f . . .',
      'r+f . . . r+f . . .',
      'r+f . . . f . . .',
      'r+f . . . r+f . o .',
      'r+f . . . f . . .',
      'r+f . . . f . . .',
      'r+f . . . r+f . . .',
      'r+f . . . f . . .',
    ],
    {
      icon: 'acoustic_guitar',
      light: ['r+f . . .'],
    },
  ),
  struck('tambourine', 'Tambourine', 'tambourine', 0, 0.35, ['. . x . . . x .'], {
    light: ['. . x .'],
    ornament: line('sleighbells', 0, 0.2, ['x? . x? . x? . x? .']),
  }),
  struck(
    'curtal',
    'Curtal',
    'bassoon_stac',
    34,
    0.6,
    [
      'z . . . f . z .',
      'z . . . z . f .',
      'z . z? . f . o .',
      'z . . . z . f .',
      'z . . . f . z .',
      'z . . . f . z .',
      'z . . . z . f .',
      'z . f . z . . .',
    ],
    { light: ['z . . .'], sprayFloor: 43 },
  ),
  struck(
    'sackbut',
    'Sackbut',
    'trombone_stac',
    46,
    0.4,
    [
      'r . . . f . . .',
      'r . . . r . f .',
      'r . . . f . . .',
      'r . . . r . . f',
      'r . . . f . . .',
      'r . . . f . . .',
      'r . . . r . f .',
      'r . . f r . . .',
    ],
    { light: ['r . . .'] },
  ),
  held('shawm', 'Shawm', 'oboe_sus', 67, 0.6, SHAWM, {
    icon: 'clarinet',
    light: ['.', '.', '.', '.', '1 -', '6 -', '2 -', '5 -'],
  }),
  struck('cornett', 'Cornett', 'trumpet_stac', 55, 0.5, PLAIN_TUNE, {
    light: GRANNY_THEME_LIGHT,
  }),
  held(
    'organ',
    'Portative Organ',
    'organ',
    43,
    0.35,
    [
      'r+f - - - - - - -',
      'r+f - - - r+f - - -',
      'r+f - - - - - - -',
      'r+f - - - r+f - - -',
      'r+f - - - - - - -',
      'r+f - - - - - - -',
      'r+f - - - r+f - - -',
      'r+f - - - - - - -',
    ],
    { light: ['r -'] },
  ),
  struck('viol', 'Rebec', 'violin_pizz', 55, 0.35, ['1 . 5 . 1 . 5 .', '5 . 1 . 5 . 4 .'], {
    icon: 'violin',
    light: ['1 . . .', '5 . . .'],
  }),
  held(
    'bassrec',
    'Bass Recorder',
    'flute_sus',
    55,
    0.3,
    [
      'f - - - - - - -',
      'f - - - r - - -',
      'f - - - - - o -',
      'f - - - r - - -',
      'f - - - - - - -',
      'f - - - - - r -',
      'f - - - r - - -',
      'f - - - - - o -',
    ],
    { icon: 'flute', light: ['f -'] },
  ),
  struck(
    'nakers',
    'Nakers',
    'timpani',
    30,
    0.5,
    [
      'r . . . . . . .',
      '. . . . . . r .',
      'r . . . . . . .',
      '. . . . r . f, .',
      'r . . . . . . .',
      '. . . . . . r .',
      'r . . . . . . .',
      '. . r . r . f, r',
    ],
    { icon: 'bass_drum', light: ['r . . .'] },
  ),
  struck('triangle', 'Triangle', 'triangle', 0, 0.3, ['. . x . . . x? .', '. . x? . . . . x?'], {
    light: ['. . x .'],
  }),
  struck('bells', 'Castle Bells', 'glock', 79, 0.35, ['1 . . .', '.', '.', '.'], {
    icon: 'glockenspiel',
    light: ['1 . . .', '.', '.', '.'],
  }),
  held(
    'horn',
    'Hunting Horn',
    'horn_sus',
    43,
    0.35,
    ['r - - - - - - -', '.', 'f - - - r - - -', '.'],
    { light: ['r -', '.', 'f -', '.'] },
  ),
  struck('clapper', 'Wooden Clapper', 'claves', 0, 0.3, ['. . x? . . . x? .'], {
    light: ['. . x .'],
  }),
  struck('cymbals', 'Finger Cymbals', 'cymbal_crash', 0, 0.3, ['x . . . . . . .', '.', '.', '.'], {
    light: ['x . . .', '.', '.', '.'],
  }),
];
