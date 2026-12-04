/**
 * Cricket Pitch: a village brass band in A flat major at 112 BPM, the kind
 * that plays on the boundary on a Sunday. It is written like a brass band
 * piece: the bass line steps down under the first three chords the way a
 * hymn does, the cornet carries a tune that moves mostly by step, and the
 * euphonium plays the countermelody that is the heart of the style,
 * moving exactly where the cornet holds still. A second cornet shadows
 * the tune a third below for the first half; a glockenspiel doubles it for
 * the second. Somewhere a bat meets a ball, and people clap politely.
 *
 * Written only for instruments already recorded, so the band costs no download.
 * Line-up: tuba, clarinet and cornet first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { PAVILION_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The cornet's tune, in scale degrees of A flat major. */
const CORNET_TUNE: Bars = [
  "3 . 3 4 5 . 1' .",
  '7 . 6 5 2 . . .',
  "6 . 6 7 1' . 6 .",
  "4 . 6 . 1' . . .",
  "5 . 1' 2' 3' . 2' 1'",
  "6 . 4' . 3' 2' 1' .",
  "7 . 2' . 4' . 2' 7",
  "1' . . 5 3 . 1 .",
];

/** The euphonium's countermelody: it moves where the cornet rests. */
const EUPHONIUM: Bars = [
  '. . . . 3 - 2 1',
  '2 - - - . . 5, -',
  '. . . . 1 - 7, 6,',
  '6, - - - 4 - - -',
  '. . . . 3 - 5 -',
  '4 - - - 6 - - -',
  '5 - 4 - 2 - 7, -',
  '1 - - - - - . .',
];

/** The second cornet: a third under the tune for the first half, then it rests while the bells take over. */
const SECOND_CORNET: Bars = [
  '1 . 1 2 3 . 5 .',
  '5 . 4 3 7, . . .',
  '4 . 4 5 6 . 4 .',
  '2 . 4 . 6 . . .',
  '.',
  '.',
  '.',
  '.',
];

