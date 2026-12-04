/**
 * Castle — a royal court band in D major at 100 BPM, stately and bright: a
 * procession down the great hall. The tuba treads the roots, a harp rolls the
 * chords, and the tune is a trumpet fanfare, a dotted call that climbs each
 * bar's chord round an eight-bar form (D, A, B minor, G, then home through G
 * and A). Kettle drums and a peal of bells answer it, then French horn, a
 * marching snare, trombone, a lute, the hall's organ, strings, woodwind and
 * the rest of the court. Eighteen musicians for the eighteen spinners of the
 * Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite), so
 * the band costs no download.
 *
 * Line-up: tuba, harp and trumpet first (a root, a harmony and a tune), then
 * the kettle drums and the bells, so five already sound like a fanfare.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { GREAT_HALL_ROOM } from './rooms';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/** The trumpet's fanfare: scale degrees of D major, shaped to each bar's chord (D, A, Bm, G, D, G, A, D). */
const FANFARE: Bars = [
  '1 . 1 1 3 . 5 .',
  "5 . 5 5 7 . 2' .",
  "3' . 2' 1' 6 . . .",
  "1' . 6 4 6 . . .",
  '1 . 1 1 3 . 5 .',
  "6 . 6 6 1' . 6 .",
  "5 . 7 . 2' . 7 .",
  "1' . 5 3 1 . . .",
];

/** The fanfare with only its landing notes: what the trumpet plays while its spinner is still slow. */
const FANFARE_LIGHT: Bars = [
  '1 . . . 3 . . .',
  '5 . . . 7 . . .',
  "3' . . . 6 . . .",
  "1' . . . 6 . . .",
  '1 . . . 3 . . .',
  "6 . . . 1' . . .",
  "5 . . . 2' . . .",
  "1' . . . 1 . . .",
];

export const CASTLE_SCORE: Score = {
  id: 'castle',
  bpm: 100,
  tonic: 'D',
  mode: 'major',
  chords: ['D', 'A', 'Bm', 'G', 'D', 'G', 'A', 'D'],
  swing: 0,

  bed: [
    line('organ', 50, 0.12, ['a+c - a+c -'], true),
    line('bass_pizz', 31, 0.3, ['z . . .']),
    line('triangle', 0, 0.12, ['. x? . x?']),
  ],

  seats: [
    // ── The opening trio and the answer: a root, a harmony, a tune ───────
    struck('tuba', 'Tuba', 'tuba_stac', 34, 1.1, ['z . . . f . . .', 'z . . . f . z .'], {
      light: ['z . . .'],
      ornament: line('bass_pizz', 31, 0.4, ['z . . . f . . .']),
      sprayFloor: 41,
    }),
    struck('harp', 'Harp', 'harp', 55, 0.8, ["r f o t' f' t' o f"], {
      light: ["r o t' o"],
      ornament: line('harp', 67, 0.3, ['. a . c . b . c']),
    }),
    struck('trumpet', 'Trumpet', 'trumpet_stac', 60, 0.85, FANFARE, {
      light: FANFARE_LIGHT,
    }),
    struck(
      'kettledrums',
      'Kettle Drums',
      'timpani',
      36,
      0.9,
      ['r . . . r . f .', 'r . . . . . r r'],
      {
        light: ['r . . .'],
      },
    ),
    struck('bells', 'Bells', 'glock', 77, 0.55, ['d . c . b . a .', '. . . . d . . .'], {
      light: ['d . . . . . . .'],
    }),

    // ── The rest of the court joins in ───────────────────────────────────
    held('horn', 'French Horn', 'horn_sus', 50, 0.55, ['a+c - - - b+c - - -'], {
      light: ['a -'],
    }),
    struck('snare', 'Snare Drum', 'snare', 0, 0.8, ['x . x? x? x . x .'], {
      light: ['x . x .'],
    }),
    struck('trombone', 'Trombone', 'trombone_stac', 46, 0.6, ['r . f . o . f .'], {
      light: ['r . . .'],
    }),
    struck('lute', 'Lute', 'violin_pizz', 55, 0.5, ['a . c . b . c .'], {
      icon: 'acoustic_guitar',
      light: ['a . . . b . . .'],
    }),
    held('organ', 'Organ', 'organ', 50, 0.5, ['a+b+c - - -'], {
      light: ['a+c -'],
    }),
    held('violins', 'Violins', 'violin_sus', 62, 0.6, ['c - - - b - - -', 'c - d - c - b -'], {
      light: ['c -'],
    }),
    held('cello', 'Cello', 'cello_sus', 43, 0.6, ['z - - - f - - -'], {
      light: ['z -'],
    }),
    struck('flute', 'Flute', 'flute_stac', 72, 0.55, ['. . . . . a c b', '. . . . . c b a'], {
      light: ['. . . . . a . .'],
    }),
    struck('bassdrum', 'Bass Drum', 'bass_drum', 0, 1.05, ['x . . . x . . .'], {
      light: ['x . . .'],
    }),
    held('oboe', 'Oboe', 'oboe_sus', 55, 0.45, ['. . . . t - f -', '. . t - f - o -'], {
      light: ['. . . . t - - -'],
    }),
    struck('bassoon', 'Bassoon', 'bassoon_stac', 43, 0.55, ['r . f . r . f .'], {
      light: ['r . . .'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.45, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck(
      'cymbals',
      'Cymbals',
      'cymbal_crash',
      0,
      0.5,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
  ],

  lineup: [
    'tuba',
    'harp',
    'trumpet',
    'kettledrums',
    'bells',
    'horn',
    'snare',
    'trombone',
    'lute',
    'organ',
    'violins',
    'cello',
    'flute',
    'bassdrum',
    'oboe',
    'bassoon',
    'tambourine',
    'cymbals',
  ],

  // The last third: spiccato strings, the kettle drums and tambourine drive the procession home.
  finale: drivingFinale(67, 36),
  frenzy: tuttiFrenzy(60, 72, 36),

  // A stone great hall, which rings; the court's own brass, drums and bells play the lean-in, the fanfare, the closing chord and the chimes.
  room: GREAT_HALL_ROOM,
  palette: {
    instruments: {
      roll: 'timpani_roll',
      shimmer: 'bell_tree',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      sustain: 'horn_sus',
      pad: 'violin_sus',
      lead: 'trumpet_stac',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
