/**
 * Disco: seventies disco in D minor at 118 BPM, four on the floor.
 *
 * The band the owner heard and liked is kept seat for seat (twenty musicians
 * and the mirror ball), and reworked on 2026-12-08 so there is one tune:
 *
 *  - The tune is Granny's theme sung by the disco strings, a synthesised
 *    string section with a real violin on the octave above (`ornament`, at
 *    full speed), the way a disco arranger writes strings: in octaves, long
 *    notes, and a falling run at the end of the phrase (bar four). It plays all
 *    eight bars and settles on the home note.
 *  - Two others double it: the glockenspiel an octave up and the flute a third
 *    above, both in the second half only.
 *  - Everybody else keeps out of the way. The kick plays four on the floor and
 *    the whole band ducks under it (`fx.duck`), the open hi-hat plays the
 *    off-beats, the bass bounces from the root to its octave in eighths, the
 *    guitar chops the chord on the off-beats, the electric piano holds it, the
 *    snare and claps mark two and four, and the horns stab together on the last
 *    off-beat of every other bar.
 *
 * Line-up: the bass, the kick, the hi-hat and the strings first, so the first
 * gig already sounds like the dance floor.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { BALLROOM_ROOM } from './rooms';
import { held, line, struck } from './shared';
import { GRANNY_THEME, GRANNY_THEME_LIGHT, GRANNY_THEME_THIRD_ABOVE } from './theme';

/**
 * The harmony is the lush kind disco is made of (sevenths on every chord, and a turnaround through A
 * minor 7 that pulls the last bar back to the top), the electric piano holds those sevenths, and the
 * octave bass walks up into every fourth bar instead of looping the same bar for ever.
 */
const OCTAVE_BASS: Bars = [
  'r o r o r o r o',
  'r o r o r o r o',
  'r o r o r o r o',
  'r o r o r o t f',
];
const EPIANO_COMP: Bars = ['. t+f+s . . . t+f+s . .', '. t+f+s . . t+f+s . t+f+s .'];

/** Granny's theme with a falling string run at the end of the fourth bar and the last bar settled on the home note. */
const STRING_TUNE: Bars = [
  ...GRANNY_THEME.slice(0, 3),
  "6 - 1' 6 5 - 4 3",
  ...GRANNY_THEME.slice(4, 7),
  "2' - - 1' 7 - 1' -",
];
/** A third above the tune in the last four bars (the flute), the last bar settled too. */
const FLUTE_THIRD: Bars = [
  '.',
  '.',
  '.',
  '.',
  ...GRANNY_THEME_THIRD_ABOVE.slice(4, 7),
  "4' - - 3' 2' - 3' -",
];
/** The glockenspiel an octave above the strings in the last four bars. */
const GLOCK_OCTAVE: Bars = ['.', '.', '.', '.', ...STRING_TUNE.slice(4)];

/** Everything dips under each kick: the pump. */
const PUMP = { seats: ['kick', 'floor'], depth: 0.4, attackMs: 4, releaseMs: 160 } as const;
/** A little muffled with a few dancers, the full ballroom with the whole band. */
const BALLROOM_AIR = { closedHz: 1200, openHz: 18000 } as const;
/** The last off-beat of the bar, in sixteen steps: where the horn section stabs. */
const STAB_BAR = (tone: string): string => `. . . . . . . . . . . . . . ${tone} .`;

