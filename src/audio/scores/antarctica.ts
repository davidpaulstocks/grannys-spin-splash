/**
 * Antarctica — a sparse, glittering band in B major at 88 BPM: a few notes
 * with a lot of air round them, like light on ice. A waddling bassoon steps
 * from root to fifth, a vibraphone lets its chords ring, and the tune is a
 * piccolo that picks its way up each bar's chord round an eight-bar form (B,
 * G-sharp minor, E, F-sharp, B, E, F-sharp, B). A soft timpani thuds, glock
 * bells glitter, and harp, strings, a polar horn and a penguin clarinet fill
 * out the ice shelf. Eighteen musicians for the eighteen spinners of the
 * Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite and
 * the jazz combo), so the band costs no download.
 *
 * Line-up: bassoon, vibraphone and piccolo first (a root, a harmony and a
 * tune), then the soft timpani and the glittering bells, so five already
 * sound like snow falling.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { GLACIER_ROOM } from './rooms';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/** The piccolo's tune: scale degrees of B major, shaped to each bar's chord (B, G#m, E, F#, B, E, F#, B). */
const ICE_TUNE: Bars = [
  "3 . 5 . 1' . 5 .",
  "6 . 1' . 3' . 1' .",
  "4 . 6 . 1' . 6 .",
  "5 . 7 . 2' . 7 .",
  "3 . 5 . 1' . 3' .",
  "6 . 4 . 6 . 1' .",
  "7 . 5 . 2' . 7 .",
  "1' . 5 . 3 . 1 .",
];

/** The tune with only its landing notes: what the piccolo plays while its spinner is still slow. */
const ICE_LIGHT: Bars = [
  "3 . . . 1' . . .",
  "6 . . . 3' . . .",
  "4 . . . 1' . . .",
  "5 . . . 2' . . .",
  "3 . . . 3' . . .",
  "6 . . . 1' . . .",
  "7 . . . 2' . . .",
  "1' . . . 1 . . .",
];

export const ANTARCTICA_SCORE: Score = {
  id: 'antarctica',
  bpm: 88,
  tonic: 'B',
  mode: 'major',
  chords: ['B', 'G#m', 'E', 'F#', 'B', 'E', 'F#', 'B'],
  swing: 0,

  bed: [
    line('vibes', 55, 0.14, ['a+c . . .']),
    line('bass_pizz', 31, 0.28, ['z . . .']),
    line('triangle', 0, 0.1, ['. . . x?']),
  ],

  seats: [
    // ── The opening trio and the glitter: a root, a harmony, a tune ──────
    struck(
      'bassoon',
      'Waddling Bassoon',
      'bassoon_stac',
      43,
      0.9,
      ['r . . r . . f .', 'r . . r . . o .'],
      {
        light: ['r . . .'],
        ornament: line('bass_pizz', 31, 0.35, ['. . . . z . . .']),
        sprayFloor: 43,
      },
    ),
    struck('vibes', 'Ice Vibes', 'vibes', 60, 0.7, ['a+c . . . . . . .', '. . . . . . b+c .'], {
      icon: 'vibraphone',
      light: ['a+c . . .'],
      ornament: line('vibes', 72, 0.25, ['. . . . c . . .']),
    }),
    struck('piccolo', 'Piccolo', 'flute_stac', 60, 0.85, ICE_TUNE, {
      icon: 'flute',
      light: ICE_LIGHT,
    }),
    struck('timpani', 'Soft Timpani', 'timpani', 36, 0.6, ['r . . . . . . .', '. . . . . . f .'], {
      icon: 'bass_drum',
      light: ['r . . .'],
    }),
    struck('glock', 'Glittering Bells', 'glock', 77, 0.5, ['d . . . c . . .', '. . . . . . b .'], {
      light: ['d . . . . . . .'],
    }),

    // ── The ice shelf joins in ───────────────────────────────────────────
    struck('harp', 'Frozen Harp', 'harp', 55, 0.5, ["r f o t' f' t' o f"], {
      light: ["r o t' o"],
    }),
    held('strings', 'Frost Strings', 'violin_sus', 62, 0.45, ['c - - - b - - -'], {
      icon: 'violin',
      light: ['c -'],
    }),
    held('cello', 'Glacier Cello', 'cello_sus', 43, 0.5, ['z - - - f - - -'], {
      light: ['z -'],
    }),
    held('horn', 'Polar Horn', 'horn_sus', 50, 0.45, ['a+c - - - b+c - - -'], {
      light: ['a -'],
    }),
    held(
      'clarinet',
      'Penguin Clarinet',
      'clarinet_sus',
      55,
      0.45,
      ['. . . . t - f -', '. . t - f - o -'],
      {
        icon: 'clarinet',
        light: ['. . . . t - - -'],
      },
    ),
    struck('triangle', 'Icicle Triangle', 'triangle', 0, 0.4, ['. . x . . . . x?'], {
      light: ['. . x .'],
    }),
    struck('sleigh', 'Sleigh Bells', 'sleighbells', 0, 0.4, ['x? x? x? x?'], {
      icon: 'tambourine',
      light: ['x . . .'],
    }),
    struck(
      'marimba',
      'Snowfall Marimba',
      'marimba',
      60,
      0.45,
      ['. . r . . . f .', '. . t . . . r .'],
      {
        light: ['. . r . . . . .'],
      },
    ),
    struck(
      'blizzard',
      'Blizzard',
      'cymbal_swell',
      0,
      0.4,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        icon: 'cymbal',
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
    struck('shaker', 'Snow Shaker', 'shaker', 0, 0.4, ['x? x? x x? x? x? x x?'], {
      light: ['x . . .'],
    }),
    struck('piano', 'Snow Piano', 'piano', 60, 0.4, ['. . a+c . . . . .', '. . . . . . b+c .'], {
      light: ['. . a+c .'],
    }),
    held('organ', 'Aurora Organ', 'organ', 50, 0.4, ['a+b+c - - -'], {
      light: ['a+c -'],
    }),
    struck(
      'belltree',
      'Chime Tree',
      'bell_tree',
      0,
      0.35,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        icon: 'glockenspiel',
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
  ],

  lineup: [
    'bassoon',
    'vibes',
    'piccolo',
    'timpani',
    'glock',
    'harp',
    'strings',
    'cello',
    'horn',
    'clarinet',
    'triangle',
    'sleigh',
    'marimba',
    'blizzard',
    'shaker',
    'piano',
    'organ',
    'belltree',
  ],

  // The last third: strings and a soft timpani quicken like a gathering wind.
  finale: drivingFinale(67, 36),
  frenzy: tuttiFrenzy(60, 72, 36),

  // An ice shelf, crisp and ringing, bright from the first second; its own bells and soft drum play the set pieces.
  room: GLACIER_ROOM,
  palette: {
    instruments: {
      shimmer: 'bell_tree',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'kick_soft',
      sustain: 'horn_sus',
      lead: 'flute_stac',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
