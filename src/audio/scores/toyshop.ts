/**
 * Toy Shop: a toy-soldier march in E flat major at 126 BPM, led by a music
 * box. The glockenspiel plays the tune the way a music box does: little
 * turns around each note, mechanical and bright. Under it a toy piano
 * rocks between two notes, a tin drum plays a proper marching rudiment, a
 * clock goes tick-tock, a ratchet winds up at the start of every other bar
 * and a jack-in-the-box springs at the end of each line.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bass, toy piano and music box first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { TOY_SHOP_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The music box, in scale degrees of E flat major. */
const MUSIC_BOX: Bars = [
  "5 . 3 5 1' . 7 1'",
  '6 . 5 3 1 . . .',
  "4 . 6 1' 3' . 2' 1'",
  "7 . 2' 4' 2' . . .",
  "5 . 3 5 1' . 7 1'",
  "3' . 1' 6 5 . 3 .",
  "4 . 6 1' 7 . 2' 4'",
  "3' . 1' 5 1' . . .",
];

/** The clarinet fills the gaps the music box leaves at the end of each line. */
const CLARINET_FILLS: Bars = [
  '.',
  '. . . . . 3 5 3',
  '.',
  '. . . . . 2 4 2',
  '.',
  '. . . . . 1 3 1',
  '.',
  '. . . . 5 3 1 .',
];

