/**
 * Antarctica: sparse and glittering, in B major at 80 BPM. The chords are
 * left open on purpose (suspended seconds and fourths, major sevenths), so
 * the harmony never quite closes: cold air and a long way to the horizon.
 * A bassoon waddles underneath like a penguin (root, fifth, root, fifth,
 * and a little hop), a vibraphone lets single chords ring, and a piccolo
 * tune falls in short phrases with silence between them, like snow. One
 * flute note is held through every chord: the wind.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bassoon, vibraphone and piccolo first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { GLACIER_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The piccolo's tune, in scale degrees of B major: short falls with space after each. */
const SNOWFALL: Bars = [
  "5 . . 2' 1' . . .",
  "3' . . 1' 6 . . .",
  "3' . 1' 6 4 . . .",
  "5 . . . 1' 2' . .",
  "5 . . 2' 3' . 5' .",
  "4' . 3' 1' 6 . . .",
  "5 . 1' . 2' . 5 .",
  "3' . . . 1' . . .",
];

export const ANTARCTICA_SCORE: Score = {
  id: 'antarctica',
  bpm: 80,
  tonic: 'B',
  mode: 'major',
  chords: ['Bsus2', 'G#m7', 'Emaj7', 'F#sus4', 'Bsus2', 'Emaj7', 'F#sus4', 'B'],
  swing: 0,
  // Levelled against the Garden's band by offline render (docs/BANDS.md).
  trim: 1.1,

  bed: [
    line('flute_sus', 71, 0.1, ['5 - - -'], true),
    line('bassoon_stac', 47, 0.24, ['z . . .']),
    line('triangle', 0, 0.08, ['. . . x?']),
  ],

  seats: [
    struck(
      'bassoon',
      'Waddling Bassoon',
      'bassoon_stac',
      35,
      0.9,
      ['z . f . z . f f', 'z . f . z f . .'],
      {
        light: ['z . f .'],
        sprayFloor: 47,
      },
    ),
    struck('vibes', 'Vibraphone', 'vibes', 59, 0.75, ['a+c . . . . . . .', '. . . . b+c . . .'], {
      light: ['a+c . . .', '. . b+c .'],
    }),
    struck('piccolo', 'Piccolo', 'flute_stac', 71, 0.8, SNOWFALL, {
      icon: 'flute',
      light: [
        "5 . 1' .",
        "3' . 6 .",
        "3' . 4 .",
        "5 . 1' .",
        "5 . 3' .",
        "4' . 6 .",
        "5 . 2' .",
        "3' . 1' .",
      ],
      ornament: line('glock', 83, 0.22, ['. . . . . . . a']),
    }),
    struck('timpani', 'Distant Drum', 'timpani', 35, 0.7, ['r . . . . . . .', '. . . . . . r? .'], {
      icon: 'bass_drum',
      light: ['r . . .', '.'],
    }),
    struck(
      'glock',
      'Ice Crystals',
      'glock',
      76,
      0.5,
      ['. . . . . . c . . . . . . . d .', '. . a . . . . . . . . . c . . .'],
      {
        icon: 'glockenspiel',
        light: ['. . c .', '. a . .'],
      },
    ),
    held('strings', 'Frozen Strings', 'violin_sus', 59, 0.45, ['a+c - - - - - - -'], {
      icon: 'violin',
      light: ['a -'],
    }),
    struck('harp', 'Harp', 'harp', 47, 0.55, ["r . f . t' . o ."], {
      light: ['r . o .'],
    }),
    held('wind', 'Wind Flute', 'flute_sus', 71, 0.4, ['5 - - - - - - -'], {
      icon: 'flute',
      light: ['5 -'],
    }),
    held('cello', 'Cello', 'cello_sus', 35, 0.55, ['r - - - f - - -'], {
      light: ['r -'],
    }),
    held('horn', 'Far-Off Horn', 'horn_sus', 59, 0.45, ['.', '.', '.', '5, - - - 1 - - -'], {
      light: ['.', '.', '.', '5, - 1 -'],
    }),
    struck('sleigh', 'Sleigh Bells', 'sleighbells', 0, 0.35, ['. . x? . . . x? .'], {
      icon: 'tambourine',
      light: ['. x? . x?'],
    }),
    struck('iceblocks', 'Ice Blocks', 'marimba', 59, 0.5, ['a . . . c . b .', '.'], {
      icon: 'marimba',
      light: ['a . c .', '.'],
    }),
    struck('piano', 'Piano', 'piano', 71, 0.4, ['. . . . . . d .', '.'], {
      light: ['. . . d', '.'],
    }),
    struck('seal', 'Seal Clarinet', 'clarinet_stac', 47, 0.5, ['. . . . . . r r', '.'], {
      icon: 'clarinet',
      light: ['. . . r', '.'],
    }),
    struck('triangle', 'Triangle', 'triangle', 0, 0.35, ['. . . x'], {
      light: ['. . . x'],
    }),
    held('aurora', 'Aurora Organ', 'organ', 59, 0.35, ['b - - - - - - -', 'c - - - - - - -'], {
      icon: 'organ',
      light: ['b -', 'c -'],
    }),
    struck('steps', 'Snow Steps', 'brush_snare', 0, 0.45, ['x? . x? . x? . x? .'], {
      icon: 'snare_drum',
      light: ['x? . x? .'],
    }),
    struck('walrus', 'Walrus Tuba', 'tuba_stac', 35, 0.8, ['z . . . . . z? .'], {
      icon: 'tuba',
      light: ['z . . .'],
    }),
  ],

  lineup: [
    'bassoon',
    'vibes',
    'piccolo',
    'timpani',
    'glock',
    'strings',
    'harp',
    'wind',
    'cello',
    'horn',
    'sleigh',
    'iceblocks',
    'piano',
    'seal',
    'triangle',
    'aurora',
    'steps',
    'walrus',
  ],

  // The last third: the light starts to shimmer.
  finale: [
    line('glock', 76, 0.3, ['a . c . b . c .', 'd . c . b . a .']),
    line('vibes', 59, 0.35, ['a+c . a+c . a+c . a+c .']),
    line('timpani', 35, 0.4, ['r . . . r . r .']),
  ],
  // The aurora: the strings open the whole chord and the piccolo runs up the sky.
  frenzy: [
    line('violin_sus', 71, 0.4, ['a+b+c - - - - - - -'], true),
    line('glock', 76, 0.34, ['c d c a c d c a c d c b c d c b']),
    line('horn_sus', 59, 0.4, ['c - - - d - - -'], true),
    line('flute_stac', 71, 0.36, ["5 6 7 1' 2' 3' 2' 1' 7 6 5 6 7 1' 2' 3'"]),
    line('bass_drum', 0, 0.6, ['x . . . x . . x?']),
    line('timpani', 35, 0.5, ['r . . r . r r .']),
  ],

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
