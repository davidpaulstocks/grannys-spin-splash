/**
 * Mountains — an alpine band in D major at 118 BPM, a yodelling polka across
 * the pastures. The tuba goes oom, a clarinet goes pah, cowbells clonk on the
 * way, and the tune is an accordion (the orchestra's organ, bellowing) that
 * leaps up each bar's chord round an eight-bar form (D, G, D, A, D, G, A, D).
 * A long alpine horn calls from one peak to the next. A yodelling flute,
 * trumpet, zither, folk violin, clogs and the rest of the village fill the
 * valley. Eighteen musicians for the eighteen spinners of the Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite), so
 * the band costs no download.
 *
 * Line-up: tuba, pah clarinet and accordion first (a root, a harmony and a
 * tune), then the cowbells and the alpine horn, so five already sound like a
 * mountain meadow.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { MEADOW_ROOM } from './rooms';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/** The accordion's tune: scale degrees of D major, shaped to each bar's chord (D, G, D, A, D, G, A, D). */
const ALPINE_TUNE: Bars = [
  "1 - 3 5 1' - 5 3",
  "4 - 6 1' 4' - 1' 6",
  "1 - 3 5 1' - 3' 1'",
  "5 - 7 - 2' - 7 5",
  "1 - 3 5 1' - 5 3",
  "6 - 4 6 1' - 4' -",
  "7 - 5 - 2' - 7 -",
  "1' - 5 - 3 - 1 -",
];

/** The tune with only its landing notes: what the accordion plays while its spinner is still slow. */
const ALPINE_LIGHT: Bars = ["1 1'", "4 4'", "1 3'", "5 2'", "1 1'", "6 4'", "7 2'", "1' 1"];

export const MOUNTAINS_SCORE: Score = {
  id: 'mountains',
  bpm: 118,
  tonic: 'D',
  mode: 'major',
  chords: ['D', 'G', 'D', 'A', 'D', 'G', 'A', 'D'],
  swing: 0,
  // Levelled against the other bands by the offline render (docs/BANDS.md).
  trim: 1.12,

  bed: [
    line('organ', 50, 0.12, ['a+c - a+c -'], true),
    line('tuba_stac', 38, 0.3, ['z . . .']),
    line('sleighbells', 0, 0.12, ['. x? . x?']),
  ],

  seats: [
    // ── The opening trio and the oom-pah: a root, a harmony, a tune ──────
    struck('tuba', 'Alpine Tuba', 'tuba_stac', 38, 1.1, ['z . . . z . . z'], {
      light: ['z . . .'],
      ornament: line('bassoon_stac', 38, 0.4, ['. . f . . . f .']),
      sprayFloor: 38,
    }),
    struck('clarinet', 'Pah Clarinet', 'clarinet_stac', 58, 0.65, ['. . b+c . . . b+c .'], {
      icon: 'clarinet',
      light: ['. . . . . . b+c .'],
    }),
    held('accordion', 'Accordion', 'organ', 53, 0.9, ALPINE_TUNE, {
      light: ALPINE_LIGHT,
      ornament: line('flute_stac', 65, 0.3, ALPINE_TUNE),
    }),
    struck('cowbells', 'Cowbells', 'cowbell', 0, 0.7, ['x . x . . . x .'], {
      light: ['x . . .'],
    }),
    held('horn', 'Alpine Horn', 'horn_sus', 50, 0.7, ['r - - - - - - -', 'f - - - o - - -'], {
      icon: 'french_horn',
      light: ['r -', 'f -'],
    }),

    // ── The village fills the valley ─────────────────────────────────────
    struck(
      'yodel',
      'Yodelling Flute',
      'flute_stac',
      72,
      0.5,
      ['. . . . . a c b', '. . . . . c b a'],
      {
        icon: 'flute',
        light: ['. . . . . a . .'],
      },
    ),
    struck(
      'trumpet',
      'Cowherd Trumpet',
      'trumpet_stac',
      60,
      0.55,
      ['r . . r f . . .', 'o . . f r . . .'],
      {
        icon: 'trumpet',
        light: ['r . . . . . . .'],
      },
    ),
    held('trombone', 'Slide Trombone', 'trombone_sus', 46, 0.5, ['z - - - f - - -'], {
      icon: 'trombone',
      light: ['z -'],
    }),
    struck('zither', 'Zither', 'harp', 55, 0.5, ['r f o f r f o f'], {
      icon: 'harp',
      light: ['r . o .'],
    }),
    held('violin', 'Folk Violin', 'violin_sus', 62, 0.45, ['c - - - b - - -'], {
      icon: 'violin',
      light: ['c -'],
    }),
    struck('snare', 'Snare Drum', 'snare', 0, 0.6, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('bassdrum', 'Oom Drum', 'bass_drum', 0, 0.8, ['x . . . x . . .'], {
      light: ['x . . .'],
    }),
    struck('triangle', 'Chalet Triangle', 'triangle', 0, 0.4, ['. x . x . x . x'], {
      light: ['. x . .'],
    }),
    struck('sleigh', 'Sleigh Bells', 'sleighbells', 0, 0.4, ['x? x? x? x?'], {
      icon: 'tambourine',
      light: ['x . . .'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.4, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck('bells', 'Church Bells', 'glock', 77, 0.5, ['d . . . . . c .', '. . . . d . . .'], {
      light: ['d . . . . . . .'],
    }),
    struck('clogs', 'Wooden Clogs', 'claves', 0, 0.5, ['x . x x . x . .'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
    struck('bassoon', 'Bassoon', 'bassoon_stac', 38, 0.55, ['r . . r . . f .'], {
      light: ['r . . .'],
    }),
  ],

  lineup: [
    'tuba',
    'clarinet',
    'accordion',
    'cowbells',
    'horn',
    'yodel',
    'trumpet',
    'trombone',
    'zither',
    'violin',
    'snare',
    'bassdrum',
    'triangle',
    'sleigh',
    'tambourine',
    'bells',
    'clogs',
    'bassoon',
  ],

  // The last third: spiccato fiddles, the oom drum and tambourine whirl the polka faster.
  finale: drivingFinale(67, 38),
  frenzy: tuttiFrenzy(60, 72, 38),

  // A mountain meadow, wide open, with a clean echo off the peaks; the band's own bells, snare and horns play the set pieces.
  room: MEADOW_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      shimmer: 'sleighbells',
      ting: 'cowbell',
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
