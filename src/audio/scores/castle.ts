/**
 * Castle: a baroque processional in D major at 100 BPM. The harmony walks a
 * ground bass down the scale (D, C sharp, B, A, G, F sharp, E, then A to turn
 * it round), the way court music of the 1600s does; a harp ripples over it
 * like a harpsichord, the violins hold a descant whose suspensions lean into
 * each new chord, and the trumpet plays a voluntary: a stately tune that
 * climbs to its highest note in bar five and bows out on the dominant.
 * A peal of bells runs down the scale, the kettle drums answer tonic and
 * dominant, and the flute echoes the ends of the trumpet's lines.
 *
 * Written only for instruments already recorded, so the band costs no download.
 * Line-up: tuba, harp and trumpet first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { GREAT_HALL_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The trumpet voluntary, in scale degrees of D major. */
const VOLUNTARY: Bars = [
  "1' . 5 . 3' . 2' 1'",
  "7 . 2' . 5 . . .",
  "6 . 1' . 3' . 2' 1'",
  '7 . . 5 3 . . .',
  "6 . 1' . 4' . 3' 2'",
  "3' . . 1' 5 . . .",
  "4 . 6 . 2' . 1' 6",
  "7 . 2' 7 5 . . .",
];

/** The violins' descant: long notes that hang over the bar and resolve down a step. */
const DESCANT: Bars = [
  "3' - - - 2' - - -",
  "2' - - - 1' - 7 -",
  "1' - - - 6 - - -",
  '7 - - - 5 - - -',
  "6 - - - 1' - - -",
  "5 - - - 3' - - -",
  "4' - - - 2' - - -",
  "2' - - - 7 - - -",
];

/** The flute echoes the tail of each trumpet line. */
const ECHO: Bars = [
  '.',
  ". . . . 7 2' 5 .",
  '.',
  '. . . . 7 5 3 .',
  '.',
  ". . . . 3' 1' 5 .",
  '.',
  ". . . . 7 2' 7 5",
];

export const CASTLE_SCORE: Score = {
  id: 'castle',
  bpm: 100,
  tonic: 'D',
  mode: 'major',
  chords: ['D', 'A/C#', 'Bm', 'F#m/A', 'G', 'D/F#', 'Em', 'A'],
  swing: 0,

  bed: [
    line('organ', 50, 0.12, ['a+c - - -'], true),
    line('bass_pizz', 38, 0.3, ['z . . .']),
    line('triangle', 0, 0.12, ['. . x? .']),
  ],

  seats: [
    struck('tuba', 'Tuba', 'tuba_stac', 38, 1.1, ['z . . . z . . .'], {
      light: ['z . . .'],
      ornament: line('bass_pizz', 38, 0.4, ['. . f . . . t .']),
      sprayFloor: 50,
    }),
    struck('harp', 'Harp', 'harp', 55, 0.8, ['a c b c a c b c a c b c d c b c'], {
      light: ['a c b c'],
    }),
    struck('trumpet', 'Trumpet', 'trumpet_stac', 62, 0.85, VOLUNTARY, {
      light: ["1' 3'", '7 5', "6 3'", '7 3', "6 4'", "3' 5", "4 2'", '7 5'],
    }),
    struck(
      'kettledrums',
      'Kettle Drums',
      'timpani',
      38,
      0.9,
      ['r . . . . . f, .', 'r . . r . . . .'],
      {
        light: ['r . . .'],
      },
    ),
    struck('bells', 'Bells', 'glock', 74, 0.55, ["1' . 7 . 6 . 5 .", '4 . 3 . 2 . 1 .'], {
      light: ["1' . 6 .", '4 . 2 .'],
    }),
    held('horn', 'French Horn', 'horn_sus', 50, 0.55, ['c - - - b - - -'], {
      light: ['c -'],
    }),
    struck('snare', 'Snare Drum', 'snare', 0, 0.8, ['x . . x x . x? x?', 'x . . x x . x! .'], {
      light: ['x . x .'],
    }),
    struck(
      'trombone',
      'Trombone',
      'trombone_stac',
      45,
      0.6,
      ['r . . . f . . .', 'r . . f . . r .'],
      {
        light: ['r . . .'],
      },
    ),
    struck('lute', 'Lute', 'violin_pizz', 55, 0.5, ["r f t' f r f t' f"], {
      icon: 'acoustic_guitar',
      light: ["r . t' ."],
    }),
    held('organ', 'Organ', 'organ', 50, 0.5, ['a+b+c - - - - - - -'], {
      light: ['a+c -'],
    }),
    held('violins', 'Violins', 'violin_sus', 62, 0.6, DESCANT, {
      light: ["3' -", "2' -", "1' -", '7 -', '6 -', '5 -', "4' -", "2' -"],
    }),
    held('cello', 'Cello', 'cello_sus', 38, 0.6, ['z - - - - - - -'], {
      light: ['z -'],
    }),
    struck('flute', 'Flute', 'flute_stac', 74, 0.55, ECHO, {
      light: ['.', '. . 7 .', '.', '. . 7 .', '.', ". . 3' .", '.', '. . 7 .'],
    }),
    struck('bassdrum', 'Bass Drum', 'bass_drum', 0, 1.05, ['x . . . . . . .'], {
      light: ['x . . .'],
    }),
    held('oboe', 'Oboe', 'oboe_sus', 62, 0.45, ['. . . . 5 - 6 -', '. . . . 5 - - -'], {
      light: ['. . 5 -'],
    }),
    struck('bassoon', 'Bassoon', 'bassoon_stac', 43, 0.55, ['z . t . f . t .'], {
      light: ['z . f .'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.45, ['. . x . . . x x'], {
      light: ['. . x .'],
    }),
    struck('cymbals', 'Cymbals', 'cymbal_crash', 0, 0.5, ['x . . . . . . .', '.', '.', '.'], {
      light: ['x . . .', '.', '.', '.', '.', '.', '.', '.'],
    }),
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

  // The last third: the strings run the scale up and down, as a court band's would.
  finale: [
    line('violin_spic', 62, 0.4, ["1 2 3 4 5 6 7 1' 2' 1' 7 6 5 4 3 2"]),
    line('timpani', 38, 0.5, ['r . r . r . f, .']),
    line('snare', 0, 0.3, ['x x x x x x x! x']),
  ],
  // The whole court at once: fanfare, a full peal and the organ's full chord.
  frenzy: [
    line('trumpet_stac', 62, 0.6, ['o . o o o . f .', 'o . f . o o o .']),
    line('glock', 74, 0.34, ["1' 7 6 5 1' 7 6 5 4 3 2 1 4 3 2 1"]),
    line('snare', 0, 0.4, ['x? x? x! x? x? x? x! x? x? x? x! x? x! x? x! x!']),
    line('bass_drum', 0, 0.8, ['x . x . x . x .']),
    line('timpani', 38, 0.55, ['r . f, . r r f, .']),
    line('organ', 50, 0.3, ['a+b+c+d - - - - - - -'], true),
  ],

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
