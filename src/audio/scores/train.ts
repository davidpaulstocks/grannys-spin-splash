/**
 * On the Train: boom-chicka-boom in D mixolydian at 128 BPM. The snare
 * plays the train beat (every sixteenth brushed, with a push on two and
 * four, so it sounds like wheels), the guitar goes bass note, strum-strum,
 * bass note, strum-strum, and the bass rocks between root and fifth. The
 * tune is a clarinet playing like a harmonica, leaning on mixolydian's
 * flattened seventh (C natural), the note that makes a major key sound
 * like the open road, and the whole harmony drops to a C chord in bar five
 * to prove it. At the end of every fourth bar the whistle blows two notes
 * at once.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bass, guitar and clarinet first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { CARRIAGE_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The clarinet's tune, in scale degrees of D mixolydian (D E F# G A B C). */
const RAILROAD: Bars = [
  '5 . 5 6 7 . 6 5',
  '3 . 1 . 3 5 . .',
  "4 . 4 6 1' . 6 4",
  '5 . 3 . 1 . . .',
  "7 . 7 2' 4' . 2' 7",
  "6 . 4 . 6 1' . .",
  "5 . 6 7 1' . 7 5",
  '3 . 1 . 1 . . .',
];

export const TRAIN_SCORE: Score = {
  id: 'train',
  bpm: 128,
  tonic: 'D',
  mode: 'mixolydian',
  chords: ['D', 'D', 'G', 'D', 'C', 'G', 'D', 'D'],
  swing: 0,

  bed: [
    line('jazz_bass', 38, 0.28, ['r . f, .']),
    line('jazz_guitar', 50, 0.1, ['. a+c . a+c']),
    line('brush_snare', 0, 0.12, ['x? x? x x?']),
  ],

  seats: [
    struck('bass', 'Upright Bass', 'jazz_bass', 38, 0.9, ['r . . . f, . . .', 'r . . . f, . r t'], {
      light: ['r . f, .'],
      sprayFloor: 50,
    }),
    struck(
      'guitar',
      'Boom-Chicka Guitar',
      'jazz_guitar',
      50,
      0.65,
      ['r . a+b+c a+b+c f . a+b+c a+b+c'],
      {
        icon: 'acoustic_guitar',
        light: ['r . a+b+c .'],
      },
    ),
    struck('clarinet', 'Clarinet', 'clarinet_stac', 62, 0.85, RAILROAD, {
      light: [
        '5 . 7 .',
        '3 . 3 .',
        "4 . 1' .",
        '5 . 1 .',
        "7 . 4' .",
        '6 . 6 .',
        "5 . 1' .",
        '3 . 1 .',
      ],
      ornament: line('clarinet_stac', 74, 0.3, ['. . . . . . . c']),
    }),
    struck(
      'brushes',
      'Train Snare',
      'brush_snare',
      0,
      0.7,
      ['x x? x? x? x! x? x? x? x x? x? x? x! x? x x?'],
      {
        icon: 'snare_drum',
        light: ['x? x! x? x!'],
      },
    ),
    held(
      'whistle',
      'Train Whistle',
      'flute_sus',
      74,
      0.6,
      ['.', '.', '.', "3'+5' - - . 3'+5' - - -"],
      {
        icon: 'flute',
        light: ['.', '.', '.', "3'+5' - - -"],
      },
    ),
    struck('banjo', 'Banjo', 'harp', 50, 0.55, ['a c d a c d a c a c d a c d a c'], {
      icon: 'acoustic_guitar',
      light: ['a c d a'],
    }),
    struck('piano', 'Saloon-Car Piano', 'piano', 74, 0.45, ['. . d . . d . .', '. d . . d . . .'], {
      light: ['. d . .', '. . d .'],
    }),
    struck('piston', 'Piston Bassoon', 'bassoon_stac', 38, 0.55, ['r r? r r? r r? r r?'], {
      icon: 'bassoon',
      light: ['r . r .'],
    }),
    struck('clacks', 'Clickety-Clack', 'claves', 0, 0.5, ['x x . x x . . .'], {
      icon: 'clappers',
      light: ['x x . .'],
    }),
    struck('bell', 'Crossing Bell', 'glock', 74, 0.45, ['c . b . c . b .', '.'], {
      icon: 'glockenspiel',
      light: ['c . b .', '.'],
    }),
    struck('steam', 'Steam', 'cymbal_swell', 0, 0.45, ['x . . . . . . .', '.', '.', '.'], {
      icon: 'cymbal',
      light: ['x . . .', '.', '.', '.'],
    }),
    held('fiddle', 'Fiddle', 'violin_sus', 62, 0.5, ['a+c - - - - - b+c -'], {
      icon: 'violin',
      light: ['a+c -'],
    }),
    held(
      'horn',
      'Diesel Horn',
      'horn_sus',
      50,
      0.45,
      ['.', '.', '.', '.', '.', '.', 'r+f - - - . . . .', '.'],
      {
        icon: 'french_horn',
        light: ['.', '.', '.', '.', '.', '.', 'r - . .', '.'],
      },
    ),
    held('harmonium', 'Harmonium', 'organ', 50, 0.4, ['a - - - - - - -'], {
      icon: 'organ',
      light: ['a -'],
    }),
    struck('punch', 'Ticket Punch', 'rimshot', 0, 0.45, ['. . . . . . x .', '.'], {
      icon: 'snare_drum',
      light: ['. . . x', '.'],
    }),
    struck(
      'thump',
      'Suitcase Thump',
      'kick_soft',
      0,
      0.85,
      ['x . . . . . . .', 'x . . . . x . .'],
      {
        icon: 'bass_drum',
        light: ['x . . .'],
      },
    ),
    struck('spoons', 'Spoons', 'sidestick', 0, 0.45, ['x . x x . x x . x . x x . x x .'], {
      icon: 'clappers',
      light: ['x . x x'],
    }),
    struck('tuba', 'Tuba', 'tuba_stac', 38, 0.85, ['z . . . . . . .', '. . . . z . . .'], {
      light: ['z . . .', '. . z .'],
    }),
  ],

  lineup: [
    'bass',
    'guitar',
    'clarinet',
    'brushes',
    'whistle',
    'banjo',
    'piano',
    'piston',
    'clacks',
    'bell',
    'steam',
    'fiddle',
    'horn',
    'harmonium',
    'punch',
    'thump',
    'spoons',
    'tuba',
  ],

  // The last third: full steam.
  finale: [
    line('snare', 0, 0.35, ['x! x x x x! x x x x! x x x x! x x x']),
    line('clarinet_stac', 62, 0.4, ['a c d c a c d c']),
    line('bassoon_stac', 38, 0.4, ['r r r r r r r r']),
  ],
  // The express: the whistle held right through, the wheels speeding up under it.
  frenzy: [
    line('flute_sus', 74, 0.4, ["3'+5' - - - - - - -"], true),
    line('clarinet_stac', 62, 0.4, ["1 2 3 4 5 6 7 1' 7 6 5 4 3 2 1 ."]),
    line('trumpet_stac', 62, 0.5, ['r . r . f . f .']),
    line('snare', 0, 0.4, ['x! x x? x x! x x? x x! x x? x x! x x! x!']),
    line('kick', 0, 0.8, ['x . . x . . x . . x . . x . x .']),
    line('harp', 50, 0.35, ['a c d a c d a c a c d a c d a c']),
  ],

  // A narrow wooden carriage: a little reverb, a touch dark until the round opens it up; the band's own snare, bells and flute play the set pieces.
  room: CARRIAGE_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      shimmer: 'sleighbells',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'jazz_bass',
      lead: 'flute_stac',
    },
  },
};
