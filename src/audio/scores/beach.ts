/**
 * Beach — a laid-back island band in B-flat major at 92 BPM, sunny and
 * off-beat: a gentle reggae skank. The bass drops its weight on the third beat
 * (the "one drop"), the guitar chops on every off-beat, and the tune is a
 * singable vibraphone line over an eight-bar form (B-flat, E-flat, B-flat,
 * G minor, E-flat, F). Congas, shakers, a steel-drum marimba and a bubbling
 * electric piano fill in the rest of the beach party. Eighteen musicians for
 * the eighteen spinners of the Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra, the jazz
 * combo and the rhythm section), so the band costs no download.
 *
 * Line-up: bass, skank guitar and vibraphone first (a root, a harmony and a
 * tune), then the congas and the shaker, so five already sound like a beach.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { LAGOON_ROOM } from './rooms';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/** A lilt: off-beat eighths a twelfth of a bar late, the sway of a reggae skank. */
const ISLAND_SWING = 1 / 12;

/** The vibraphone's tune: scale degrees of B-flat major, shaped to each bar's chord (Bb, Bb, Eb, Eb, Bb, Gm, Eb, F). */
const VIBES_TUNE: Bars = [
  '5 . 3 5 6 . 5 3',
  '1 . 3 . 5 . . .',
  "6 . 4 6 1' . 6 .",
  '4 . 6 . 4 . . .',
  '5 . 3 5 6 . 5 3',
  "6 . 1' . 3' . 1' .",
  "6 . 4 . 6 . 1' .",
  "5 . 7 5 2' . . .",
];

/** The tune with only its landing notes: what the vibraphone plays while its spinner is still slow. */
const VIBES_LIGHT: Bars = [
  '5 . . . 6 . . .',
  '1 . . . 5 . . .',
  "6 . . . 1' . . .",
  '4 . . . 4 . . .',
  '5 . . . 6 . . .',
  "6 . . . 3' . . .",
  "6 . . . 1' . . .",
  "5 . . . 2' . . .",
];

export const BEACH_SCORE: Score = {
  id: 'beach',
  bpm: 92,
  tonic: 'Bb',
  mode: 'major',
  chords: ['Bb', 'Bb', 'Eb', 'Eb', 'Bb', 'Gm', 'Eb', 'F'],
  swing: ISLAND_SWING,

  bed: [
    line('ebass', 28, 0.3, ['. . . . z . . .']),
    line('shaker', 0, 0.14, ['x? x? x? x?']),
    line('vibes', 55, 0.14, ['a+c . . .']),
  ],

  seats: [
    // ── The opening trio and the beat: a root, a harmony, a tune ─────────
    struck('bass', 'Island Bass', 'ebass', 28, 1.05, ['. . . . z . z .', '. . . . z . f .'], {
      light: ['. . . . z . . .'],
      ornament: line('ebass_stac', 40, 0.4, ['. . . . . . . z']),
      sprayFloor: 40,
    }),
    struck('skank', 'Skank Guitar', 'jazz_guitar', 55, 0.6, ['. a+c . a+c . a+c . a+c'], {
      icon: 'acoustic_guitar',
      light: ['. . . a+c . . . a+c'],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 60, 0.8, VIBES_TUNE, {
      light: VIBES_LIGHT,
      ornament: line('vibes', 72, 0.3, ['. . . . c . . .']),
    }),
    struck('congas', 'Congas', 'conga', 0, 0.75, ['x . x? x . x . x?'], {
      light: ['x . . x'],
    }),
    struck('shaker', 'Shaker', 'shaker', 0, 0.5, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),

    // ── The rest of the beach party ──────────────────────────────────────
    struck('steel', 'Steel Drum', 'marimba', 60, 0.55, ['. . r . f . o .', '. . t . f . r .'], {
      light: ['. . r . . . . .'],
    }),
    struck('piano', 'Bubble Keys', 'epiano', 48, 0.5, ['. . a+c . . . a+c .'], {
      light: ['. . . . . . a+c .'],
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 55, 0.5, ['. . . . t - f -', '. . t - f - o -'], {
      light: ['. . . . t - - -'],
    }),
    struck('claves', 'Claves', 'claves', 0, 0.5, ['x . . x . . x .'], {
      light: ['x . . .'],
    }),
    struck('bongos', 'Bongos', 'tom_hi', 0, 0.55, ['. . . x . x . x?'], {
      light: ['. . . x'],
    }),
    held('sax', 'Lazy Sax', 'tenor_sus', 48, 0.5, ['b - - - c - - -'], {
      light: ['b -'],
    }),
    held('cello', 'Cello', 'cello_sus', 43, 0.5, ['z - - - f - - -'], {
      light: ['z -'],
    }),
    struck('flute', 'Flute', 'flute_stac', 72, 0.45, ['. . . . . a c b', '. . . . . c b a'], {
      light: ['. . . . . a . .'],
    }),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.4, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('shells', 'Sea Shells', 'sleighbells', 0, 0.4, ['. x . x . x . x'], {
      light: ['. x . x'],
    }),
    struck('kick', 'Sand Kick', 'kick_soft', 0, 0.55, ['. . . . x . . .'], {
      light: ['. . . . x . . .'],
    }),
    struck('chimes', 'Wind Chimes', 'glock', 77, 0.4, ['d . . . . . c .', '. . . . . . . .'], {
      light: ['d . . . . . . .'],
    }),
    struck(
      'crash',
      'Surf Crash',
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
    'skank',
    'vibes',
    'congas',
    'shaker',
    'steel',
    'piano',
    'clarinet',
    'claves',
    'bongos',
    'sax',
    'cello',
    'flute',
    'cowbell',
    'shells',
    'kick',
    'chimes',
    'crash',
  ],

  // The last third: spiccato strings, a soft timpani and tambourine drive the party on.
  finale: drivingFinale(70, 34),
  frenzy: tuttiFrenzy(60, 72, 34),

  // A lagoon under open sky: a little reverb off the water, bright from the start.
  room: LAGOON_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      swell: 'ride',
      shimmer: 'sleighbells',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'kick_soft',
      bass: 'ebass',
      sustain: 'clarinet_sus',
      pad: 'violin_sus',
      lead: 'trumpet_stac',
      pluck: 'harp',
      chime: 'vibes',
    },
    shifts: { chime: -12 },
  },
};
