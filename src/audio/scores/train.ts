/**
 * On the Train — a chugging shuffle band in G major at 126 BPM, the rhythm of
 * wheels on the rails. Brushes chug on the snare, a bass goes boom-chick, a
 * strummed guitar rides along, and the tune is a clarinet that sings up and
 * down each bar's chord round an eight-bar form (G, G, C, G, G, C, D7, G). A
 * piccolo whistle toots now and then. A banjo, piano, piston kick, a crossing
 * bell and the rest of the carriage join the ride. Eighteen musicians for the
 * eighteen spinners of the Grand Concert. A band cannot change tempo, so the
 * whole ride keeps one steady speed.
 *
 * Written only for instruments already recorded (the jazz combo and the
 * orchestra), so the band costs no download. A shuffle keeps to eighth notes:
 * only off-beat eighths are delayed.
 *
 * Line-up: bass, strummed guitar and clarinet first (a root, a harmony and a
 * tune), then the chugging brushes and the whistle, so five already sound like
 * a train.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { CARRIAGE_ROOM } from './rooms';
import { held, line, struck, tuttiFrenzy } from './shared';

/** Triplet swing: a shuffle, the off-beat eighth two-thirds of the way through the beat. */
const SHUFFLE_SWING = 1 / 6;

/** The clarinet's tune: scale degrees of G major, shaped to each bar's chord (G, G, C, G, G, C, D7, G). */
const RAIL_TUNE: Bars = [
  "5 - 5 3 5 - 1' -",
  "3 - 5 - 1' - 3' -",
  "4 - 6 - 1' - 6 -",
  "5 - 3 5 1' - 5 3",
  "3 - 5 - 1' - 3' -",
  "6 - 4 6 1' - 4' -",
  "5 - 7 - 2' - 4' 2'",
  "1' - 5 - 3 - 1 -",
];

/** The tune with only its landing notes: what the clarinet plays while its spinner is still slow. */
const RAIL_LIGHT: Bars = ["5 1'", "3 3'", "4 1'", '5 3', "3 3'", "6 4'", "5 2'", "1' 1"];

export const TRAIN_SCORE: Score = {
  id: 'train',
  bpm: 126,
  tonic: 'G',
  mode: 'major',
  chords: ['G', 'G', 'C', 'G', 'G', 'C', 'D7', 'G'],
  swing: SHUFFLE_SWING,

  bed: [
    line('jazz_bass', 31, 0.3, ['r . . .']),
    line('brush_snare', 0, 0.14, ['x? x? x? x?']),
    line('jazz_guitar', 52, 0.1, ['a+c . . .']),
  ],

  seats: [
    // ── The opening trio and the chug: a root, a harmony, a tune ─────────
    struck('bass', 'Boom-Chick Bass', 'jazz_bass', 31, 0.9, ['r . f . r . f .'], {
      light: ['r . . .'],
      sprayFloor: 43,
    }),
    struck('guitar', 'Strummed Guitar', 'jazz_guitar', 52, 0.6, ['z . a+c . f . a+c .'], {
      icon: 'acoustic_guitar',
      light: ['z . . . f . . .'],
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 55, 0.85, RAIL_TUNE, {
      light: RAIL_LIGHT,
      ornament: line('clarinet_stac', 67, 0.3, ['. . . . . . c .']),
    }),
    struck('brushes', 'Chugging Brushes', 'brush_snare', 0, 0.75, ['x x? x x? x x? x x?'], {
      icon: 'snare_drum',
      light: ['x . x .'],
      with: [line('brush_swirl', 0, 0.3, ['x . x .'])],
    }),
    held('whistle', 'Train Whistle', 'flute_sus', 72, 0.6, ['. . . . . . . .', '. . . . c . c -'], {
      icon: 'flute',
      light: ['. . . .', '. . c .'],
    }),

    // ── The carriage joins in ────────────────────────────────────────────
    struck('banjo', 'Banjo', 'jazz_guitar', 60, 0.5, ['r f o f r f o f'], {
      icon: 'acoustic_guitar',
      light: ['r . o . r . o .'],
    }),
    struck('piano', 'Carriage Piano', 'piano', 48, 0.5, ['. a+c . a+c . a+c . a+c'], {
      light: ['. . . a+c . . . a+c'],
    }),
    struck('piston', 'Piston Kick', 'bass_drum', 0, 0.8, ['x . x . x . x .'], {
      light: ['x . . .'],
    }),
    struck('clacks', 'Rail Clacks', 'claves', 0, 0.5, ['x . . x . . x .'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
    struck('crossing', 'Crossing Bell', 'cowbell', 0, 0.45, ['x . x . . . . .'], {
      light: ['x . . .'],
    }),
    struck('steam', 'Steam Shaker', 'shaker', 0, 0.45, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    held('horn', 'Steam Horn', 'trombone_sus', 43, 0.45, ['z - - - f - - -'], {
      icon: 'trombone',
      light: ['z -'],
    }),
    struck('tuba', 'Coal Tuba', 'tuba_stac', 31, 0.8, ['z . . . f . . .'], {
      light: ['z . . .'],
    }),
    held('fiddle', 'Fiddle', 'violin_sus', 62, 0.45, ['c - - - b - - -'], {
      icon: 'violin',
      light: ['c -'],
    }),
    held('organ', 'Reed Organ', 'organ', 50, 0.4, ['a+b+c - - -'], {
      light: ['a+c -'],
    }),
    struck('snare', 'Snare Drum', 'snare', 0, 0.6, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.4, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck(
      'cymbal',
      'Station Crash',
      'cymbal_crash',
      0,
      0.45,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        icon: 'cymbal',
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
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
    'crossing',
    'steam',
    'horn',
    'tuba',
    'fiddle',
    'organ',
    'snare',
    'tambourine',
    'cymbal',
  ],

  // The last third: the brushes and the piston pour on eighths and the guitar runs the chord.
  finale: [
    line('brush_snare', 0, 0.45, ['x x? x x? x x? x x?']),
    line('bass_drum', 0, 0.5, ['x . x . x . x .']),
    line('jazz_guitar', 55, 0.35, ['a c b c a c b c']),
  ],
  frenzy: tuttiFrenzy(60, 72, 36),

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
