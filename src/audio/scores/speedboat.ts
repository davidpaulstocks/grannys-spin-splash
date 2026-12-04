/**
 * Speedboat: surf rock in B minor at 152 BPM, the fastest band in the game.
 * The guitar plays the tune the surf way: every note picked twice as fast as
 * it needs to be (tremolo picking), through a little amplifier grit. The
 * drums play the surf beat (snare on two, the and of two, and four), the
 * bass hammers eighth notes, an organ stabs between the beats and the
 * tom-toms roll across the end of every fourth bar.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bass, organ and surf guitar first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { OPEN_WATER_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** How hard the guitars are pushed through the amp: twang, not roar. */
const TWANG = 0.3;

/** The surf guitar's tune, in scale degrees of B minor, every note picked twice. */
const SURF_TUNE: Bars = [
  '1 1 1 1 3 3 5 5 4 4 3 3 1 1 . .',
  '7, 7, 7, 7, 2 2 4 4 3 3 2 2 7, 7, . .',
  '6, 6, 6, 6, 1 1 3 3 2 2 1 1 6, 6, . .',
  '7, 7, 2 2 4 4 7 7 7 . . . . . . .',
  "5 5 5 5 1' 1' 7 7 5 5 3 3 5 5 . .",
  "3' 3' 2' 2' 1' 1' 7 7 5 5 3 3 5 5 . .",
  "6 6 1' 1' 3' 3' 1' 1' 7 7 2' 2' 4' 4' 2' 2'",
  "1' 1' 1' 1' 1' . . . 1 . . . . . . .",
];

