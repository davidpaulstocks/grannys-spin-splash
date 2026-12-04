/**
 * Office — a lounge-swing band in D-flat major at 104 BPM, swung, smooth and
 * a little bit cheeky, like the music in a lift. An upright bass walks, a
 * vibraphone comps the chords, a brush on the snare shuffles, and the tune is
 * a relaxed clarinet that sighs up and down each bar's seventh chord round an
 * eight-bar form (D-flat, G-flat, F minor, B-flat minor, E-flat minor, A-flat,
 * home). Finger clicks and a desk bell are the percussion, and a piano, muted
 * trumpet, sax, guitar and the rest of the department join in. Eighteen
 * musicians for the eighteen spinners of the Grand Concert.
 *
 * Written only for instruments already recorded (the jazz combo and the
 * orchestra), so the band costs no download. Swung scores keep to eighth
 * notes: only off-beat eighths are delayed.
 *
 * Line-up: bass, vibraphone and clarinet first (a root, a harmony and a tune),
 * then the brushes and the clicks, so five already sound like a lounge.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { LOUNGE_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** Triplet swing: the off-beat eighth lands two-thirds of the way through the beat. */
const TRIPLET_SWING = 1 / 6;

/** The clarinet's tune: scale degrees of D-flat major, shaped to each bar's chord (Dbmaj7, Gbmaj7, Fm7, Bbm7, Ebm7, Ab7, Dbmaj7, Ab7). */
const LOUNGE_TUNE: Bars = [
  "3 - 5 7 1' - 7 5",
  "6 - 4 - 1' - 3' -",
  "5 - 7 - 2' - 3' 2'",
  "1' - 6 - 3 - 5 -",
  "6 - 4 6 1' - 6 -",
  "5 - 7 - 2' - 4' 2'",
  "1' - 3' 1' 5 - 3 -",
  '7 - 5 - 4 - 2 .',
];

/** The tune with only its landing notes: what the clarinet plays while its spinner is still slow. */
const LOUNGE_LIGHT: Bars = ["3 1'", "6 1'", "5 3'", "1' 3", "6 1'", "5 2'", "1' 3", '7 4'];

export const OFFICE_SCORE: Score = {
  id: 'office',
  bpm: 104,
  tonic: 'Db',
  mode: 'major',
  chords: ['Dbmaj7', 'Gbmaj7', 'Fm7', 'Bbm7', 'Ebm7', 'Ab7', 'Dbmaj7', 'Ab7'],
  swing: TRIPLET_SWING,

  bed: [
    line('jazz_bass', 28, 0.3, ['r . . .']),
    line('hat_chick', 0, 0.26, ['. x . x']),
    line('vibes', 55, 0.14, ['a+c . . .']),
  ],

  seats: [
    // ── The opening trio and the shuffle: a root, a harmony, a tune ──────
    struck('bass', 'Upright Bass', 'jazz_bass', 28, 0.9, ['r t f t', 'f s o s'], {
      light: ['r . f .'],
      sprayFloor: 40,
    }),
    struck('vibes', 'Vibraphone', 'vibes', 55, 0.6, ['a+c . . a+c . . . .'], {
      light: ['a+c . . . . . . .'],
      ornament: line('vibes', 72, 0.28, ['. . . . . . c .']),
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 55, 0.85, LOUNGE_TUNE, {
      light: LOUNGE_LIGHT,
      ornament: line('clarinet_stac', 67, 0.3, ['. . . . . . c .']),
    }),
    struck('brushes', 'Brushes', 'brush_snare', 0, 0.5, ['x . . x x . . x'], {
      light: ['. x . x'],
      with: [line('brush_swirl', 0, 0.3, ['x . x .'])],
    }),
    struck('clicks', 'Finger Clicks', 'sidestick', 0, 0.5, ['. . . x . . x .'], {
      icon: 'snare_drum',
      light: ['. . . x'],
    }),

    // ── The department joins in ──────────────────────────────────────────
    struck('piano', 'Piano', 'piano', 48, 0.5, ['t+s . . t+s . . . .'], {
      light: ['t+s . . . . . . .'],
      ornament: line('piano', 60, 0.3, ['. . . . . . t+s .']),
    }),
    held(
      'trumpet',
      'Muted Trumpet',
      'trumpet_mute',
      60,
      0.55,
      ['. . . . . . s o', 't - . . . . . .'],
      {
        light: ['. . . . . . . o', '. . . .'],
      },
    ),
    held('sax', 'Tenor Sax', 'tenor_sus', 48, 0.6, ['b - - - c - - -'], {
      light: ['b -'],
    }),
    struck('guitar', 'Jazz Guitar', 'jazz_guitar', 52, 0.4, ['a+c a+c a+c a+c'], {
      icon: 'acoustic_guitar',
      light: ['. a+c . a+c'],
    }),
    struck('ride', 'Ride Cymbal', 'ride', 0, 0.42, ['x . x x x . x x'], {
      icon: 'cymbal',
      light: ['x x x x'],
      ornament: line('ride_bell', 0, 0.22, ['x . . .', '. . . .']),
    }),
    struck('chick', 'Hat Chick', 'hat_chick', 0, 0.35, ['. x . x'], {
      icon: 'cymbal',
      light: ['. . . x'],
    }),
    struck('kick', 'Soft Kick', 'kick_soft', 0, 0.5, ['x? x? x? x?'], {
      light: ['x . . .'],
    }),
    struck('snaps', 'Finger Snaps', 'clap', 0, 0.34, ['. x . x'], {
      light: ['. . . x'],
    }),
    struck('bell', 'Desk Bell', 'glock', 77, 0.5, ['d . . . . . . .', '. . . . . c . .'], {
      light: ['d . . . . . . .'],
    }),
    struck('typewriter', 'Typewriter', 'claves', 0, 0.4, ['x . x x . x . .'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
    held('trombone', 'Boss Trombone', 'trombone_sus', 43, 0.45, ['t - - - s - - -'], {
      icon: 'trombone',
      light: ['t -'],
    }),
    struck('flute', 'Flute', 'flute_stac', 72, 0.4, ['. . . . . . c d', 'b . . . . . . .'], {
      light: ['. . . . . . . d', '. . . .'],
    }),
    held('cello', 'Water Cooler Cello', 'cello_sus', 43, 0.45, ['z - - - f - - -'], {
      icon: 'cello',
      light: ['z -'],
    }),
  ],

  lineup: [
    'bass',
    'vibes',
    'clarinet',
    'brushes',
    'clicks',
    'piano',
    'trumpet',
    'sax',
    'guitar',
    'ride',
    'chick',
    'kick',
    'snaps',
    'bell',
    'typewriter',
    'trombone',
    'flute',
    'cello',
  ],

  // The last third: the ride goes to straight eighths and the vibes stab every off-beat.
  finale: [
    line('ride', 0, 0.3, ['x x x x x x x x']),
    line('vibes', 60, 0.3, ['. a+c . a+c . a+c . a+c']),
    line('sidestick', 0, 0.3, ['. . x . . . x .']),
  ],

  // Frenzy is a shout chorus: clarinet and muted trumpet riffing over a bell and claps.
  frenzy: [
    line('clarinet_stac', 55, 0.55, ['r . r t f . o .']),
    line('trumpet_mute', 60, 0.5, ['. o . o s . f .']),
    line('triangle', 0, 0.34, ['x x x x']),
    line('kick_soft', 0, 0.7, ['x x x x']),
    line('clap', 0, 0.5, ['. x . x']),
    line('piano', 48, 0.45, ['t+s . t+s . t+s . t+s .']),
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
