/**
 * In the Car — a road-trip funk band in F minor at 108 BPM, windows down. A
 * bass guitar slaps a sixteenth-note groove, an electric piano chops the
 * off-beats, and the tune is a clavinet riff that hops up each bar's seventh
 * chord round an eight-bar form (F minor, B-flat minor, F minor, D-flat,
 * E-flat, home). A kick and snare keep time, trumpet stabs honk like car
 * horns, and a wah guitar, saxophone, congas and the rest of the back seat
 * pile in. Eighteen musicians for the eighteen spinners of the Grand Concert.
 *
 * Made only from instruments already recorded (the rhythm section, the jazz
 * combo and the orchestra), so the band costs no download.
 *
 * Line-up: bass, electric piano and clavinet first (a root, a harmony and a
 * tune), then the kick and the car horns, so five already sound like the open
 * road.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { CABIN_ROOM } from './rooms';
import { held, line, struck, tuttiFrenzy } from './shared';

/** The clavinet's riff: scale degrees of F minor, shaped to each bar's chord (Fm7, Fm7, Bbm7, Bbm7, Fm7, Db, Eb7, Fm7). */
const RIFF: Bars = [
  '1 . . 1 . 3 . . 5 . . 3 . 1 . .',
  '1 . . 1 . 3 . . 5 . 7 . 5 . 3 .',
  "4 . . 4 . 6 . . 1' . . 6 . 4 . .",
  "4 . . 4 . 6 . . 1' . 3' . 1' . 6 .",
  '1 . . 1 . 3 . . 5 . . 3 . 1 . .',
  "6 . . 6 . 1' . . 3' . . 1' . 6 . .",
  "7 . . 7 . 2' . . 4' . . 2' . 7 . .",
  "1' . . 5 . 3 . . 1 . . . . . . .",
];

/** The riff with only its landing notes: what the clavinet plays while its spinner is still slow. */
const RIFF_LIGHT: Bars = [
  '1 . . . . . . . 5 . . . . . . .',
  '1 . . . . . . . 5 . . . . . . .',
  "4 . . . . . . . 1' . . . . . . .",
  "4 . . . . . . . 1' . . . . . . .",
  '1 . . . . . . . 5 . . . . . . .',
  "6 . . . . . . . 3' . . . . . . .",
  "7 . . . . . . . 4' . . . . . . .",
  "1' . . . . . . . 1 . . . . . . .",
];