export const CRICKET_SCORE: Score = {
  id: 'cricket',
  bpm: 112,
  tonic: 'Ab',
  mode: 'major',
  chords: ['Ab', 'Eb/G', 'Fm', 'Db', 'Ab/Eb', 'Db', 'Eb7', 'Ab'],
  swing: 0,
  // Levelled against the Garden's band by offline render (docs/BANDS.md).
  trim: 1.4,

  bed: [
    line('horn_sus', 56, 0.12, ['a+c - - -'], true),
    line('tuba_stac', 44, 0.28, ['z . . .']),
    line('triangle', 0, 0.08, ['. . x? .']),
  ],

  seats: [
    struck('tuba', 'Tuba', 'tuba_stac', 44, 1.1, ['z . . . f, . . .'], {
      light: ['z . . .'],
      sprayFloor: 56,
    }),
    struck('clarinet', 'Village Clarinet', 'clarinet_stac', 56, 0.75, ['. a c d . c b a'], {
      light: ['. a . c'],
    }),
    struck('cornet', 'Cornet', 'trumpet_stac', 68, 0.9, CORNET_TUNE, {
      icon: 'trumpet',
      light: [
        "3 . 5 1'",
        '7 . 2 .',
        "6 . 1' 6",
        "4 6 1' .",
        "5 . 3' .",
        "6 4' 3' 1'",
        "7 2' 4' 2'",
        "1' . 3 1",
      ],
      ornament: line('trumpet_stac', 80, 0.3, ['. . . . . . . c']),
    }),
    struck('snare', 'Snare Drum', 'snare', 0, 0.7, ['x . x? x? x . x x', 'x . x? x? x x! . .'], {
      light: ['x . x .'],
    }),
    held('euphonium', 'Euphonium', 'trombone_sus', 56, 0.85, EUPHONIUM, {
      icon: 'euphonium',
      light: [
        '. . 3 1',
        '2 - . .',
        '. . 1 6,',
        '6, - 4 -',
        '. . 3 5',
        '4 - 6 -',
        '5 4 2 7,',
        '1 - - -',
      ],
    }),
    struck('horns', 'Tenor Horns', 'trombone_stac', 56, 0.55, ['. . a+c . . . a+c .'], {
      icon: 'french_horn',
      light: ['. a+c . a+c'],
    }),
    struck(
      'glock',
      'Boundary Bells',
      'glock',
      80,
      0.5,
      [
        '.',
        '.',
        '.',
        '.',
        "5 . 1' 2' 3' . 2' 1'",
        "6 . 4' . 3' 2' 1' .",
        "7 . 2' . 4' . 2' 7",
        "1' . . 5 3 . 1 .",
      ],
      {
        light: ['.', '.', '.', '.', "5 . 3' .", "6 . 3' .", "7 . 4' .", "1' . 3 ."],
      },
    ),
    struck('cornet2', 'Second Cornet', 'trumpet_stac', 68, 0.55, SECOND_CORNET, {
      icon: 'trumpet',
      light: ['1 . 3 5', '5 . 7, .', '4 . 6 4', '2 4 6 .', '.', '.', '.', '.'],
    }),
    struck('baritone', 'Baritone Horn', 'trombone_stac', 44, 0.55, ['z . . t . . f .'], {
      icon: 'euphonium',
      light: ['z . . t'],
    }),
    struck('bassdrum', 'Bass Drum', 'bass_drum', 0, 0.95, ['x . . . x? . . .'], {
      light: ['x . . .'],
    }),
    struck('bird', 'Skylark Piccolo', 'flute_stac', 80, 0.45, ['.', '. . . . . c . c', '.', '.'], {
      icon: 'flute',
      light: ['.', '. . . c', '.', '.'],
    }),
    struck('thwack', 'Bat and Ball', 'claves', 0, 0.6, ['.', '.', '.', '. . . . x . . .'], {
      icon: 'clappers',
      light: ['.', '.', '.', '. . x .'],
    }),
    struck(
      'applause',
      'Polite Applause',
      'shaker',
      0,
      0.4,
      ['.', '.', '.', '.', '.', '.', '.', 'x x x x x x x x'],
      {
        icon: 'maracas',
        light: ['.', '.', '.', '.', '.', '.', '.', 'x x x x'],
      },
    ),
    struck('triangle', 'Triangle', 'triangle', 0, 0.4, ['. . . . . . x .'], {
      light: ['. . . x'],
    }),
    struck('timpani', 'Kettle Drum', 'timpani', 44, 0.75, ['r . . . . . . .', '. . . . f, . r .'], {
      icon: 'bass_drum',
      light: ['r . . .', '. . f, .'],
    }),
    struck('clock', 'Pavilion Clock', 'cowbell', 0, 0.4, ['x . . . . . . .', '.', '.', '.'], {
      light: ['x . . .', '.', '.', '.'],
    }),
    struck('roller', 'Pitch Roller', 'cello_pizz', 44, 0.5, ['z . . . . . z .'], {
      icon: 'cello',
      light: ['z . . .'],
    }),
    struck(
      'cymbals',
      'Cymbals',
      'cymbal_crash',
      0,
      0.45,
      ['.', '.', '.', '.', '.', '.', '.', '. . . . x . . .'],
      {
        light: ['.', '.', '.', '.', '.', '.', '.', '. . x .'],
      },
    ),
  ],

  lineup: [
    'tuba',
    'clarinet',
    'cornet',
    'snare',
    'euphonium',
    'horns',
    'glock',
    'cornet2',
    'baritone',
    'bassdrum',
    'bird',
    'thwack',
    'applause',
    'triangle',
    'timpani',
    'clock',
    'roller',
    'cymbals',
  ],

  // The last third: the last over of the day.
  finale: [
    line('trumpet_stac', 68, 0.4, ['a . c a . c d c']),
    line('snare', 0, 0.35, ['x x? x? x x x? x! x']),
    line('timpani', 44, 0.45, ['r . f, . r . . r']),
  ],
  // Howzat: the whole band stands up.
  frenzy: [
    line('trumpet_stac', 68, 0.6, ['r . r . t . f .', 'o . . f o . . .']),
    line('trombone_stac', 44, 0.5, ['z . f . z . f .']),
    line('glock', 68, 0.34, ['d . c . a . c . d c a c d c a c']),
    line('snare', 0, 0.4, ['x . x x! x . x x!']),
    line('bass_drum', 0, 0.8, ['x . x? . x . x x']),
  ],

  // A village pavilion on the green: a little wooden echo, bright from the start; the band's own snare, brass and bells play the set pieces.
  room: PAVILION_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'tuba_stac',
      sustain: 'horn_sus',
      lead: 'trumpet_stac',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
