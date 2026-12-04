/**
 * Space Station — a floating synth-pop band in F-sharp minor at 124 BPM,
 * weightless on top and pulsing underneath. An electric bass pumps eighth
 * notes, an electric piano chops the off-beats, and the tune is a vibraphone
 * melody that hops up each bar's chord round an eight-bar form (F-sharp minor,
 * D, A, E, F-sharp minor, D, E, home). A kick and hi-hats keep the pulse, a
 * clavinet riffs, glockenspiel blips answer from orbit, and strings, an organ
 * pad and the rest of the crew make the station hum. Eighteen musicians for
 * the eighteen spinners of the Grand Concert.
 *
 * Made only from instruments already recorded (the rhythm section, the jazz
 * combo and the orchestra), so the band costs no download.
 *
 * Line-up: bass, electric piano and vibraphone first (a root, a harmony and a
 * tune), then the kick and the hi-hats, so five already sound like a track.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { STATION_ROOM } from './rooms';
import { held, line, struck, tuttiFrenzy } from './shared';

/** The vibraphone's melody: scale degrees of F-sharp minor, shaped to each bar's chord (F#m, D, A, E, F#m, D, E, F#m). */
const ORBIT_TUNE: Bars = [
  '1 . 3 5 . 5 3 .',
  "6 . 6 1' . 3' . 1'",
  '3 . 5 . 7 . 5 .',
  "7 . 2' . 4' . 2' .",
  '1 . 3 5 . 5 3 .',
  "6 . 6 1' . 3' . 1'",
  "7 . 7 2' . 4' . 2'",
  "1' . 5 . 3 . 1 .",
];

/** The melody with only its landing notes: what the vibraphone plays while its spinner is still slow. */
const ORBIT_LIGHT: Bars = [
  '1 . . . 5 . . .',
  "6 . . . 3' . . .",
  '3 . . . 7 . . .',
  "7 . . . 4' . . .",
  '1 . . . 5 . . .',
  "6 . . . 3' . . .",
  "7 . . . 4' . . .",
  "1' . . . 1 . . .",
];

export const SPACE_SCORE: Score = {
  id: 'space',
  bpm: 124,
  tonic: 'F#',
  mode: 'minor',
  chords: ['F#m', 'D', 'A', 'E', 'F#m', 'D', 'E', 'F#m'],
  swing: 0,
  // Levelled against the other bands by the offline render (docs/BANDS.md).
  trim: 0.9,

  bed: [
    line('ebass', 28, 0.3, ['r . . . r . . .']),
    line('hat_closed', 0, 0.14, ['. x . x']),
    line('epiano', 48, 0.12, ['a+c . . .']),
  ],

  seats: [
    // ── The opening trio and the pulse: a root, a harmony, a tune ────────
    struck('bass', 'Pulse Bass', 'ebass', 28, 1.05, ['r r o r r r o r', 'r r o r r o r f'], {
      icon: 'bass_guitar',
      light: ['r . . . r . . .'],
      ornament: line('ebass_stac', 40, 0.4, ['. . . r . . . r']),
      sprayFloor: 40,
    }),
    struck('keys', 'Cosmic Keys', 'epiano', 48, 0.6, ['. a+c . a+c . a+c . a+c'], {
      light: ['. . . a+c . . . a+c'],
      ornament: line('epiano', 72, 0.25, ['. . . . c . . .']),
    }),
    struck('vibes', 'Star Vibes', 'vibes', 60, 0.8, ORBIT_TUNE, {
      icon: 'vibraphone',
      light: ORBIT_LIGHT,
      ornament: line('vibes', 72, 0.3, ['. . . . . . c .']),
    }),
    struck('kick', 'Pulse Kick', 'kick', 0, 0.95, ['x . . . x . . x'], {
      light: ['x . . .'],
    }),
    struck('hats', 'Hi-Hats', 'hat_closed', 0, 0.45, ['. x . x . x . x'], {
      light: ['. x . .'],
      ornament: line('hat_open', 0, 0.3, ['. . . . . . . x']),
    }),

    // ── The rest of the crew ─────────────────────────────────────────────
    struck('clav', 'Clavinet', 'clav', 48, 0.5, ['. a . . a . a .'], {
      icon: 'electric_piano',
      light: ['. a . .'],
    }),
    struck('blips', 'Satellite Blips', 'glock', 77, 0.45, ['. . . d . . c .', '. . . . . . . .'], {
      light: ['. . . d . . . .'],
    }),
    struck('snare', 'Laser Snare', 'snare_kit', 0, 0.6, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('clap', 'Airlock Clap', 'clap', 0, 0.4, ['. . x . . . x .'], {
      light: ['. . . .'],
    }),
    struck('openhat', 'Open Hat', 'hat_open', 0, 0.35, ['. . x . . . x .'], {
      icon: 'cymbal',
      light: ['. . x .'],
    }),
    struck('toms', 'Rocket Toms', 'tom_hi', 0, 0.5, ['. . . . . . x x', '. . . . x . x .'], {
      icon: 'tom_toms',
      light: ['. . . . . . . x'],
    }),
    struck('crash', 'Supernova', 'crash', 0, 0.45, ['x . . .', '. . . .', '. . . .', '. . . .'], {
      icon: 'cymbal',
      light: ['x . . .', '. . . .', '. . . .', '. . . .'],
    }),
    held('strings', 'Orbit Strings', 'violin_sus', 62, 0.5, ['c - - - b - - -'], {
      icon: 'violin',
      light: ['c -'],
    }),
    held('pad', 'Nebula Pad', 'organ', 50, 0.4, ['a+b+c - - -'], {
      icon: 'organ',
      light: ['a+c -'],
    }),
    struck('marimba', 'Moon Marimba', 'marimba', 60, 0.45, ['r . f . o . f .'], {
      light: ['r . . . f . . .'],
    }),
    struck('shaker', 'Star Shaker', 'shaker', 0, 0.4, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    struck('rim', 'Rimshot', 'rimshot', 0, 0.4, ['. . . x . . . .'], {
      icon: 'snare_drum',
      light: ['. . . x'],
    }),
    held('flute', 'Comet Flute', 'flute_sus', 72, 0.4, ['. . . . . . . .', 'c - - - b - - -'], {
      icon: 'flute',
      light: ['. .', 'c -'],
    }),
  ],

  lineup: [
    'bass',
    'keys',
    'vibes',
    'kick',
    'hats',
    'clav',
    'blips',
    'snare',
    'clap',
    'openhat',
    'toms',
    'crash',
    'strings',
    'pad',
    'marimba',
    'shaker',
    'rim',
    'flute',
  ],

  // The last third: the bass pumps every eighth, the hats open up and the keys arpeggiate.
  finale: [
    line('ebass', 30, 0.5, ['r r r r r r r r']),
    line('hat_closed', 0, 0.35, ['x x x x x x x x']),
    line('epiano', 60, 0.35, ['a c b c a c b c']),
  ],
  frenzy: tuttiFrenzy(60, 72, 36),

  // A metal station, crisp and a little ringing, bright from the first second; its own kit and keys play the set pieces.
  room: STATION_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      swell: 'hat_open',
      crash: 'crash',
      ting: 'hat_closed',
      boom: 'tom_lo',
      thump: 'kick',
      bass: 'ebass',
      sustain: 'cello_sus',
      pluck: 'epiano',
      chime: 'vibes',
      tap: 'epiano',
      knock: 'clav',
    },
    shifts: { chime: -12, pluck: -12, tap: -24 },
  },
};
