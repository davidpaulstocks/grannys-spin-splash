/**
 * Bowling Alley — a fifties rock-and-roll band in A major at 138 BPM, a
 * shuffle you can jive to. A boogie piano rolls its left hand, a walking
 * bass strolls under it, a snare lands the backbeat, hand claps join it, and
 * the tune is a honking saxophone that swaggers up each bar's chord round an
 * eight-bar form (A, D, A, F-sharp minor, A, D, E7, A). A rockabilly guitar,
 * kick, hats, a muted trumpet, a diner organ and the sound of falling pins
 * fill the alley. Eighteen musicians for the eighteen spinners of the Grand
 * Concert.
 *
 * Written only for instruments already recorded (the jazz combo, the
 * rhythm section and the orchestra), so the band costs no download. A
 * shuffle keeps to eighth notes: only off-beat eighths are delayed.
 *
 * Line-up: bass, boogie piano and sax first (a root, a harmony and a tune),
 * then the hand claps and the backbeat snare, so five already sound like a
 * jukebox.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { ALLEY_ROOM } from './rooms';
import { held, line, struck, tuttiFrenzy } from './shared';

/** Triplet swing: a shuffle, the off-beat eighth two-thirds of the way through the beat. */
const SHUFFLE_SWING = 1 / 6;

/** The sax's tune: scale degrees of A major, shaped to each bar's chord (A, D, A, F#m, A, D, E7, A). */
const HONK_TUNE: Bars = [
  "1 - 3 5 1' - 5 3",
  "1' - 6 - 4 - . .",
  "1 - 3 5 1' - 5 3",
  "6 - 1' - 3' - 1' 6",
  "5 - 5 3 5 - 1' -",
  "6 - 4 6 1' - 6 4",
  "5 - 7 - 2' - 4' 2'",
  "1' - 5 3 1 - . .",
];

/** The tune with only its landing notes: what the sax plays while its spinner is still slow. */
const HONK_LIGHT: Bars = ['1 5', "1' 4", '1 5', "6 3'", "5 1'", '6 4', "5 2'", "1' 1"];

export const BOWLING_SCORE: Score = {
  id: 'bowling',
  bpm: 138,
  tonic: 'A',
  mode: 'major',
  chords: ['A', 'D', 'A', 'F#m', 'A', 'D', 'E7', 'A'],
  swing: SHUFFLE_SWING,

  bed: [
    line('jazz_bass', 28, 0.3, ['r . . .']),
    line('hat_closed', 0, 0.14, ['. x . x']),
    line('piano', 52, 0.12, ['a+c . . .']),
  ],

  seats: [
    // ── The opening trio and the backbeat: a root, a harmony, a tune ─────
    struck('bass', 'Walking Bass', 'jazz_bass', 28, 0.9, ['r t f o', 'f t r f'], {
      light: ['r . f .'],
      sprayFloor: 40,
    }),
    struck('piano', 'Boogie Piano', 'piano', 40, 0.65, ['r r f f s s f f'], {
      light: ['r . f .'],
      ornament: line('piano', 64, 0.3, ['. . . . . c . .']),
    }),
    held('sax', 'Honking Sax', 'tenor_sus', 48, 0.85, HONK_TUNE, {
      light: HONK_LIGHT,
      ornament: line('tenor_stac', 60, 0.3, ['. . . . . . c .']),
    }),
    struck('claps', 'Hand Claps', 'clap', 0, 0.7, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('snare', 'Backbeat Snare', 'snare_kit', 0, 0.8, ['. . x . . . x .'], {
      icon: 'snare_drum',
      light: ['. . x .'],
      ornament: line('rimshot', 0, 0.3, ['. . . . . x . x?']),
    }),

    // ── The rest of the alley ────────────────────────────────────────────
    struck('guitar', 'Rockabilly Guitar', 'jazz_guitar', 52, 0.5, ['a+c . a+c . a+c . a+c .'], {
      icon: 'electric_guitar',
      light: ['a+c . . .'],
    }),
    struck('kick', 'Kick Drum', 'kick', 0, 0.85, ['x . . . x . . .'], {
      light: ['x . . .'],
    }),
    struck('hats', 'Hi-Hat', 'hat_closed', 0, 0.4, ['. x . x . x . x'], {
      icon: 'cymbal',
      light: ['. x . .'],
    }),
    held(
      'trumpet',
      'Muted Trumpet',
      'trumpet_mute',
      60,
      0.5,
      ['. . . . . . s o', 't - . . . . . .'],
      {
        light: ['. . . . . . . o', '. . . .'],
      },
    ),
    held('trombone', 'Trombone', 'trombone_sus', 43, 0.45, ['z - - - f - - -'], {
      light: ['z -'],
    }),
    struck('vibes', 'Jukebox Vibes', 'vibes', 60, 0.45, ['r . f . o . f .'], {
      icon: 'vibraphone',
      light: ['r . . . f . . .'],
    }),
    held('organ', 'Diner Organ', 'organ', 50, 0.4, ['a+b+c - - -'], {
      light: ['a+c -'],
    }),
    struck('shaker', 'Milkshake Shaker', 'shaker', 0, 0.4, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.45, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('pins', 'Bowling Pins', 'claves', 0, 0.55, ['x . x x . x . .'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
    struck(
      'strike',
      'Strike Cymbal',
      'crash',
      0,
      0.5,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        icon: 'cymbal',
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
    struck('toms', 'Rolling Toms', 'tom_lo', 0, 0.6, ['. . . . . . x x', '. . . . x . x x'], {
      icon: 'tom_toms',
      light: ['. . . . . . . x'],
    }),
    struck('bell', 'Scoreboard Bell', 'glock', 77, 0.45, ['d . . . . . c .', '. . . . . . . .'], {
      light: ['d . . . . . . .'],
    }),
  ],

  lineup: [
    'bass',
    'piano',
    'sax',
    'claps',
    'snare',
    'guitar',
    'kick',
    'hats',
    'trumpet',
    'trombone',
    'vibes',
    'organ',
    'shaker',
    'cowbell',
    'pins',
    'strike',
    'toms',
    'bell',
  ],

  // The last third: the hats go to eighths, the piano runs the chord and the kick pounds the beat.
  finale: [
    line('hat_closed', 0, 0.35, ['x x x x x x x x']),
    line('piano', 60, 0.35, ['a c b c a c b c']),
    line('kick', 0, 0.5, ['x . x . x . x .']),
  ],
  frenzy: tuttiFrenzy(60, 72, 33),

  // A big hard-walled alley, bright and a little boomy; the band's own kit, keys and sax play the set pieces.
  room: ALLEY_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      swell: 'hat_open',
      crash: 'crash',
      ting: 'hat_closed',
      boom: 'tom_lo',
      thump: 'kick',
      bass: 'jazz_bass',
      sustain: 'trombone_sus',
      lead: 'tenor_stac',
      pluck: 'piano',
      chime: 'vibes',
    },
    shifts: { lead: -12, pluck: -12, chime: -12 },
  },
};