export const TOYSHOP_SCORE: Score = {
  id: 'toyshop',
  bpm: 126,
  tonic: 'Eb',
  mode: 'major',
  chords: ['Eb', 'Cm', 'Ab', 'Bb7', 'Eb', 'Cm', 'Fm Bb7', 'Eb'],
  swing: 0,

  bed: [
    line('piano', 63, 0.12, ['a . c .']),
    line('bass_pizz', 39, 0.28, ['z . . .']),
    line('claves', 0, 0.1, ['x . x? .']),
  ],

  seats: [
    struck(
      'bass',
      'Wind-Up Bass',
      'bass_pizz',
      39,
      0.9,
      ['z . . z f, . . .', 'z . f, . z t f, .'],
      {
        light: ['z . f, .'],
        sprayFloor: 51,
      },
    ),
    struck('toypiano', 'Toy Piano', 'piano', 63, 0.7, ['a c a c b c b c'], {
      light: ['a . b .'],
    }),
    struck('musicbox', 'Music Box', 'glock', 75, 0.8, MUSIC_BOX, {
      icon: 'glockenspiel',
      light: [
        "5 3 1' .",
        '6 3 1 .',
        "4 1' 3' .",
        "7 4' 2' .",
        "5 3 1' .",
        "3' 6 5 .",
        "4 1' 7 .",
        "3' 5 1' .",
      ],
      ornament: line('glock', 87, 0.25, ['. . . . . . . c']),
    }),
    struck('drum', 'Tin Drum', 'snare', 0, 0.75, ['x . x x x . x x', 'x . x x x x x! .'], {
      light: ['x . x .'],
    }),
    struck('ticktock', 'Tick-Tock Clock', 'claves', 0, 0.5, ['x . x? . x . x? .'], {
      icon: 'clappers',
      light: ['x . x? .'],
    }),
    struck('clarinet', 'Clarinet', 'clarinet_stac', 63, 0.6, CLARINET_FILLS, {
      light: ['.', '. . . 3', '.', '. . . 2', '.', '. . . 1', '.', '. . 5 .'],
    }),
    struck('pizz', 'Plucked Strings', 'violin_pizz', 63, 0.5, ['. a+c . a+c . a+c . a+c'], {
      icon: 'violin',
      light: ['. a+c . a+c'],
    }),
    struck(
      'xylo',
      'Xylophone',
      'xylo',
      63,
      0.55,
      [
        '.',
        '.',
        '.',
        '.',
        "5 . 3 5 1' . 7 1'",
        "3' . 1' 6 5 . 3 .",
        "4 . 6 1' 7 . 2' 4'",
        "3' . 1' 5 1' . . .",
      ],
      {
        icon: 'marimba',
        light: ['.', '.', '.', '.', "5 . 1' .", "3' . 5 .", '4 . 7 .', "3' . 1' ."],
      },
    ),
    struck('trumpet', 'Toy Trumpet', 'trumpet_stac', 63, 0.6, ['. . . . r . r r', '.'], {
      light: ['. . r .', '.'],
    }),
    struck('ratchet', 'Wind-Up Key', 'shaker', 0, 0.5, ['x x x x . . . . . . . . . . . .', '.'], {
      icon: 'maracas',
      light: ['x x . .', '.'],
    }),
    struck('horse', 'Rocking Horse', 'cello_pizz', 39, 0.6, ['r . f . . r . f'], {
      icon: 'cello',
      light: ['r . . r'],
    }),
    held('kazoo', 'Kazoo', 'oboe_sus', 63, 0.4, ['c - - - - - - -', 'b - - - - - - -'], {
      icon: 'clarinet',
      light: ['c -', 'b -'],
    }),
    struck(
      'top',
      'Spinning Top',
      'flute_stac',
      75,
      0.5,
      ['.', '.', '.', '5 6 5 6 5 6 5 6 7 . . . . . . .'],
      {
        icon: 'flute',
        light: ['.', '.', '.', '5 6 5 .'],
      },
    ),
    struck('teddy', 'Teddy Bassoon', 'bassoon_stac', 39, 0.55, ['. . z . . . z .'], {
      light: ['. z . z'],
    }),
    struck('triangle', 'Triangle', 'triangle', 0, 0.4, ['. . . x . . . x'], {
      light: ['. . . x'],
    }),
    struck('blocks', 'Tumbling Blocks', 'tom_hi', 0, 0.55, ['.', '.', '.', '. . . . x x . .'], {
      icon: 'tom_toms',
      light: ['.', '.', '.', '. . x .'],
      with: [line('tom_lo', 0, 0.5, ['.', '.', '.', '. . . . . . x x'])],
    }),
    struck('bassdrum', 'Bass Drum', 'bass_drum', 0, 1, ['x . . . x . x .'], {
      light: ['x . x .'],
    }),
    struck('cymbal', 'Toy Cymbals', 'cymbal_crash', 0, 0.45, ['.', '.', '.', '. . . . x . . .'], {
      light: ['.', '.', '.', '. . x .'],
    }),
  ],

  lineup: [
    'bass',
    'toypiano',
    'musicbox',
    'drum',
    'ticktock',
    'clarinet',
    'pizz',
    'xylo',
    'trumpet',
    'ratchet',
    'horse',
    'kazoo',
    'top',
    'teddy',
    'triangle',
    'blocks',
    'bassdrum',
    'cymbal',
  ],

  // The last third: someone has wound the music box right up.
  finale: [
    line('glock', 75, 0.35, ['d c a c d c a c d c b c d c b c']),
    line('snare', 0, 0.35, ['x x x x! x x x x! x x x x! x x x! x!']),
    line('bass_drum', 0, 0.45, ['x . x . x . x x']),
  ],
  // The toy parade: every toy in the shop marching at once.
  frenzy: [
    line('trumpet_stac', 63, 0.55, ['r . r r o . f .']),
    line('glock', 75, 0.35, ['a b c d c b a b c d c b a b c d']),
    line('snare', 0, 0.4, ['x! x x x! x x x! x x! x x x! x x x! x']),
    line('bass_drum', 0, 0.8, ['x . . x x . . x']),
    line('piano', 63, 0.35, ['a+b+c . . a+b+c . . a+b+c .']),
  ],

  // A cosy shop of wood and shelves, soft and a little dark until the round opens it up; the toys' own drum and bells play the set pieces.
  room: TOY_SHOP_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      shimmer: 'bell_tree',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'cello_pizz',
      sustain: 'clarinet_sus',
      pad: 'violin_sus',
      lead: 'trumpet_stac',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
