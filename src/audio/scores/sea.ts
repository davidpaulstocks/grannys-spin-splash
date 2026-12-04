/**
 * Under the Sea — a dreamy band in A-flat major at 84 BPM, slow and swaying
 * like a tide. A deep cello holds the roots, a harp rolls its chords up and
 * down in waves, and the tune is a vibraphone melody that floats over seventh
 * chords round an eight-bar form (A-flat, D-flat, F minor, D-flat, A-flat, B-flat
 * minor, E-flat, home). Soft horns and a low clarinet glow underneath, and
 * flutes, strings, bubbling marimba and a slow tide of cymbals fill the reef.
 * Eighteen musicians for the eighteen spinners of the Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite and
 * the jazz combo), so the band costs no download.
 *
 * Line-up: cello, harp and vibraphone first (a root, a harmony and a tune),
 * then the soft horn and the low clarinet, so five already sound like the sea.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { REEF_ROOM } from './rooms';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/** Triplet swing: a rolling, rocking feel on the off-beat eighths. */
const TIDE_SWING = 1 / 6;

/** The vibraphone's melody: scale degrees of A-flat major, shaped to each bar's chord (Abmaj7, Dbmaj7, Fm7, Dbmaj7, Abmaj7, Bbm7, Eb7, Abmaj7). */
const TIDE_TUNE: Bars = [
  "3 . 5 . 1' . 7 5",
  "6 . 4 . 1' . 6 .",
  "6 . 1' . 3' . 1' 6",
  "4 . 6 . 1' . . .",
  "3 . 5 . 7 . 1' .",
  "2' . 1' . 6 . 4 .",
  "5 . 7 . 2' . 4' 2'",
  "1' . 5 . 3 . 1 .",
];

/** The melody with only its landing notes: what the vibraphone plays while its spinner is still slow. */
const TIDE_LIGHT: Bars = [
  "3 . . . 1' . . .",
  "6 . . . 1' . . .",
  "6 . . . 3' . . .",
  "4 . . . 1' . . .",
  '3 . . . 7 . . .',
  "2' . . . 6 . . .",
  "5 . . . 2' . . .",
  "1' . . . 1 . . .",
];

export const SEA_SCORE: Score = {
  id: 'sea',
  bpm: 84,
  tonic: 'Ab',
  mode: 'major',
  chords: ['Abmaj7', 'Dbmaj7', 'Fm7', 'Dbmaj7', 'Abmaj7', 'Bbm7', 'Eb7', 'Abmaj7'],
  swing: TIDE_SWING,
  // Levelled against the other bands by the offline render (docs/BANDS.md).
  trim: 0.9,

  bed: [
    line('cello_sus', 43, 0.16, ['z - - -'], true),
    line('harp', 55, 0.14, ['r . . . . . . .']),
    line('brush_swirl', 0, 0.1, ['x . . .']),
  ],

  seats: [
    // ── The opening trio and the tide: a root, a harmony, a tune ─────────
    held('cello', 'Whale Cello', 'cello_sus', 36, 0.9, ['z - - - - - f -'], {
      light: ['z -'],
      ornament: line('bass_pizz', 31, 0.35, ['. . . . z . . .']),
    }),
    struck('harp', 'Harp', 'harp', 48, 0.75, ['r t f s o s f t'], {
      light: ['r f o f'],
      ornament: line('harp', 72, 0.3, ['. . . . c . . .']),
    }),
    struck('vibes', 'Vibraphone', 'vibes', 60, 0.8, TIDE_TUNE, {
      light: TIDE_LIGHT,
      ornament: line('vibes', 72, 0.3, ['. . . . . . c .']),
    }),
    held('horn', 'Soft Horn', 'horn_sus', 50, 0.6, ['a+c - - - b+c - - -'], {
      light: ['a -'],
    }),
    held(
      'clarinet',
      'Low Clarinet',
      'clarinet_sus',
      48,
      0.6,
      ['. . . . t - f -', '. . t - f - o -'],
      {
        light: ['. . . . t - - -'],
      },
    ),

    // ── The reef joins in ────────────────────────────────────────────────
    held('flute', 'Dolphin Flute', 'flute_sus', 72, 0.45, ['. . . . . . . .', 'c - - - b - - -'], {
      icon: 'flute',
      light: ['. .', 'c -'],
    }),
    held('violins', 'Seaweed Strings', 'violin_sus', 62, 0.5, ['c - - - b - - -'], {
      icon: 'violin',
      light: ['c -'],
    }),
    held('viola', 'Coral Strings', 'viola_sus', 55, 0.45, ['a - - - b - - -'], {
      icon: 'violin',
      light: ['a -'],
    }),
    struck(
      'bubbles',
      'Bubble Marimba',
      'marimba',
      60,
      0.5,
      ['. . . . f . . .', '. . r . . . f .'],
      {
        light: ['. . . . f . . .'],
      },
    ),
    struck('sparkle', 'Sparkle Bells', 'glock', 77, 0.4, ['d . . . . . c .', '. . . . . . . .'], {
      light: ['d . . . . . . .'],
    }),
    struck('pearl', 'Pearl Triangle', 'triangle', 0, 0.35, ['. . x? . . . . .'], {
      light: ['. . x? .'],
    }),
    struck('waves', 'Wave Brushes', 'brush_swirl', 0, 0.4, ['x . . . x . . .'], {
      icon: 'snare_drum',
      light: ['x . . .'],
    }),
    struck(
      'tide',
      'Tide Cymbal',
      'cymbal_swell',
      0,
      0.4,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        icon: 'cymbal',
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
    struck('drum', 'Deep Drum', 'timpani', 36, 0.7, ['r . . . . . . .', '. . . . . . f .'], {
      icon: 'bass_drum',
      light: ['r . . .'],
    }),
    held('oboe', 'Oboe', 'oboe_sus', 55, 0.4, ['. . . . t - f -', '. . t - f - o -'], {
      icon: 'clarinet',
      light: ['. . . . t - - -'],
    }),
    held('trombone', 'Trombone', 'trombone_sus', 43, 0.45, ['z - - - f - - -'], {
      light: ['z -'],
    }),
    struck('piano', 'Rain Piano', 'piano', 60, 0.4, ['. . a+c . . . . .', '. . . . . . b+c .'], {
      light: ['. . a+c .'],
    }),
    held('organ', 'Coral Organ', 'organ', 50, 0.4, ['a+b+c - - -'], {
      light: ['a+c -'],
    }),
  ],

  lineup: [
    'cello',
    'harp',
    'vibes',
    'horn',
    'clarinet',
    'flute',
    'violins',
    'viola',
    'bubbles',
    'sparkle',
    'pearl',
    'waves',
    'tide',
    'drum',
    'oboe',
    'trombone',
    'piano',
    'organ',
  ],

  // The last third: shimmering strings and a slow drum lift the tide.
  finale: drivingFinale(67, 36),
  frenzy: tuttiFrenzy(60, 72, 36),

  // A reef, hushed and watery: a long, soft reverb that opens only a little with the round.
  room: REEF_ROOM,
  palette: {
    instruments: {
      roll: 'timpani_roll',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'kick_soft',
      bass: 'cello_pizz',
      sustain: 'horn_sus',
      pad: 'violin_sus',
      pluck: 'harp',
      chime: 'vibes',
      tap: 'xylo',
    },
    shifts: { chime: -12 },
  },
};
