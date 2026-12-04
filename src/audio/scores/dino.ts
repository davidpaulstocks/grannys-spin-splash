/**
 * Dinosaur Valley — a heavy, funny band in E minor at 90 BPM, all footsteps
 * and bellows. The tuba stomps the roots, low horns lean on the chords, and
 * the tune is a lumbering trombone riff that goes "dun dun DUN" up each
 * bar's chord round an eight-bar form (E minor, C, D, E minor, A minor, D, E
 * minor). A giant bass drum and timpani are the footsteps, a bassoon stomps
 * along, and a squeaky raptor clarinet, a pterodactyl flute and a rattle of
 * eggs make it silly. Eighteen musicians for the eighteen spinners of the
 * Grand Concert.
 *
 * Written only for instruments already recorded (the orchestra's sprite, the
 * jazz combo and the rhythm section), so the band costs no download.
 *
 * Line-up: tuba, cello and trombone first (a root, a harmony and a tune),
 * then the giant bass drum and the stomping bassoon, so five already sound
 * like something very large walking past.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { VALLEY_ROOM } from './rooms';
import { drivingFinale, held, line, struck, tuttiFrenzy } from './shared';

/** The trombone's stomp: scale degrees of E minor, shaped to each bar's chord (Em, Em, C, D, Em, Am, D, Em). */
const STOMP_TUNE: Bars = [
  '1 . 1 3 . . 5 .',
  '5 . 3 . 1 . . .',
  "6 . 6 1' . . 3' .",
  "7 . 7 2' . . 4' .",
  '1 . 1 3 . . 5 .',
  "4 . 4 6 . . 1' .",
  "7 . 7 2' . . 7 .",
  "1' . 5 . 3 . 1 .",
];

/** The stomp with only its landing notes: what the trombone plays while its spinner is still slow. */
const STOMP_LIGHT: Bars = [
  '1 . . . 5 . . .',
  '5 . . . 1 . . .',
  "6 . . . 3' . . .",
  "7 . . . 4' . . .",
  '1 . . . 5 . . .',
  "4 . . . 1' . . .",
  '7 . . . 7 . . .',
  "1' . . . 1 . . .",
];

export const DINO_SCORE: Score = {
  id: 'dino',
  bpm: 90,
  tonic: 'E',
  mode: 'minor',
  chords: ['Em', 'Em', 'C', 'D', 'Em', 'Am', 'D', 'Em'],
  swing: 0,
  // Levelled against the other bands by the offline render (docs/BANDS.md).
  trim: 1.28,

  bed: [
    line('horn_sus', 40, 0.14, ['a+c - a+c -'], true),
    line('tuba_stac', 28, 0.3, ['z . . .']),
    line('bass_drum', 0, 0.12, ['x? . . .']),
  ],

  seats: [
    // ── The opening trio and the footsteps: a root, a harmony, a tune ────
    struck('tuba', 'Big Tuba', 'tuba_stac', 28, 1.15, ['z . . . z . . .', 'z . . z . . z .'], {
      light: ['z . . .'],
      ornament: line('bassoon_stac', 40, 0.4, ['. . f . . . f .']),
      sprayFloor: 40,
    }),
    held('horns', 'Low Horns', 'horn_sus', 45, 0.6, ['a+c - - - b+c - - -'], {
      icon: 'french_horn',
      light: ['a -'],
    }),
    struck('trombone', 'Lumbering Trombone', 'trombone_stac', 52, 0.9, STOMP_TUNE, {
      light: STOMP_LIGHT,
      ornament: line('trombone_stac', 40, 0.4, ['r . . . . . . .']),
    }),
    struck(
      'bassdrum',
      'Giant Bass Drum',
      'bass_drum',
      0,
      1.1,
      ['x . . . x . . .', 'x . . x . . x .'],
      {
        light: ['x . . .'],
      },
    ),
    struck('bassoon', 'Stomping Bassoon', 'bassoon_stac', 40, 0.75, ['r . . r . . f .'], {
      light: ['r . . .'],
    }),

    // ── The rest of the herd ─────────────────────────────────────────────
    struck(
      'timpani',
      'Footstep Timpani',
      'timpani',
      36,
      0.85,
      ['r . . . r . . .', 'r . . . . . . r'],
      {
        icon: 'bass_drum',
        light: ['r . . .'],
      },
    ),
    struck('toms', 'Boulder Toms', 'tom_lo', 0, 0.7, ['. . . . . . x x', '. . . . x . x x'], {
      light: ['. . . . . . . x'],
      with: [line('tom_hi', 0, 0.45, ['. . . x . . . .'])],
    }),
    struck('kick', 'Rock Kick', 'kick', 0, 0.8, ['x . . . x . . .'], {
      light: ['x . . .'],
    }),
    struck('snare', 'Snare Drum', 'snare', 0, 0.6, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck(
      'cymbal',
      'Volcano Crash',
      'cymbal_crash',
      0,
      0.55,
      ['x . . .', '. . . .', '. . . .', '. . . .'],
      {
        icon: 'cymbal',
        light: ['x . . .', '. . . .', '. . . .', '. . . .'],
      },
    ),
    held('slide', 'Slide Trombone', 'trombone_sus', 46, 0.5, ['z - - - f - - -'], {
      icon: 'trombone',
      light: ['z -'],
    }),
    held('cello', 'Lumbering Cello', 'cello_sus', 36, 0.55, ['z - - - f - - -'], {
      icon: 'cello',
      light: ['z -'],
    }),
    struck('anvil', 'Rock Clank', 'anvil', 0, 0.5, ['. . . . x . . .', '. . . . . . x? .'], {
      light: ['. . . . x . . .'],
    }),
    struck('cowbell', 'Prehistoric Cowbell', 'cowbell', 0, 0.45, ['x . . . . . x .'], {
      light: ['x . . .'],
    }),
    struck(
      'raptor',
      'Raptor Clarinet',
      'clarinet_stac',
      70,
      0.5,
      ['. . . . . . c b', '. . . . b . c .'],
      {
        icon: 'clarinet',
        light: ['. . . . . . c .'],
      },
    ),
    struck(
      'pterodactyl',
      'Pterodactyl Flute',
      'flute_stac',
      72,
      0.45,
      ['. . . . . a c b', '. . . . . c b a'],
      {
        icon: 'flute',
        light: ['. . . . . a . .'],
      },
    ),
    struck('rattle', 'Egg Rattle', 'shaker', 0, 0.45, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
    struck('claves', 'Bone Claves', 'claves', 0, 0.45, ['x . . x . . x .'], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
  ],

  lineup: [
    'tuba',
    'cello',
    'trombone',
    'bassdrum',
    'bassoon',
    'timpani',
    'toms',
    'kick',
    'snare',
    'cymbal',
    'slide',
    'horns',
    'anvil',
    'cowbell',
    'raptor',
    'pterodactyl',
    'rattle',
    'claves',
  ],

  // The last third: spiccato strings, a pounding timpani and rattles stampede home.
  finale: drivingFinale(67, 36),
  frenzy: tuttiFrenzy(48, 72, 36),

  // A wide open valley, which hands the sound back from the cliffs; the herd's own brass and drums play the set pieces.
  room: VALLEY_ROOM,
  palette: {
    instruments: {
      shimmer: 'anvil',
      ting: 'cowbell',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'tuba_stac',
      sustain: 'horn_sus',
      lead: 'trombone_stac',
    },
    shifts: { lead: -12 },
  },
};
