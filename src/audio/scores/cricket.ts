/**
 * Cricket Pitch — a village brass band in E-flat major at 120 BPM, a gentle
 * march across the green. The tuba goes oom, the baritone goes pah, a snare
 * taps out the step, and the tune is a cornet (the orchestra's trumpet) that
 * strolls up each bar's chord round an eight-bar form (E-flat, A-flat,
 * E-flat, B-flat, E-flat, A-flat, B-flat, home). Tenor horns warm the middle,
 * a glockenspiel rings the boundary bell, and trombone, clarinet, piccolo,
 * kettle drum and the rest of the village fall in behind. Eighteen musicians
 * for the eighteen spinners of the Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite), so
 * the band costs no download.
 *
 * Line-up: tuba, village clarinet and cornet first (a root, a harmony and a tune),
 * then the snare and the glockenspiel, so five already sound like a brass band.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { PAVILION_ROOM } from './rooms';
import { held, line, struck, tuttiFrenzy } from './shared';

/** The cornet's march: scale degrees of E-flat major, shaped to each bar's chord (Eb, Ab, Eb, Bb, Eb, Ab, Bb, Eb). */
const MARCH_TUNE: Bars = [
  "3 . 3 5 1' . 5 .",
  "4 . 6 1' 6 . 4 .",
  "3 . 3 5 1' . 5 3",
  "5 . 7 2' 7 . 5 .",
  "1' . 5 . 3 . 5 .",
  "4 . 6 1' 6 . 1' 4'",
  "5 . 7 2' 4' . 2' 7",
  "1' . 5 . 3 . 1 .",
];

/** The march with only its landing notes: what the cornet plays while its spinner is still slow. */
const MARCH_LIGHT: Bars = [
  "3 . . . 1' . . .",
  '4 . . . 6 . . .',
  "3 . . . 1' . . .",
  '5 . . . 7 . . .',
  "1' . . . 3 . . .",
  '4 . . . 6 . . .',
  "5 . . . 4' . . .",
  "1' . . . 1 . . .",
];

export const CRICKET_SCORE: Score = {
  id: 'cricket',
  bpm: 120,
  tonic: 'Eb',
  mode: 'major',
  chords: ['Eb', 'Ab', 'Eb', 'Bb', 'Eb', 'Ab', 'Bb', 'Eb'],
  swing: 0,
  // Levelled against the other bands by the offline render (docs/BANDS.md).
  trim: 1.15,

  bed: [
    line('horn_sus', 51, 0.14, ['a+c - a+c -'], true),
    line('tuba_stac', 27, 0.3, ['z . . .']),
    line('tambourine', 0, 0.12, ['. x? . x?']),
  ],

  seats: [
    // ── The opening trio and the step: a root, a harmony, a tune ─────────
    struck('tuba', 'Tuba', 'tuba_stac', 27, 1.1, ['z . f . z . f f'], {
      light: ['z . . .'],
      ornament: line('bassoon_stac', 39, 0.4, ['. . f . . . f .']),
      sprayFloor: 39,
    }),
    held('tenor', 'Tenor Horn', 'horn_sus', 51, 0.6, ['a+c - - - b+c - - -'], {
      icon: 'french_horn',
      light: ['a -'],
    }),
    struck('cornet', 'Cornet', 'trumpet_stac', 60, 0.9, MARCH_TUNE, {
      light: MARCH_LIGHT,
      ornament: line('trumpet_stac', 72, 0.3, ['. . . . c . . .']),
    }),
    struck('snare', 'Snare Drum', 'snare', 0, 0.8, ['x . x? x? x . x .'], {
      light: ['x . x .'],
    }),
    struck('glock', 'Boundary Bell', 'glock', 77, 0.55, ['d . c . b . a .', '. . . . d . . .'], {
      light: ['d . . . . . . .'],
    }),

    // ── The village falls in behind ──────────────────────────────────────
    struck('cornet2', 'Second Cornet', 'trumpet_stac', 55, 0.5, ['. . . . b . c .'], {
      icon: 'trumpet',
      light: ['. . . . b . . .'],
    }),
    held('trombone', 'Trombone', 'trombone_sus', 46, 0.5, ['z - - - f - - -'], {
      light: ['z -'],
    }),
    struck('baritone', 'Baritone', 'trombone_stac', 51, 0.55, ['. a+c . a+c . a+c . a+c'], {
      icon: 'euphonium',
      light: ['. . . a+c . . . a+c'],
    }),
    struck('bassdrum', 'Bass Drum', 'bass_drum', 0, 0.9, ['x . . . x . . .'], {
      light: ['x . . .'],
    }),
    struck(
      'cymbals',
      'Clashing Cymbals',
      'cymbal_crash',
      0,
      0.5,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        icon: 'cymbal',
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
    struck('triangle', 'Triangle', 'triangle', 0, 0.4, ['. x . x . x . x'], {
      light: ['. x . .'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.4, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck('clarinet', 'Village Clarinet', 'clarinet_stac', 58, 0.5, ['. b+c . b+c . b+c . b+c'], {
      icon: 'clarinet',
      light: ['. . . b+c . . . b+c'],
    }),
    struck('piccolo', 'Piccolo', 'flute_stac', 72, 0.45, ['. . . . . a c b', '. . . . . c b a'], {
      icon: 'flute',
      light: ['. . . . . a . .'],
    }),
    struck('kettle', 'Kettle Drum', 'timpani', 39, 0.8, ['r . . . r . f .', 'r . . . . . r r'], {
      icon: 'bass_drum',
      light: ['r . . .'],
    }),
    struck('pavilionbell', 'Pavilion Bell', 'cowbell', 0, 0.45, ['x . . . . . . .'], {
      light: ['x . . .'],
    }),
    struck('batball', 'Bat & Ball', 'claves', 0, 0.5, ['x . . x . . x .'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
    struck(
      'scoreboard',
      'Scoreboard Xylophone',
      'xylo',
      72,
      0.45,
      ['. . . . c . b .', '. . . . b . a .'],
      {
        icon: 'marimba',
        light: ['. . . . c . . .'],
      },
    ),
  ],

  lineup: [
    'tuba',
    'clarinet',
    'cornet',
    'snare',
    'glock',
    'cornet2',
    'trombone',
    'baritone',
    'bassdrum',
    'cymbals',
    'triangle',
    'tambourine',
    'tenor',
    'piccolo',
    'kettle',
    'pavilionbell',
    'batball',
    'scoreboard',
  ],

  // The last third: the snare rolls the step on, a trombone strides and tambourine drives.
  finale: [
    line('snare', 0, 0.45, ['x x? x x? x x? x x?']),
    line('trombone_stac', 51, 0.4, ['r . f . o . f .']),
    line('tambourine', 0, 0.3, ['x x? x x? x x? x x?']),
  ],
  frenzy: tuttiFrenzy(60, 72, 39),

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
