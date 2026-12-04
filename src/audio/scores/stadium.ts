/**
 * Football Stadium — a stadium band in G minor at 120 BPM, a chant you can
 * stomp to. The bass drum goes boom boom, the hand claps land on the third
 * beat, a marching snare rattles, and the tune is a short, shouty trumpet
 * chant that climbs each bar's chord round an eight-bar form (G minor, E-flat,
 * B-flat, F, G minor, E-flat, F, G minor). Tuba and trombone stabs hold up the
 * brass, a stadium organ and a referee's whistle join the terraces. Eighteen
 * musicians for the eighteen spinners of the Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite and
 * the jazz combo), so the band costs no download.
 *
 * Line-up: tuba, the stadium organ and trumpet first (a root, a harmony and a
 * tune), then the stomping bass drum and the hand claps, so five already
 * sound like a crowd.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { STADIUM_ROOM } from './rooms';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/** The trumpet's chant: scale degrees of G minor, shaped to each bar's chord (Gm, Eb, Bb, F, Gm, Eb, F, Gm). */
const CHANT: Bars = [
  '1 . 1 . 3 . 5 .',
  "6 . 6 . 1' . 3' .",
  '3 . 3 . 5 . 7 .',
  "7 . 7 . 2' . 4' .",
  '5 . 5 5 3 . 1 .',
  "3' . 1' . 6 . . .",
  "7 . 2' . 4' . 2' .",
  "1' . 5 . 3 . 1 .",
];

/** The chant with only its landing notes: what the trumpet plays while its spinner is still slow. */
const CHANT_LIGHT: Bars = [
  '1 . . . 5 . . .',
  "6 . . . 3' . . .",
  '3 . . . 7 . . .',
  "7 . . . 4' . . .",
  '5 . . . 1 . . .',
  "3' . . . 6 . . .",
  "7 . . . 2' . . .",
  "1' . . . 1 . . .",
];

export const STADIUM_SCORE: Score = {
  id: 'stadium',
  bpm: 120,
  tonic: 'G',
  mode: 'minor',
  chords: ['Gm', 'Eb', 'Bb', 'F', 'Gm', 'Eb', 'F', 'Gm'],
  swing: 0,
  // Levelled against the other bands by the offline render (docs/BANDS.md).
  trim: 1.15,

  bed: [
    line('horn_sus', 43, 0.14, ['a+c - a+c -'], true),
    line('tuba_stac', 31, 0.3, ['z . . .']),
    line('clap', 0, 0.14, ['. . x? .']),
  ],

  seats: [
    // ── The opening trio and the stomp: a root, a harmony, a tune ────────
    struck('tuba', 'Tuba', 'tuba_stac', 31, 1.1, ['z . . . z . z .'], {
      light: ['z . . .'],
      ornament: line('bassoon_stac', 43, 0.4, ['. . f . . . f .']),
      sprayFloor: 43,
    }),
    struck('stabs', 'Trombone Stabs', 'trombone_stac', 48, 0.7, ['a+c . . . a+c . . .'], {
      icon: 'trombone',
      light: ['a+c . . .'],
    }),
    struck('trumpet', 'Chant Trumpet', 'trumpet_stac', 60, 0.9, CHANT, {
      light: CHANT_LIGHT,
      ornament: line('trumpet_stac', 72, 0.3, ['. . . . c . . .']),
    }),
    struck('bassdrum', 'Stomp Drum', 'bass_drum', 0, 1.15, ['x . x . . . . .'], {
      light: ['x . . .'],
    }),
    struck('claps', 'Hand Claps', 'clap', 0, 0.8, ['. . . . x . . .'], {
      light: ['. . . . x . . .'],
      ornament: line('clap', 0, 0.35, ['. . x? . . . x? .']),
    }),

    // ── The terraces fill up ─────────────────────────────────────────────
    struck('snare', 'Marching Snare', 'snare', 0, 0.8, ['x . x? x? x . x .'], {
      light: ['x . x .'],
    }),
    struck('trumpet2', 'Second Trumpet', 'trumpet_stac', 55, 0.5, ['. . . . b . c .'], {
      icon: 'trumpet',
      light: ['. . . . b . . .'],
    }),
    held('horn', 'French Horn', 'horn_sus', 50, 0.5, ['a+c - - - b+c - - -'], {
      light: ['a -'],
    }),
    held('trombone', 'Slide Trombone', 'trombone_sus', 46, 0.5, ['z - - - f - - -'], {
      icon: 'trombone',
      light: ['z -'],
    }),
    struck('tambourine', 'Fan Tambourine', 'tambourine', 0, 0.45, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck(
      'cymbal',
      'Crash Cymbal',
      'cymbal_crash',
      0,
      0.5,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        icon: 'cymbal',
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
    struck('timpani', 'Drum Roll', 'timpani', 36, 0.8, ['r . . . r . . .', 'r . . . . . r r'], {
      icon: 'bass_drum',
      light: ['r . . .'],
    }),
    struck('cowbell', 'Terrace Cowbell', 'cowbell', 0, 0.45, ['x . . . . . x .'], {
      light: ['x . . .'],
    }),
    held(
      'whistle',
      'Referee Whistle',
      'flute_sus',
      72,
      0.4,
      ['. . . . . . . .', 'c - - - b - - -'],
      {
        icon: 'flute',
        light: ['. .', 'c -'],
      },
    ),
    struck('rattle', 'Fan Rattle', 'shaker', 0, 0.45, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    struck('bells', 'Goal Bells', 'glock', 77, 0.5, ['d . c . b . a .', '. . . . d . . .'], {
      light: ['d . . . . . . .'],
    }),
    held('organ', 'Stadium Organ', 'organ', 50, 0.5, ['a+b+c - - -'], {
      light: ['a+c -'],
    }),
    struck('claves', 'Flag Claves', 'claves', 0, 0.4, ['x . . x . . x .'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
  ],

  lineup: [
    'tuba',
    'organ',
    'trumpet',
    'bassdrum',
    'claps',
    'snare',
    'trumpet2',
    'horn',
    'trombone',
    'tambourine',
    'cymbal',
    'timpani',
    'cowbell',
    'whistle',
    'rattle',
    'bells',
    'stabs',
    'claves',
  ],

  // The last third: spiccato strings, a drum roll and tambourine lift the whole terrace.
  finale: drivingFinale(67, 36),
  frenzy: tuttiFrenzy(60, 72, 36),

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
