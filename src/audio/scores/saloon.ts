/**
 * Wild West — a saloon hoedown in E major at 144 BPM, brisk and stomping. A
 * honky-tonk piano plays the boom-chick, an upright bass walks under it, a
 * wood block clip-clops like a horse at a trot, and the tune is a fiddle reel
 * that skips up each bar's chord round an eight-bar form (E, A, E, B7, E, A,
 * B7, E). A strummed guitar, a banjo, tambourine and spurs, a whistle and the
 * rest of the bar fill the room. Eighteen musicians for the eighteen spinners
 * of the Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite and
 * the jazz combo), so the band costs no download.
 *
 * Line-up: bass, honky-tonk piano and fiddle first (a root, a harmony and a
 * tune), then the clip-clop block and the guitar, so five already sound like
 * a saloon.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { SALOON_ROOM } from './rooms';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/** The fiddle's reel: scale degrees of E major, shaped to each bar's chord (E, A, E, B7, E, A, B7, E). */
const REEL: Bars = [
  "3 5 1' 5 3 5 1' -",
  "1' 6 4 6 1' 6 4 -",
  "3 5 1' 5 3 1 3 -",
  "5 7 2' 4' 2' 7 5 -",
  "3 5 1' 5 3 5 1' -",
  "1' 6 4 6 1' 3' 1' -",
  "2' 7 5 7 2' 7 5 -",
  "1' - 5 3 1 - . .",
];

/** The reel with only its landing notes: what the fiddle plays while its spinner is still slow. */
const REEL_LIGHT: Bars = ["3 1'", "1' 4", '3 1', "5 2'", "3 1'", "1' 4", "2' 5", "1' 1"];

export const SALOON_SCORE: Score = {
  id: 'saloon',
  bpm: 144,
  tonic: 'E',
  mode: 'major',
  chords: ['E', 'A', 'E', 'B7', 'E', 'A', 'B7', 'E'],
  swing: 0,

  bed: [
    line('piano', 52, 0.14, ['a+c . . .']),
    line('bass_pizz', 28, 0.3, ['z . . .']),
    line('claves', 0, 0.12, ['. x? . x?']),
  ],

  seats: [
    // ── The opening trio and the trot: a root, a harmony, a tune ─────────
    struck('bass', 'Upright Bass', 'bass_pizz', 28, 1.0, ['z . f . z . f .'], {
      light: ['z . . .'],
      ornament: line('cello_pizz', 40, 0.4, ['. . o . . . o .']),
      sprayFloor: 40,
    }),
    struck('piano', 'Honky-Tonk Piano', 'piano', 40, 0.7, ['z . a+c . z . a+c .'], {
      light: ['z . . . z . . .'],
      ornament: line('piano', 64, 0.3, ['. c . . . c . .']),
    }),
    held('fiddle', 'Fiddle', 'violin_sus', 62, 0.85, REEL, {
      light: REEL_LIGHT,
      ornament: line('violin_pizz', 55, 0.4, ['a . c . b . c .']),
    }),
    struck('block', 'Clip-Clop Block', 'claves', 0, 0.8, ['x . x . x . x x'], {
      icon: 'clappers',
      light: ['x . x .'],
    }),
    struck('guitar', 'Strummed Guitar', 'jazz_guitar', 52, 0.55, ['z . a+c . f . a+c .'], {
      icon: 'acoustic_guitar',
      light: ['z . . . f . . .'],
    }),

    // ── The rest of the bar ──────────────────────────────────────────────
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.5, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck('banjo', 'Banjo', 'jazz_guitar', 60, 0.5, ['r f o f r f o f'], {
      icon: 'acoustic_guitar',
      light: ['r . o . r . o .'],
    }),
    struck('snare', 'Snare Drum', 'snare', 0, 0.7, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    held(
      'whistle',
      'Lonesome Whistle',
      'flute_sus',
      72,
      0.5,
      ['. . . . . . . .', 'c - - - b - - -'],
      {
        icon: 'flute',
        light: ['. .', 'c -'],
      },
    ),
    held('trombone', 'Slide Trombone', 'trombone_sus', 46, 0.5, ['z - - - f - - -'], {
      light: ['z -'],
    }),
    struck('washboard', 'Washboard', 'shaker', 0, 0.45, ['x x? x x? x x? x x?'], {
      icon: 'pots',
      light: ['x . x .'],
    }),
    struck('bassdrum', 'Kick Drum', 'bass_drum', 0, 0.9, ['x . x . x . x .'], {
      light: ['x . . .'],
    }),
    held(
      'clarinet',
      'Harmony Reed',
      'clarinet_sus',
      55,
      0.5,
      ['. . . . t - f -', '. . t - f - o -'],
      {
        icon: 'clarinet',
        light: ['. . . . t - - -'],
      },
    ),
    struck('spurs', 'Jingling Spurs', 'sleighbells', 0, 0.4, ['x? x? x? x?'], {
      icon: 'tambourine',
      light: ['x . . .'],
    }),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.45, ['. . . . x . . .'], {
      light: ['. . . . x . . .'],
    }),
    held('secondfiddle', 'Second Fiddle', 'violin_sus', 55, 0.45, ['b - - - c - - -'], {
      icon: 'violin',
      light: ['b -'],
    }),
    struck('chimes', 'Piano Plink', 'glock', 77, 0.4, ['. . . . d . c .', '. . . . . . . .'], {
      icon: 'piano',
      light: ['. . . . d . . .'],
    }),
    struck(
      'cymbal',
      'Cymbal',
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
    'bass',
    'piano',
    'fiddle',
    'block',
    'guitar',
    'tambourine',
    'banjo',
    'snare',
    'whistle',
    'trombone',
    'washboard',
    'bassdrum',
    'clarinet',
    'spurs',
    'cowbell',
    'secondfiddle',
    'chimes',
    'cymbal',
  ],

  // The last third: spiccato fiddles, kettle and tambourine drive the dance on.
  finale: drivingFinale(67, 40),
  frenzy: tuttiFrenzy(60, 72, 40),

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
