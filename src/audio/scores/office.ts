/**
 * Office: bossa nova in F sharp major at 104 BPM, the music a nice lift
 * would play. The harmony is the richest in the game (every chord a
 * seventh, moving ii-V-I the way jazz does), the bass rocks between root
 * and fifth just ahead of the beat, the guitar and a rim click play the
 * bossa pattern against each other, and the vibraphone plays a relaxed tune
 * that starts each phrase on the beat and finishes it off the beat. A
 * typewriter clatters along in the background and its bell rings at the
 * end of each line; a clarinet holds the notes that steer the chords.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bass, guitar and vibraphone first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { LOUNGE_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The vibraphone's tune, in scale degrees of F sharp major. */
const LIFT_TUNE: Bars = [
  '5 . 3 . . 5 6 5',
  '4 . 2 . 7, . 2 4',
  "3 . 5 . . 7 1' 7",
  '6 . . . 3 . . .',
  "2 . 4 . . 6 1' 6",
  "5 . 7 . . 2' 4' 2'",
  "3' . 2' 1' 6 . 3 .",
  '2 . 4 6 5 . . .',
];

/** The clarinet's guide tones: the third or seventh of each chord, held, so the harmony is always spelled out. */
const GUIDE_TONES: Bars = [
  '7 - - - - - - -',
  "1' - - - 7 - - -",
  '7 - - - 5 - - -',
  '5 - - - - - - -',
  '4 - - - - - - -',
  '4 - - - 7 - - -',
  '5 - - - - - - -',
  '4 - - - 7 - - -',
];

