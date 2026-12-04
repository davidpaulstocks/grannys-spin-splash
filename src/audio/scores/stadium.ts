/**
 * Football Stadium: a terrace chant in C mixolydian at 126 BPM. Mixolydian
 * is the crowd's mode: a major scale with a flattened seventh (B flat), the
 * note every football chant and every bagpipe leans on. The whole ground
 * goes stomp-stomp-CLAP, the trumpet leads a chant a crowd could sing back
 * after one hearing (two short lines, an answer, a held note), and the
 * organ plays the "charge" run up the chord in the gap the held note
 * leaves. A cowbell taps out the rhythm of "let's go!".
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: tuba, stadium organ and trumpet first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { STADIUM_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The chant, in scale degrees of C mixolydian (C D E F G A Bb). */
const CHANT: Bars = [
  '5 . 5 . 6 5 3 .',
  '4 . 4 . 5 4 2 .',
  "1' . 6 . 4 . 6 .",
  '5 . . . . . . .',
  "3' . 3' . 2' 1' 6 .",
  "1' . 1' . 6 4 6 .",
  "7 . 2' . 4' . 2' .",
  "1' . . . 5 . 1' .",
];

/** The organ holds the chord under the chant and plays the "charge" run in the gaps at bars four and eight. */
const CHARGE: Bars = [
  'a+b+c - - - - - - -',
  'a+b+c - - - - - - -',
  'a+b+c - - - - - - -',
  "5 . 1' . 3' . 5' .",
  'a+b+c - - - - - - -',
  'a+b+c - - - - - - -',
  'a+b+c - - - - - - -',
  "1' . 3' . 5' . . .",
];

export const STADIUM_SCORE: Score = {
  id: 'stadium',
  bpm: 126,
  tonic: 'C',
  mode: 'mixolydian',
  chords: ['C', 'Bb', 'F', 'C', 'Am', 'F', 'Bb', 'C'],
  swing: 0,
  // Levelled against the Garden's band by offline render (docs/BANDS.md).
  trim: 1.3,

  bed: [
    line('organ', 48, 0.12, ['a+c - - -'], true),
    line('tuba_stac', 36, 0.28, ['z . . .']),
    line('clap', 0, 0.1, ['. . x? .']),
  ],

  seats: [
    struck('tuba', 'Tuba', 'tuba_stac', 36, 1.1, ['z . z . . . z .'], {
      light: ['z . . .'],
      sprayFloor: 48,
    }),
    held('organ', 'Stadium Organ', 'organ', 60, 0.6, CHARGE, {
      light: ['a+c -', 'a+c -', 'a+c -', "5 1' 3' 5'", 'a+c -', 'a+c -', 'a+c -', "1' 3' 5' ."],
    }),
    struck('trumpet', 'Chant Trumpet', 'trumpet_stac', 60, 0.9, CHANT, {
      light: [
        '5 . 6 .',
        '4 . 5 .',
        "1' . 4 .",
        '5 . . .',
        "3' . 2' .",
        "1' . 6 .",
        "7 . 4' .",
        "1' . 5 .",
      ],
      ornament: line('trumpet_stac', 72, 0.35, ['. . . . . . . r']),
    }),
    struck('stomp', 'Stomp Drum', 'bass_drum', 0, 1.15, ['x x . . x x . .'], {
      light: ['x . x .'],
    }),
    struck('claps', 'Hand Claps', 'clap', 0, 0.85, ['. . x! . . . x! .'], {
      light: ['. x . x'],
    }),
    struck(
      'snare',
      'Drumline Snare',
      'snare',
      0,
      0.75,
      ['x x? x x x? x x x?', 'x x? x x x x! x! .'],
      {
        light: ['x . x .'],
      },
    ),
    struck('quads', 'Drumline Toms', 'tom_hi', 0, 0.6, ['. . . . . . x x', '. . x x . . . .'], {
      icon: 'tom_toms',
      light: ['. . . x', '. x . .'],
      with: [line('tom_lo', 0, 0.5, ['.', '. . . . . . x x'])],
    }),
    struck(
      'trombones',
      'Trombones',
      'trombone_stac',
      48,
      0.6,
      ['. . . . a+c . . .', '. . a+c . a+c . . .'],
      {
        light: ['. . a+c .'],
      },
    ),
    held('crowd', 'Crowd Horns', 'horn_sus', 48, 0.5, ['c - - - - - - -', 'b - - - - - - -'], {
      light: ['c -', 'b -'],
    }),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.5, ['x . x . x x x .'], {
      light: ['x . x .'],
    }),
    struck('bass', 'Bass Guitar', 'ebass', 36, 0.8, ['r . . r . . r r'], {
      light: ['r . . r'],
    }),
    struck(
      'whistle',
      "Referee's Whistle",
      'flute_stac',
      84,
      0.45,
      ['.', '.', '.', '. . . . . . 5 5'],
      {
        icon: 'flute',
        light: ['.', '.', '.', '. . . 5'],
      },
    ),
    struck('cymbal', 'Cymbals', 'cymbal_crash', 0, 0.5, ['x . . . . . . .', '.'], {
      light: ['x . . .', '.', '.', '.'],
    }),
    struck('bells', 'Goal Bells', 'glock', 72, 0.5, ['.', '.', '.', '. . . . c . d .'], {
      light: ['.', '.', '.', '. . c .'],
    }),
    struck('rattle', 'Fan Rattle', 'shaker', 0, 0.4, ['x x x x x x x x'], {
      light: ['x . x .'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.45, ['. x x . . x x .'], {
      light: ['. x . x'],
    }),
    struck(
      'airhorn',
      'Air Horn',
      'trumpet_stac',
      48,
      0.5,
      ['.', '.', '.', '.', '.', '.', '.', 'r+f . . . r+f . . .'],
      {
        icon: 'trumpet',
        light: ['.', '.', '.', '.', '.', '.', '.', 'r+f . . .'],
      },
    ),
    struck('timpani', 'Kettle Drums', 'timpani', 36, 0.8, ['r . . . . . . .', '. . . . r . f, .'], {
      icon: 'bass_drum',
      light: ['r . . .', '. . r .'],
    }),
  ],

  lineup: [
    'tuba',
    'organ',
    'trumpet',
    'stomp',
    'claps',
    'snare',
    'quads',
    'trombones',
    'crowd',
    'cowbell',
    'bass',
    'whistle',
    'cymbal',
    'bells',
    'rattle',
    'tambourine',
    'airhorn',
    'timpani',
  ],

  // The last third: the drumline takes over.
  finale: [
    line('snare', 0, 0.4, ['x x x! x x x x! x x x x! x x x x! x']),
    line('tom_lo', 0, 0.4, ['x . . x . . x .']),
    line('cowbell', 0, 0.3, ['x . x . x x x .']),
  ],
  // GOAL: the chant shouted on one note, the charge run and the whole ground clapping "let's go".
  frenzy: [
    line('trumpet_stac', 60, 0.6, ['o . o . o o o .', 'f . f . f f f .']),
    line('organ', 48, 0.4, ["r t f o t' f' t' f'"]),
    line('clap', 0, 0.5, ['x . x . x x x .']),
    line('bass_drum', 0, 0.8, ['x x . . x x . .']),
    line('snare', 0, 0.4, ['x x? x x? x x? x! x!']),
    line('timpani', 36, 0.55, ['r . . r f, . r .']),
  ],

  // A huge open bowl, which swallows the sound and gives it back; the band's own snare, brass and bells play the set pieces.
  room: STADIUM_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      ting: 'tambourine',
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
