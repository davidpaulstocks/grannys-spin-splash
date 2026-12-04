/**
 * Wild West: a ragtime hoedown in E major at 144 BPM. The left hand goes
 * boom-chick (bass on one and three, guitar on two and four), the piano's
 * right hand plays the ragtime trick of landing just before the beat, the
 * fiddle saws a shuffle-bow (long, short-short), the banjo rolls and a wood
 * block gallops clip-clop underneath. The harmony goes round the circle
 * (E, C sharp minor, F sharp minor, B7), which is what makes a rag sound
 * like it is tumbling forward.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bass, honky-tonk piano and fiddle first (a root, a tune and its shadow).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { SALOON_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The piano rag, in scale degrees of E major: sixteenths that lean ahead of the beat. */
const RAG: Bars = [
  "3 . 5 1' . 5 3 . 5 . 1' 3' . 1' 5 .",
  "6 . 1' 3' . 1' 6 . 5 . 6 1' . 6 5 .",
  "2 . 4 6 . 4 2 . 4 . 6 1' . 6 4 .",
  "5 . 7 2' . 4' 2' . 7 . 5 . 2 . . .",
  "3 . 5 1' . 5 3 . 5 . 1' 3' . 5' 3' .",
  "4' . 1' 6 . 1' 4' . 3' . 1' 6 . 4 6 .",
  "2' . 6 4 . 6 2' . 7 . 5 2 . 5 7 .",
  "1' . . . 5 . 3 . 1 . . . . . . .",
];

export const SALOON_SCORE: Score = {
  id: 'saloon',
  bpm: 144,
  tonic: 'E',
  mode: 'major',
  chords: ['E', 'C#m', 'F#m', 'B7', 'E', 'A', 'F#m B7', 'E'],
  swing: 0,

  bed: [
    line('jazz_bass', 40, 0.3, ['r . . .']),
    line('jazz_guitar', 52, 0.12, ['. a+c . a+c']),
    line('claves', 0, 0.12, ['x . x x']),
  ],

  seats: [
    struck(
      'bass',
      'Upright Bass',
      'jazz_bass',
      40,
      0.9,
      ['r . f, . r . f, .', 'r . f, . r t f, .'],
      {
        light: ['r . f, .'],
        sprayFloor: 52,
      },
    ),
    struck('piano', 'Honky-Tonk Piano', 'piano', 64, 0.85, RAG, {
      light: ['3 5', "6 1'", '2 4', '5 7', '3 5', "4' 1'", "2' 7", "1' 1"],
      ornament: line('piano', 76, 0.3, ['. . . . . . d .']),
    }),
    struck('fiddle', 'Fiddle', 'violin_spic', 64, 0.7, ['a . a a c . c c d . d d c . c c'], {
      light: ['a . c .'],
    }),
    struck('block', 'Clip-Clop Block', 'claves', 0, 0.6, ['x . x x x . x x x . x x x . x x'], {
      icon: 'clappers',
      light: ['x . x x'],
    }),
    struck('guitar', 'Guitar', 'jazz_guitar', 52, 0.6, ['. . a+b+c . . . a+b+c .'], {
      icon: 'acoustic_guitar',
      light: ['. a+c . a+c'],
    }),
    struck('banjo', 'Banjo', 'harp', 52, 0.55, ['a b d a b d a b a b d a b d a b'], {
      icon: 'acoustic_guitar',
      light: ['a b d a'],
    }),
    struck(
      'washboard',
      'Washboard',
      'shaker',
      0,
      0.5,
      ['x x? x! x? x x? x! x? x x? x! x? x x? x! x?'],
      {
        icon: 'pots',
        light: ['x . x! .'],
      },
    ),
    struck('snare', 'Snare Drum', 'snare', 0, 0.7, ['. . x . . . x x'], {
      light: ['. x . x'],
    }),
    struck('jug', 'Jug', 'tuba_stac', 40, 0.9, ['z . . . . . z .', 'z . . . f . . .'], {
      icon: 'tuba',
      light: ['z . . .'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.45, ['. . x . . x x .'], {
      light: ['. x . x'],
    }),
    struck('tackpiano', 'Tack Piano', 'piano', 76, 0.4, ['d . . d . . d . d . . d . . d .'], {
      light: ['d . . .'],
    }),
    struck(
      'clarinet',
      'Clarinet',
      'clarinet_stac',
      64,
      0.5,
      ['. c . d . c . a', '. a . c . d . c'],
      {
        light: ['. c . a'],
      },
    ),
    held('harmonica', 'Harmonica', 'oboe_sus', 64, 0.45, ['c - - - d - c -', 'b - - - - - . .'], {
      icon: 'clarinet',
      light: ['c - - -', 'b - . .'],
    }),
    held('trombone', 'Trombone', 'trombone_sus', 40, 0.5, ['r - - - - - f -', 'r - - - . . . .'], {
      light: ['r -'],
    }),
    struck('bassdrum', 'Bass Drum', 'bass_drum', 0, 1, ['x . . . x . . x'], {
      light: ['x . x .'],
    }),
    struck(
      'whistle',
      'Whistle',
      'flute_stac',
      76,
      0.5,
      ['.', '.', '.', ". . . . 5 7 2' .", '.', '.', '.', ". . 1' 3' 5' . . ."],
      {
        icon: 'flute',
        light: ['.', '.', '.', '. . 5 .'],
      },
    ),
    struck('spurs', 'Jingling Spurs', 'sleighbells', 0, 0.35, ['. . . . x . . .'], {
      icon: 'tambourine',
      light: ['. . x .'],
    }),
    struck(
      'cymbal',
      'Cymbal',
      'cymbal_crash',
      0,
      0.45,
      ['x . . . . . . .', '.', '.', '. . . . . . . x'],
      {
        light: ['x . . .', '.', '.', '.'],
      },
    ),
  ],

  lineup: [
    'bass',
    'piano',
    'fiddle',
    'block',
    'guitar',
    'banjo',
    'washboard',
    'snare',
    'jug',
    'tambourine',
    'tackpiano',
    'clarinet',
    'harmonica',
    'trombone',
    'bassdrum',
    'whistle',
    'spurs',
    'cymbal',
  ],

  // The last third: the fiddle doubles its bow and the horses break into a gallop.
  finale: [
    line('violin_spic', 64, 0.4, ['a c d c a c d c a c d c a c d c']),
    line('claves', 0, 0.35, ['x x x . x x x . x x x . x x x x']),
    line('bass_drum', 0, 0.45, ['x x . x x x . x']),
  ],
  // The whole saloon: piano runs, a bugle charge and everyone stamping on the boards.
  frenzy: [
    line('piano', 64, 0.45, ["1 2 3 4 5 6 7 1' 2' 3' 4' 5' 4' 3' 2' 1'"]),
    line('trumpet_stac', 64, 0.55, ['r . t . f . o .', 'o . f . o o o .']),
    line('snare', 0, 0.4, ['x x x! x x x x! x x x x! x x x! x x!']),
    line('bass_drum', 0, 0.8, ['x . x . x . x .']),
    line('tambourine', 0, 0.35, ['x x x x x x x x']),
  ],

  // A wooden barroom, dry and close, bright from the start; the saloon's own snare, bells and bass drum play the set pieces.
  room: SALOON_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      shimmer: 'sleighbells',
      ting: 'tambourine',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      pad: 'violin_sus',
      lead: 'flute_stac',
      pluck: 'harp',
    },
  },
};