export const DISCO_SCORE: Score = {
  id: 'disco',
  bpm: 118,
  tonic: 'D',
  mode: 'minor',
  chords: ['Dm7', 'Dm7', 'Bbmaj7', 'C', 'Dm7', 'Gm7', 'Bbmaj7', 'C Am7'],
  swing: 0,
  trim: 1.2,
  fx: { duck: PUMP, fullness: BALLROOM_AIR },

  bed: [
    line('ebass', 26, 0.3, ['r . . . r . . .']),
    { ...line('kick', 0, 0.3, ['x x x x']), id: 'floor' },
    line('viola_sus', 53, 0.16, ['a+c - a+c -'], true),
  ],

  seats: [
    // ── The groove ───────────────────────────────────────────────────────
    struck('bass', 'Bass Guitar', 'ebass', 26, 1.06, OCTAVE_BASS, {
      light: ['r . r . r . r .'],
      ornament: line('ebass_stac', 38, 0.4, ['. . . r . . . r . . . r . . r r']),
      sprayFloor: 38,
    }),
    struck('kick', 'Kick Drum', 'kick', 0, 1.19, ['x x x x'], {
      light: ['x . x .'],
    }),
    struck('hats', 'Hi-Hats', 'hat_open', 0, 0.6, ['. x . x . x . x'], {
      light: ['. . . x . . . x'],
      with: [line('hat_closed', 0, 0.3, ['x? . x? . x? . x? .'])],
    }),
    held('strings', 'Disco Strings', 'syn_strings', 62, 1.4, STRING_TUNE, {
      icon: 'violin',
      light: GRANNY_THEME_LIGHT,
      ornament: line('violin_sus', 74, 0.6, STRING_TUNE, true),
    }),

    // ── The band fills out ───────────────────────────────────────────────
    held('guitar', 'Rhythm Guitar', 'jazz_guitar', 57, 0.6, ['. a+c . a+c . a+c . a+c'], {
      light: ['. . a+c .'],
    }),
    struck('snare', 'Snare & Claps', 'snare_kit', 0, 0.85, ['. x . x'], {
      light: ['. . . x'],
      with: [line('clap', 0, 0.45, ['. x . x'])],
    }),
    struck('epiano', 'Electric Piano', 'epiano', 53, 0.5, EPIANO_COMP, {
      light: ['. . . t+f+s . . . .'],
    }),
    struck('congas', 'Congas', 'conga', 0, 0.36, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck(
      'trumpet',
      'Trumpet',
      'trumpet_stac',
      62,
      0.7,
      ['.', STAB_BAR('o'), '.', STAB_BAR('o')],
      {
        light: ['.', STAB_BAR('o'), '.', '.'],
      },
    ),
    struck('clav', 'Clavinet', 'clav', 50, 0.4, ['. r . . . r . .'], {
      light: ['. . r .'],
    }),

    // ── The horn section and the toys ────────────────────────────────────
    struck('sax', 'Saxophone', 'tenor_stac', 50, 0.7, ['.', STAB_BAR('r'), '.', STAB_BAR('r')], {
      light: ['.', STAB_BAR('r'), '.', '.'],
    }),
    struck(
      'trombone',
      'Trombone',
      'trombone_stac',
      50,
      0.7,
      ['.', STAB_BAR('f'), '.', STAB_BAR('f')],
      {
        light: ['.', STAB_BAR('f'), '.', '.'],
      },
    ),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.5, ['x . . .'], {
      light: ['x . . .'],
      with: [line('claves', 0, 0.3, ['. . x .'])],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.5, ['. . . x . . . x'], {
      light: ['. . . x . . . .'],
    }),
    struck('chops', 'Violins', 'violin_spic', 62, 0.4, ['. . a+c . . . a+c .'], {
      light: ['. . a+c .'],
    }),

    // ── The top of the mix ───────────────────────────────────────────────
    struck('glock', 'Glockenspiel', 'glock', 74, 0.5, GLOCK_OCTAVE, {
      light: ['.', '.', '.', '.', ...GRANNY_THEME_LIGHT.slice(4)],
    }),
    struck('harp', 'Harp', 'harp', 50, 0.35, ['r f o f'], {
      light: ['r . o .'],
    }),
    held('violas', 'Violas', 'viola_sus', 53, 0.4, ['a+b - a+c -'], {
      light: ['b -'],
    }),
    held('flute', 'Flute', 'flute_sus', 62, 0.5, FLUTE_THIRD, {
      light: ['.', '.', '.', '.', "7 5'", "5' 2'", "1' 5'", "4' 3'"],
    }),
    held('cellos', 'Cellos', 'cello_sus', 38, 0.5, ['z - - f'], {
      light: ['z -'],
    }),

    // ── The mirror ball ──────────────────────────────────────────────────
    struck('mirrorball', 'Mirror Ball', 'triangle', 0, 0.5, ['x . x .'], {
      icon: 'mirror_ball',
      light: ['. . x .'],
      with: [line('bell_tree', 0, 0.3, ['x . . .', '.', '.', '.'])],
    }),
  ],

  lineup: [
    'bass',
    'kick',
    'hats',
    'strings',
    'guitar',
    'snare',
    'epiano',
    'congas',
    'trumpet',
    'clav',
    'sax',
    'trombone',
    'cowbell',
    'tambourine',
    'chops',
    'glock',
    'harp',
    'violas',
    'flute',
    'cellos',
    'mirrorball',
  ],

  // The last third: driving strings, a tambourine, and a snare pick-up into every bar.
  finale: [
    line('violin_spic', 62, 0.4, ['a c b c a c b c']),
    line('tambourine', 0, 0.3, ['x x? x x? x x? x x?']),
    line('snare_kit', 0, 0.32, ['. . . . . . . . . . . . x? x? x x']),
  ],

  // Frenzy is the breakdown's payoff: crash, the whole horn section hitting together, bells on top.
  frenzy: [
    line('crash', 0, 0.36, ['x . . .', '. . . .']),
    { ...line('kick', 0, 0.85, ['x x x x']), id: 'floor' },
    line('clap', 0, 0.55, ['. x . x']),
    line('trumpet_stac', 62, 0.5, ['a+c . . a+c . . a+c . a+c . . a+c . a+c . .']),
    line('tenor_stac', 50, 0.5, ['r . . r . . r . r . . r . f . .']),
    line('glock', 74, 0.3, ["a b c d a b c d a' b' c' d a' b' c' d"]),
    line('conga', 0, 0.4, ['x . x x . x x . x . x x . x x .']),
  ],

  // A big glossy room; the dance band's own voices for the fanfare, the closing chord and the star chimes.
  room: BALLROOM_ROOM,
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
      tap: 'epiano',
      knock: 'clav',
    },
    shifts: { pluck: -12, tap: -24 },
  },
};