export const SPEEDBOAT_SCORE: Score = {
  id: 'speedboat',
  bpm: 152,
  tonic: 'B',
  mode: 'minor',
  chords: ['Bm', 'A', 'G', 'A', 'Bm', 'D', 'G A', 'Bm'],
  swing: 0,
  // Levelled against the Garden's band by offline render (docs/BANDS.md).
  trim: 0.95,

  bed: [
    line('ebass', 35, 0.28, ['r . r .']),
    line('organ', 59, 0.1, ['. a+c . .'], true),
    line('hat_closed', 0, 0.12, ['x x x x']),
  ],

  seats: [
    struck('bass', 'Bass Guitar', 'ebass', 35, 0.9, ['r r f f o o f f'], {
      light: ['r . f .'],
      sprayFloor: 47,
    }),
    struck('organ', 'Surf Organ', 'organ', 59, 0.55, ['. . a+b+c . . a+b+c . a+b+c'], {
      light: ['. a+c . a+c'],
    }),
    struck('guitar', 'Surf Guitar', 'jazz_guitar', 59, 0.85, SURF_TUNE, {
      icon: 'electric_guitar',
      drive: TWANG,
      light: [
        '1 . 3 5 4 . 1 .',
        '7, . 2 4 3 . 7, .',
        '6, . 1 3 2 . 6, .',
        '7, . 4 . 7 . . .',
        "5 . 1' . 5 . 5 .",
        "3' . 1' . 5 . 5 .",
        "6 . 3' . 7 . 4' .",
        "1' . . . 1 . . .",
      ],
      ornament: line('jazz_guitar', 71, 0.3, ['. . . . . . . a'], false, TWANG),
    }),
    struck('kick', 'Kick Drum', 'kick', 0, 1.05, ['x . . . x x . .'], {
      icon: 'bass_drum',
      light: ['x . x .'],
    }),
    struck('snare', 'Surf Snare', 'snare_kit', 0, 0.9, ['. . x x . . x .'], {
      icon: 'snare_drum',
      light: ['. x . x'],
    }),
    struck('hats', 'Hi-Hats', 'hat_closed', 0, 0.45, ['x x x x x x x x'], {
      light: ['x . x .'],
    }),
    struck(
      'rhythm',
      'Rhythm Guitar',
      'jazz_guitar',
      47,
      0.55,
      ['r+f r+f r+f r+f r+f r+f r+f r+f'],
      {
        icon: 'electric_guitar',
        drive: TWANG,
        light: ['r+f . r+f .'],
      },
    ),
    struck(
      'sax',
      'Honking Sax',
      'tenor_stac',
      47,
      0.6,
      ['.', '.', '.', '. . . . . r r t', '.', '.', '.', '. . . . r . r .'],
      {
        icon: 'saxophone',
        light: ['.', '.', '.', '. . . r'],
      },
    ),
    struck(
      'toms',
      'Rolling Toms',
      'tom_lo',
      0,
      0.7,
      ['.', '.', '.', 'x! x x x x! x x x x! x x x x! x x x'],
      {
        icon: 'tom_toms',
        light: ['.', '.', '.', 'x x x x'],
      },
    ),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.45, ['x! x x x! x x x! x'], {
      light: ['x . x .'],
    }),
    struck('bongos', 'Bongos', 'conga', 0, 0.55, ['x . x x . x x x'], {
      icon: 'congas',
      light: ['x . . x'],
    }),
    struck(
      'trumpet',
      'Trumpet',
      'trumpet_stac',
      59,
      0.55,
      ['.', '.', '.', '.', '.', '.', 'a . . . c . . .', 'c . . . . . . .'],
      {
        light: ['.', '.', '.', '.', '.', '.', 'a . c .', 'c . . .'],
      },
    ),
    struck('vibes', 'Vibraphone', 'vibes', 59, 0.45, ['a+c . . . . . . .'], {
      light: ['a+c . . .'],
    }),
    struck('sparkle', 'Sea Sparkle', 'glock', 71, 0.4, ['. . . . . . . . c . . . . . . .', '.'], {
      icon: 'glockenspiel',
      light: ['. . c .', '.'],
    }),
    struck(
      'motor',
      'Outboard Motor',
      'bassoon_stac',
      35,
      0.5,
      ['r r . r r . r r . r r . r r . .'],
      {
        icon: 'bassoon',
        light: ['r . r .'],
      },
    ),
    struck('gull', 'Seagull Flute', 'flute_stac', 71, 0.45, ['.', '. . . . . . d c', '.', '.'], {
      icon: 'flute',
      light: ['.', '. . . d', '.', '.'],
    }),
    held(
      'boathorn',
      'Boat Horn',
      'horn_sus',
      47,
      0.45,
      ['.', '.', '.', '.', '.', '.', '.', 'r+f - - - - - - -'],
      {
        icon: 'french_horn',
        light: ['.', '.', '.', '.', '.', '.', '.', 'r - - -'],
      },
    ),
    struck('crash', 'Splash Cymbal', 'crash', 0, 0.45, ['x . . . . . . .', '.', '.', '.'], {
      icon: 'cymbal',
      light: ['x . . .', '.', '.', '.'],
    }),
  ],

  lineup: [
    'bass',
    'organ',
    'guitar',
    'kick',
    'snare',
    'hats',
    'rhythm',
    'sax',
    'toms',
    'tambourine',
    'bongos',
    'trumpet',
    'vibes',
    'sparkle',
    'motor',
    'gull',
    'boathorn',
    'crash',
  ],

  // The last third: full throttle.
  finale: [
    line('jazz_guitar', 59, 0.4, ['a a c c d d c c a a c c d d c c'], false, TWANG),
    line('kick', 0, 0.45, ['x . x x . x x .']),
    line('hat_open', 0, 0.25, ['x . x . x . x .']),
  ],
  // Wipe-out: the toms roll without stopping and the guitar slides down the whole scale.
  frenzy: [
    line('tom_lo', 0, 0.5, ['x! x x x x! x x x x! x x x x! x x x']),
    line('jazz_guitar', 59, 0.45, ["1' 7 6 5 4 3 2 1 1' 7 6 5 4 3 2 1"], false, TWANG),
    line('trumpet_stac', 59, 0.5, ['o . . o . . o .']),
    line('snare_kit', 0, 0.4, ['. . x x . . x x']),
    line('kick', 0, 0.8, ['x . . x x . . x']),
    line('crash', 0, 0.3, ['x . . . x . . .']),
  ],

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
