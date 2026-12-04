/**
 * Speedboat — a surf-rock band in C-sharp minor at 148 BPM, fast and spraying.
 * A bass pumps eighth notes, an organ stabs the chords, the drums drive
 * (kick on one, snare on two and four, hats on every eighth), and the tune is
 * a twangy guitar that picks the same note over and over and then leaps, the
 * way surf guitars do, round an eight-bar form (C-sharp minor, A, E, B,
 * C-sharp minor, A, B, home). A rhythm guitar, saxophone, trumpet and the rest
 * of the crew hang on. Eighteen musicians for the eighteen spinners of the
 * Grand Concert.
 *
 * Made only from instruments already recorded (the jazz combo, the rhythm
 * section and the orchestra), so the band costs no download. The guitars play
 * clean: a surf guitar twangs, it does not roar.
 *
 * Line-up: bass, organ and surf guitar first (a root, a harmony and a tune),
 * then the kick and the snare, so five already sound like a wave breaking.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { OPEN_WATER_ROOM } from './rooms';
import { held, line, struck, tuttiFrenzy } from './shared';

/** The surf guitar's tune: scale degrees of C-sharp minor, shaped to each bar's chord (C#m, A, E, B, C#m, A, B, C#m). */
const SURF_TUNE: Bars = [
  '1 1 1 3 5 5 3 1',
  "6 6 6 1' 3' 3' 1' 6",
  '3 3 3 5 7 7 5 3',
  "7 7 7 2' 4' 4' 2' 7",
  '1 1 1 3 5 5 3 1',
  "6 6 6 1' 3' 3' 1' 6",
  "7 7 2' 2' 4' 4' 2' 7",
  "1' . 5 . 3 . 1 .",
];

/** The tune with only its landing notes: what the guitar plays while its spinner is still slow. */
const SURF_LIGHT: Bars = [
  '1 . . . 5 . . .',
  "6 . . . 3' . . .",
  '3 . . . 7 . . .',
  "7 . . . 4' . . .",
  '1 . . . 5 . . .',
  "6 . . . 3' . . .",
  "7 . . . 4' . . .",
  "1' . . . 1 . . .",
];

export const SPEEDBOAT_SCORE: Score = {
  id: 'speedboat',
  bpm: 148,
  tonic: 'C#',
  mode: 'minor',
  chords: ['C#m', 'A', 'E', 'B', 'C#m', 'A', 'B', 'C#m'],
  swing: 0,

  bed: [
    line('ebass', 28, 0.3, ['r . . . r . . .']),
    line('hat_closed', 0, 0.14, ['. x . x']),
    line('organ', 48, 0.1, ['a+c - a+c -'], true),
  ],

  seats: [
    // ── The opening trio and the drive: a root, a harmony, a tune ────────
    struck('bass', 'Surf Bass', 'ebass', 28, 1.05, ['r r o r r r o r', 'r r o r r o r f'], {
      icon: 'bass_guitar',
      light: ['r . . . r . . .'],
      ornament: line('ebass_stac', 40, 0.4, ['. . . r . . . r']),
      sprayFloor: 40,
    }),
    held('organ', 'Surf Organ', 'organ', 48, 0.6, ['a+c - a+c - a+c - a+c -'], {
      light: ['a+c - . .'],
    }),
    struck('guitar', 'Surf Guitar', 'jazz_guitar', 52, 0.85, SURF_TUNE, {
      icon: 'electric_guitar',
      light: SURF_LIGHT,
      ornament: line('jazz_guitar', 64, 0.3, ['. . . . c . . .']),
    }),
    struck('kick', 'Driving Kick', 'kick', 0, 1.0, ['x . . . x . x .'], {
      light: ['x . . .'],
    }),
    struck('snare', 'Snare', 'snare_kit', 0, 0.85, ['. . x . . . x .'], {
      icon: 'snare_drum',
      light: ['. . x .'],
      with: [line('hat_closed', 0, 0.3, ['x x x x x x x x'])],
    }),

    // ── The crew hangs on ────────────────────────────────────────────────
    struck('rhythm', 'Rhythm Guitar', 'jazz_guitar', 50, 0.5, ['a+c a+c a+c a+c a+c a+c a+c a+c'], {
      icon: 'electric_guitar',
      light: ['a+c . . .'],
    }),
    struck('hats', 'Hi-Hats', 'hat_closed', 0, 0.4, ['x x x x x x x x'], {
      light: ['x . x .'],
      ornament: line('hat_open', 0, 0.3, ['. . . . . . . x']),
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.4, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck('toms', 'Wave Toms', 'tom_lo', 0, 0.6, ['. . . . . . x x', '. . . . x . x x'], {
      icon: 'tom_toms',
      light: ['. . . . . . . x'],
      with: [line('tom_hi', 0, 0.45, ['. . . x . . . .'])],
    }),
    struck(
      'crash',
      'Wipeout Crash',
      'crash',
      0,
      0.5,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        icon: 'cymbal',
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
    held('sax', 'Surf Sax', 'tenor_sus', 48, 0.55, ['b - - - c - - -'], {
      light: ['b -'],
    }),
    struck(
      'trumpet',
      'Beach Trumpet',
      'trumpet_stac',
      60,
      0.55,
      ['r . . r f . . .', 'o . . f r . . .'],
      {
        light: ['r . . . . . . .'],
      },
    ),
    struck('keys', 'Surf Keys', 'epiano', 48, 0.45, ['. a+c . a+c . a+c . a+c'], {
      light: ['. . . a+c . . . a+c'],
    }),
    struck('vibes', 'Splash Vibes', 'vibes', 60, 0.45, ['r . f . o . f .'], {
      icon: 'vibraphone',
      light: ['r . . . f . . .'],
    }),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.45, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('claps', 'Hand Claps', 'clap', 0, 0.4, ['. . x . . . x .'], {
      light: ['. . . .'],
    }),
    struck('shaker', 'Spray Shaker', 'shaker', 0, 0.4, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    struck('rim', 'Rimshot', 'rimshot', 0, 0.4, ['. . . x . . . .'], {
      icon: 'snare_drum',
      light: ['. . . x'],
    }),
  ],

  lineup: [
    'bass',
    'organ',
    'guitar',
    'kick',
    'snare',
    'rhythm',
    'hats',
    'tambourine',
    'toms',
    'crash',
    'sax',
    'trumpet',
    'keys',
    'vibes',
    'cowbell',
    'claps',
    'shaker',
    'rim',
  ],

  // The last third: the bass and hats pour on eighth notes and the guitar runs the chord.
  finale: [
    line('ebass', 30, 0.5, ['r r r r r r r r']),
    line('hat_closed', 0, 0.35, ['x x x x x x x x']),
    line('jazz_guitar', 60, 0.35, ['a c b c a c b c']),
  ],
  frenzy: tuttiFrenzy(60, 72, 36),

  // Open water, wind and spray: very dry and bright from the first second; the band's own kit and keys play the set pieces.
  room: OPEN_WATER_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      swell: 'hat_open',
      crash: 'crash',
      ting: 'hat_closed',
      boom: 'tom_lo',
      thump: 'kick',
      bass: 'ebass',
      sustain: 'organ',
      lead: 'jazz_guitar',
      pluck: 'epiano',
      chime: 'vibes',
      knock: 'clav',
    },
    shifts: { lead: -12, pluck: -12, chime: -12 },
  },
};
