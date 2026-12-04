/**
 * Haunted House — a friendly spooky band in C minor at 88 BPM, all tiptoe and
 * creak, never scary. A pizzicato double bass picks its way along the roots,
 * a haunted organ breathes the chords, and the tune is a xylophone of bones
 * that creeps up each bar's chord and rattles back down, round an eight-bar
 * form (C minor, A-flat, F minor, C minor, G minor, home). A bassoon waddles,
 * pizzicato violins pick, and a ghostly harp, flute, thunder drum and dinner
 * bell fill the old mansion. Eighteen musicians for the eighteen spinners of
 * the Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite and
 * the jazz combo), so the band costs no download.
 *
 * Line-up: bass, organ and bone xylophone first (a root, a harmony and a
 * tune), then the bassoon and the pizzicato violins, so five already sound
 * like a haunted house.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { MANSION_ROOM } from './rooms';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/** The bone xylophone's tune: scale degrees of C minor, shaped to each bar's chord (Cm, Cm, Ab, Ab, Fm, Cm, Gm, Cm). */
const BONES_TUNE: Bars = [
  '1 . 3 . 5 . 3 1',
  '5 . . . 3 . 1 .',
  "6 . 1' . 3' . 1' .",
  "6 . 3' . 1' . 6 .",
  "4 . 6 . 1' . 6 .",
  "5 . 3 . 5 . 1' .",
  "5 . 7 . 2' . 7 .",
  "1' . 5 . 3 . 1 .",
];

/** The tune with only its landing notes: what the xylophone plays while its spinner is still slow. */
const BONES_LIGHT: Bars = [
  '1 . . . 5 . . .',
  '5 . . . 1 . . .',
  "6 . . . 3' . . .",
  '6 . . . 6 . . .',
  "4 . . . 1' . . .",
  "5 . . . 1' . . .",
  "5 . . . 2' . . .",
  "1' . . . 1 . . .",
];

export const HAUNTED_SCORE: Score = {
  id: 'haunted',
  bpm: 88,
  tonic: 'C',
  mode: 'minor',
  chords: ['Cm', 'Cm', 'Ab', 'Ab', 'Fm', 'Cm', 'Gm', 'Cm'],
  swing: 0,

  bed: [
    line('organ', 48, 0.12, ['a+c - a+c -'], true),
    line('bass_pizz', 31, 0.3, ['. . z .']),
    line('triangle', 0, 0.1, ['. . . x?']),
  ],

  seats: [
    // ── The opening trio and the creep: a root, a harmony, a tune ────────
    struck('bass', 'Creaky Bass', 'bass_pizz', 31, 1.0, ['. . z . . . f .', '. . z . . . z f'], {
      light: ['. . z .'],
      ornament: line('cello_pizz', 43, 0.4, ['. . . . . . o .']),
      sprayFloor: 43,
    }),
    held('organ', 'Haunted Organ', 'organ', 48, 0.7, ['a+b+c - - - - - - -'], {
      light: ['a+c -'],
      ornament: line('organ', 72, 0.25, ['. . . . c - - -']),
    }),
    struck('bones', 'Bone Xylophone', 'xylo', 72, 0.8, BONES_TUNE, {
      icon: 'marimba',
      light: BONES_LIGHT,
      ornament: line('xylo', 84, 0.3, ['. . . . . . c .']),
    }),
    struck(
      'bassoon',
      'Waddling Bassoon',
      'bassoon_stac',
      43,
      0.75,
      ['r . . . f . . .', 'r . . . . . f .'],
      {
        light: ['r . . .'],
      },
    ),
    struck('pizz', 'Tiptoe Violins', 'violin_pizz', 55, 0.6, ['. a . c . b . c'], {
      icon: 'violin',
      light: ['. a . .'],
    }),

    // ── The rest of the mansion ──────────────────────────────────────────
    held('cello', 'Cello', 'cello_sus', 43, 0.55, ['z - - - f - - -'], {
      light: ['z -'],
    }),
    struck('harp', 'Ghostly Harp', 'harp', 55, 0.5, ["r f o t' f' t' o f"], {
      light: ["r o t' o"],
    }),
    held('flute', 'Wailing Flute', 'flute_sus', 72, 0.45, ['. . . . . . . .', 'c - - - b - - -'], {
      icon: 'flute',
      light: ['. .', 'c -'],
    }),
    struck('thunder', 'Thunder Drum', 'timpani', 36, 0.8, ['r . . . . . . .', '. . . . . . r .'], {
      icon: 'bass_drum',
      light: ['r . . .'],
    }),
    struck('bell', 'Dinner Bell', 'triangle', 0, 0.45, ['. . x . . . . .', '. . . . . . x? .'], {
      light: ['. . x .'],
    }),
    struck('bonesclick', 'Rattling Bones', 'claves', 0, 0.5, ['x . x? . x . . x?'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
    held(
      'clarinet',
      'Moaning Clarinet',
      'clarinet_sus',
      55,
      0.45,
      ['. . . . t - f -', '. . t - f - o -'],
      {
        icon: 'clarinet',
        light: ['. . . . t - - -'],
      },
    ),
    struck('clock', 'Grandfather Clock', 'cowbell', 0, 0.4, ['x . . . x . . .'], {
      light: ['x . . .'],
    }),
    held('horn', 'Distant Horn', 'horn_sus', 50, 0.45, ['b - - - c - - -'], {
      light: ['b -'],
    }),
    struck('chains', 'Rattling Chains', 'sleighbells', 0, 0.4, ['x? . x? . x? . x? .'], {
      icon: 'tambourine',
      light: ['x . . .'],
    }),
    struck('brush', 'Ghostly Brush', 'brush_snare', 0, 0.45, ['. . x? . . . x? .'], {
      icon: 'snare_drum',
      light: ['. . x? .'],
    }),
    struck('chimes', 'Wind Chimes', 'glock', 77, 0.4, ['d . . . . . c .', '. . . . . . . .'], {
      light: ['d . . . . . . .'],
    }),
    struck(
      'cymbal',
      'Cymbal',
      'cymbal_crash',
      0,
      0.45,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
  ],

  lineup: [
    'bass',
    'organ',
    'bones',
    'bassoon',
    'pizz',
    'cello',
    'harp',
    'flute',
    'thunder',
    'bell',
    'bonesclick',
    'clarinet',
    'clock',
    'horn',
    'chains',
    'brush',
    'chimes',
    'cymbal',
  ],

  // The last third: spiccato strings, thunder and tambourine drive the chase.
  finale: drivingFinale(67, 36),
  frenzy: tuttiFrenzy(60, 72, 36),

  // A big empty mansion, which echoes a long way; the house's own thunder, bells and organ play the set pieces.
  room: MANSION_ROOM,
  palette: {
    instruments: {
      shimmer: 'bell_tree',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      sustain: 'organ',
      pad: 'violin_sus',
      lead: 'oboe_sus',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
    },
  },
};