export const OFFICE_SCORE: Score = {
  id: 'office',
  bpm: 104,
  tonic: 'F#',
  mode: 'major',
  chords: ['F#maj7', 'G#m7 C#7', 'F#maj7', 'D#m7', 'G#m7', 'C#7', 'A#m7 D#m7', 'G#m7 C#7'],
  swing: 0,

  bed: [
    line('jazz_guitar', 54, 0.12, ['a+c . . a+c']),
    line('jazz_bass', 30, 0.28, ['r . . .']),
    line('shaker', 0, 0.1, ['x? x x? x']),
  ],

  seats: [
    struck('bass', 'Upright Bass', 'jazz_bass', 30, 0.9, ['r . . f f . . r'], {
      light: ['r . f .'],
      sprayFloor: 42,
    }),
    struck('guitar', 'Bossa Guitar', 'jazz_guitar', 54, 0.65, ['a+b+c . . a+b+c . a+b+c . .'], {
      icon: 'acoustic_guitar',
      light: ['a+c . . a+c'],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 66, 0.8, LIFT_TUNE, {
      light: [
        '5 3 . 6',
        '4 2 7, 4',
        "3 5 . 1'",
        '6 . 3 .',
        "2 4 . 1'",
        "5 7 . 4'",
        "3' 2' 6 3",
        '2 4 5 .',
      ],
      ornament: line('vibes', 78, 0.25, ['. . . . . . . c']),
    }),
    struck('rim', 'Rim Click', 'sidestick', 0, 0.6, ['x . . x . . x . . . x . . x . .'], {
      icon: 'snare_drum',
      light: ['x . . x'],
    }),
    struck(
      'brushes',
      'Brushes',
      'brush_snare',
      0,
      0.5,
      ['x? x? x x? x? x x? x? x? x? x x? x? x x? x?'],
      {
        icon: 'snare_drum',
        light: ['x? x x? x'],
      },
    ),
    held('clarinet', 'Clarinet', 'clarinet_sus', 54, 0.5, GUIDE_TONES, {
      light: ['7 -', "1' 7", '7 5', '5 -', '4 -', '4 7', '5 -', '4 7'],
    }),
    struck(
      'typewriter',
      'Typewriter',
      'claves',
      0,
      0.4,
      ['x x . x x x . x . x x . x x . .', '. x x . x . x x x . x x . x . .'],
      {
        icon: 'clappers',
        light: ['x x . x', '. x x .'],
      },
    ),
    struck(
      'bell',
      'Typewriter Bell',
      'triangle',
      0,
      0.45,
      ['.', '.', '.', '. . . . . . . x', '.', '.', '.', '. . . . . . x .'],
      {
        icon: 'glockenspiel',
        light: ['.', '.', '.', '. . . x'],
      },
    ),
    struck('piano', 'Piano', 'piano', 66, 0.45, ['. . . . . . a+c .', '. . a+c . . . . .'], {
      light: ['. . . a+c', '. a+c . .'],
    }),
    struck('shaker', 'Shaker', 'shaker', 0, 0.4, ['x x? x x? x x? x x? x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    struck('kick', 'Soft Kick', 'kick_soft', 0, 0.8, ['x . . x x . . x'], {
      icon: 'bass_drum',
      light: ['x . x .'],
    }),
    struck('flute', 'Flute', 'flute_stac', 78, 0.5, ['.', '.', '.', ". . . . 5 6 1' 3'"], {
      light: ['.', '.', '.', '. . 5 .'],
    }),
    struck('cooler', 'Water Cooler', 'tom_lo', 0, 0.5, ['. . . . . . x? .', '.'], {
      icon: 'tom_toms',
      light: ['. . . x?', '.'],
    }),
    struck(
      'phone',
      'Ringing Phone',
      'glock',
      66,
      0.4,
      ['.', '.', '.', '.', '.', 'c d c d c d c d . . . . . . . .', '.', '.'],
      {
        icon: 'glockenspiel',
        light: ['.', '.', '.', '.', '.', 'c d . .', '.', '.'],
      },
    ),
    struck('stapler', 'Stapler', 'rimshot', 0, 0.45, ['. . . . . . . x', '.'], {
      icon: 'snare_drum',
      light: ['. . . x', '.'],
    }),
    held(
      'sax',
      'Tenor Sax',
      'tenor_sus',
      54,
      0.5,
      ['.', '.', '.', '.', '.', '.', '.', 'c - - - b - - -'],
      {
        icon: 'saxophone',
        light: ['.', '.', '.', '.', '.', '.', '.', 'c - b -'],
      },
    ),
    struck(
      'trumpet',
      'Muted Trumpet',
      'trumpet_mute',
      66,
      0.45,
      ['.', '. . . . . . c .', '.', '.'],
      {
        light: ['.', '. . . c', '.', '.'],
      },
    ),
    held('cello', 'Cello', 'cello_sus', 42, 0.45, ['z - - - - - - -'], {
      light: ['z -'],
    }),
  ],

  lineup: [
    'bass',
    'guitar',
    'vibes',
    'rim',
    'brushes',
    'clarinet',
    'typewriter',
    'bell',
    'piano',
    'shaker',
    'kick',
    'flute',
    'cooler',
    'phone',
    'stapler',
    'sax',
    'trumpet',
    'cello',
  ],

  // The last third: nearly five o'clock.
  finale: [
    line('vibes', 66, 0.35, ['a . c a . c b .', 'd . c b . c a .']),
    line('sidestick', 0, 0.35, ['x . . x . . x . . . x . x . x .']),
    line('jazz_bass', 30, 0.45, ['r t f t r t f t']),
  ],
  // Home time: the bossa turns into a samba and the whole floor joins in.
  frenzy: [
    line('trumpet_stac', 66, 0.5, ['. c . c c . c .', 'c . c . . c . c']),
    line('piano', 66, 0.4, ['a+b+c . . a+b+c . . a+b+c . . . a+b+c . a+b+c . . .']),
    line('tambourine', 0, 0.4, ['x x? x! x x x? x! x x x? x! x x x? x! x']),
    line('kick', 0, 0.8, ['x . . x x . . x']),
    line('flute_stac', 78, 0.36, ['c . c c . c c . c . c c . c . .']),
    line('conga', 0, 0.45, ['x x x? x x x? x x']),
  ],

  // A carpeted lounge: a small, soft room; the band's own brushes, vibes and clarinet play the set pieces.
  room: LOUNGE_ROOM,
  palette: {
    instruments: {
      roll: 'brush_swirl',
      swell: 'ride',
      crash: 'ride',
      shimmer: 'ride_bell',
      ting: 'triangle',
      boom: 'kick_soft',
      thump: 'kick_soft',
      bass: 'jazz_bass',
      sustain: 'trombone_sus',
      pad: 'tenor_sus',
      lead: 'trumpet_mute',
      pluck: 'piano',
      chime: 'vibes',
      tap: 'marimba',
      knock: 'marimba',
    },
    shifts: { pad: -12, pluck: -12, chime: -12, tap: -12 },
  },
};
