/**
 * Garden — a pastoral in G major, 96 BPM. Flute carries the tune over harp
 * and strings; nothing here hits hard. Twelve musicians for the twelve
 * spinners on the fence, seated like an orchestra: tune and sparkle along
 * the top row, harmony and motion in the middle, the foundation at the
 * bottom.
 *
 * At 96 BPM a bar is exactly 2.5 seconds, so a 30-second round is twelve
 * bars: the eight-bar form once through, then its first half again as the
 * finale drives it home.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/**
 * Added 2026-12-05, on top of the parts the owner heard and liked. The clarinet no longer just
 * holds chord notes: it answers the flute, moving where the flute holds still, and at the cadence
 * it plays the oldest trick in the book, hanging on the fourth of the last chord and falling to
 * the third (a 4-3 suspension over D sus 4 to D).
 */
const CLARINET_ANSWER: Bars = [
  '3 - - - . . 1 2',
  '2 - - - . . 7, 1',
  '1 - - - . 3 2 1',
  '1 - 3 - 5 - 3 -',
  '3 - - - . . 5 3',
  '5 - - - . . 3 2',
  '1 - 3 - 6 - 5 -',
  '2 - 1 - 7, - - -',
];
/** The violins hold their line for the first half and climb above it for the second. */
const VIOLIN_LINE: Bars = [
  'c - c b',
  'c - c b',
  'c - c b',
  'c - b -',
  'd - c -',
  'd - c b',
  'd - - c',
  'c - b -',
];
/** The horn holds the middle of the chord and calls (a rising fourth) at the end of each half. */
const HORN_CALLS: Bars = [
  'b - - -',
  'b - - -',
  'b - - -',
  'b - 5 1',
  'b - - -',
  'c - - -',
  'b - - -',
  '5 - 2 -',
];
/** The cellos step toward the next chord at the end of each half instead of sitting on the root. */
const CELLO_LINE: Bars = [
  'z - - f',
  'z - - f',
  'z - - f',
  'z - t f',
  'z - - f',
  'z - - f',
  'z - z -',
  'z - z -',
];
const GLOCK_SPARKLE: Bars = [
  ". . f . r' . . t",
  ". t . . f . r' .",
  ". . f . r' . t' .",
  ". t . r' . f . .",
];

export const GARDEN_SCORE: Score = {
  id: 'garden',
  bpm: 96,
  tonic: 'G',
  mode: 'major',
  chords: ['G', 'D/F#', 'Em7', 'Cmaj7', 'G/B', 'Em7', 'Am7 C', 'Dsus4 D'],
  swing: 0,

  bed: [
    line('viola_sus', 55, 0.2, ['a+c - a+c -'], true),
    line('harp', 43, 0.34, ['r . . .']),
    line('shaker', 0, 0.2, ['x? x? x? x?']),
  ],

  seats: [
    // ── Top row: the tune and the sparkle ────────────────────────────────
    held(
      'flute',
      'Flute',
      'flute_sus',
      67,
      0.8,
      [
        "5 - 3 5 1' - 5 -",
        "7 - 6 5 2' - 5 -",
        "3' - 2' 1' 7 - 6 -",
        "6 - 1' 6 5 - - -",
        "5 - 3 5 1' - 3' -",
        "3' - 1' 7 6 - 5 -",
        "6 - 5 6 1' - 3' -",
        "2' - - 1' 7 - 2' -",
      ],
      {
        light: ["5 1'", "7 2'", "3' 7", '6 5', "5 1'", "3' 6", "6 1'", "2' 7"],
      },
    ),
    struck('glock', 'Glockenspiel', 'glock', 72, 0.55, GLOCK_SPARKLE, {
      light: [". . . . r' . . ."],
    }),
    held('violins', 'Violins', 'violin_sus', 62, 0.66, VIOLIN_LINE, {
      light: ['c -'],
      ornament: line('violin_sus', 74, 0.3, ['c - c b'], true),
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 55, 0.6, CLARINET_ANSWER, {
      light: ['3 -', '2 -', '1 -', '1 -', '3 -', '5 -', '1 -', '2 -'],
    }),

    // ── Middle row: harmony and motion ───────────────────────────────────
    struck('harp', 'Harp', 'harp', 55, 0.7, ["r f o t' f' t' o f"], {
      light: ["r o t' o"],
      ornament: line('harp', 67, 0.4, ['. . . .', '. . . . . . . . . . . . r t f o']),
    }),
    struck('pizzicato', 'Pizzicato', 'violin_pizz', 62, 0.7, ['. a+c . b . a+c . b+c'], {
      light: ['. . . c . . . c'],
    }),
    held('violas', 'Violas', 'viola_sus', 55, 0.48, ['a+b - a+c -'], {
      light: ['b -'],
    }),
    struck('marimba', 'Marimba', 'marimba', 55, 0.6, ["r . f o . t' o f"], {
      light: ['r . . . o . . .'],
      ornament: line('marimba', 67, 0.32, ['r . . f . . o .']),
    }),

    // ── Bottom row: the foundation ───────────────────────────────────────
    struck('bass', 'Double Bass', 'bass_pizz', 31, 0.78, ['z . . . f . . z'], {
      light: ['z . . .'],
      ornament: line('cello_pizz', 43, 0.45, ['z . . . f . . z']),
      sprayFloor: 43,
    }),
    struck('percussion', 'Percussion', 'shaker', 0, 0.5, ['x! x? x x? x! x? x x?'], {
      light: ['x . x . x . x .'],
      with: [line('bass_drum', 0, 0.75, ['x . . . x? . . .'])],
      ornament: line('tambourine', 0, 0.5, ['. x . x']),
      spray: 'tambourine',
    }),
    held('horn', 'French Horn', 'horn_sus', 50, 0.55, HORN_CALLS, {
      light: ['b -'],
    }),
    held('cellos', 'Cellos', 'cello_sus', 36, 0.6, CELLO_LINE, {
      light: ['z -'],
    }),
  ],

  lineup: [
    'harp',
    'bass',
    'flute',
    'percussion',
    'glock',
    'cellos',
    'pizzicato',
    'violins',
    'clarinet',
    'marimba',
    'horn',
    'violas',
  ],

  finale: drivingFinale(67, 36),
  // Splash Frenzy: the orchestra's tutti, with the flute running up the scale over it and the horns holding the chord.
  frenzy: [
    ...tuttiFrenzy(60, 72, 36),
    line('flute_stac', 79, 0.3, ["1 2 3 5 1' 5 3 2", "1 3 5 1' 3' 1' 5 3"]),
    line('horn_sus', 50, 0.4, ['r+f - - - o - - -'], true),
  ],
};