export const CAR_SCORE: Score = {
  id: 'car',
  bpm: 108,
  tonic: 'F',
  mode: 'minor',
  chords: ['Fm7', 'Fm7', 'Bbm7', 'Bbm7', 'Fm7', 'Db', 'Eb7', 'Fm7'],
  swing: 0,
  // Levelled against the other bands by the offline render (docs/BANDS.md).
  trim: 1.1,

  bed: [
    line('ebass', 29, 0.3, ['r . . . r . . .']),
    line('hat_closed', 0, 0.14, ['. x . x']),
    line('epiano', 48, 0.12, ['a+c . . .']),
  ],

  seats: [
    // ── The opening trio and the groove: a root, a harmony, a tune ───────
    struck('bass', 'Bass Guitar', 'ebass', 29, 1.05, ['r . . r . . r . . . r . . f r .'], {
      light: ['r . . . . . . .'],
      ornament: line('ebass_stac', 41, 0.4, ['. . . . . . . r . . . . . . r .']),
      sprayFloor: 41,
    }),
    struck(
      'keys',
      'Dashboard Keys',
      'epiano',
      48,
      0.6,
      ['. . a+c . . a+c . . . . a+c . . a+c . .'],
      {
        icon: 'electric_piano',
        light: ['. . a+c . . . . . . . . . . . . .'],
        ornament: line('epiano', 72, 0.25, ['. . . . . . . . c . . . . . . .']),
      },
    ),
    struck('clav', 'Clavinet', 'clav', 48, 0.8, RIFF, {
      icon: 'electric_piano',
      light: RIFF_LIGHT,
    }),
    struck('kick', 'Kick Drum', 'kick', 0, 1.0, ['x . . . . . x . . . x . . . . .'], {
      light: ['x . . . . . . . . . . . . . . .'],
    }),
    struck('horns', 'Car Horns', 'trumpet_stac', 60, 0.8, ['. . . . . . r r . . . . . . . .'], {
      icon: 'trumpet',
      light: ['. . . . . . r . . . . . . . . .'],
    }),

    // ── The back seat piles in ───────────────────────────────────────────
    struck('snare', 'Snare Drum', 'snare_kit', 0, 0.8, ['. . . . x . . . . . . . x . . x?'], {
      icon: 'snare_drum',
      light: ['. . . . x . . . . . . . x . . .'],
    }),
    struck('hats', 'Hi-Hats', 'hat_closed', 0, 0.4, ['x x? x x? x x? x x?'], {
      icon: 'cymbal',
      light: ['x . x .'],
    }),
    struck('openhat', 'Open Hat', 'hat_open', 0, 0.35, ['. . . . . . . x'], {
      icon: 'cymbal',
      light: ['. . . . . . . x'],
    }),
    struck('toms', 'Dashboard Toms', 'tom_lo', 0, 0.55, ['. . . . . . x x', '. . . . x . x x'], {
      icon: 'tom_toms',
      light: ['. . . . . . . x'],
    }),
    struck('rim', 'Rimshot', 'rimshot', 0, 0.4, ['. . . x . . . .'], {
      icon: 'snare_drum',
      light: ['. . . x'],
    }),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.4, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('congas', 'Congas', 'conga', 0, 0.55, ['x . x? x . x . x?'], {
      icon: 'congas',
      light: ['x . . x'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.4, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck(
      'wah',
      'Wah Guitar',
      'jazz_guitar',
      52,
      0.45,
      ['. a+c . a+c . . a+c . . a+c . a+c . . a+c .'],
      {
        icon: 'electric_guitar',
        light: ['. a+c . . . . . . . . . . . . . .'],
      },
    ),
    struck('sax', 'Roadside Sax', 'tenor_stac', 48, 0.5, ['. . . . . . . . r . . r . . . .'], {
      icon: 'saxophone',
      light: ['. . . . . . . . r . . . . . . .'],
    }),
    held('trombone', 'Trombone Stab', 'trombone_sus', 43, 0.45, ['t - - - s - - -'], {
      icon: 'trombone',
      light: ['t -'],
    }),
    held('organ', 'Radio Organ', 'organ', 50, 0.4, ['a+b+c - - -'], {
      light: ['a+c -'],
    }),
    struck('claps', 'Hand Claps', 'clap', 0, 0.45, ['. . . . x . . . . . . . x . . .'], {
      light: ['. . . . x . . . . . . . . . . .'],
    }),
  ],

  lineup: [
    'bass',
    'keys',
    'clav',
    'kick',
    'horns',
    'snare',
    'hats',
    'openhat',
    'toms',
    'rim',
    'cowbell',
    'congas',
    'tambourine',
    'wah',
    'sax',
    'trombone',
    'organ',
    'claps',
  ],

  // The last third: the bass pours on eighth notes, the hats open up and the clavinet runs the chord.
  finale: [
    line('ebass', 29, 0.5, ['r r r r r r r r']),
    line('hat_closed', 0, 0.35, ['x x x x x x x x']),
    line('clav', 48, 0.35, ['a . c . b . c .']),
  ],
  frenzy: tuttiFrenzy(60, 72, 41),

  // The inside of a car: tiny, nearly dry and bright from the first second; the band's own kit and keys play the set pieces.
  room: CABIN_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      swell: 'hat_open',
      crash: 'crash',
      ting: 'hat_closed',
      boom: 'tom_lo',
      thump: 'kick',
      bass: 'ebass',
      sustain: 'trombone_sus',
      pluck: 'epiano',
      chime: 'vibes',
      tap: 'epiano',
      knock: 'clav',
    },
    shifts: { chime: -12, pluck: -12, tap: -24 },
  },
};
