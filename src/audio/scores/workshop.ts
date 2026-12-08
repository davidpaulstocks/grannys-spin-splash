/**
 * Workshop: a garage rock band in A minor at 136 BPM, straight eighths, over
 * the four chords every garage band starts with (Am, F, C, G; the second time
 * round G and Em). The drums carry it: kick on one and three with a pickup,
 * the snare hard on two and four, hats driving in eighths, a crash at the top
 * of the form. The bass locks to the kick and the rhythm guitar chugs
 * palm-muted power chords on the same accents. Those two and the lead guitar
 * are act one with the drums; then organ, tambourine, handclaps, cowbell, toms,
 * cymbals and the anvil, and the soft colours (piano, sax, horns, a clean
 * guitar) last. Fifteen musicians for the fifteen spinners.
 *
 * The lead guitar plays Granny's theme as a riff. Each note of the tune is
 * struck hard on the beat and repeated as a muted ghost note, the way a
 * garage guitarist digs into a note while the amp holds it, and the long notes
 * of the tune are approached from the step below as a stand-in for the bend
 * (G into A, F into G). The first four bars state it, the rhythm section
 * leaves a gap at the end of bar four, and in the second half, at full speed,
 * a second guitar harmonises a third above it: the twin lead of every
 * stadium band.
 *
 * The guitars are the jazz band's guitar recordings played through the
 * engine's amp (`drive`): root and fifth together through it are a power
 * chord. A filter (`fx.fullness`) opens the band's tone as it fills.
 *
 * One tune: the lead plays it from the first bar to the last, the sax doubles
 * it an octave down and, in the second half, the clean guitar doubles it
 * (clean, in unison) and the second guitar a third above. Everything else keeps time.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { GARAGE_ROOM } from './rooms';
import { held, line, struck } from './shared';
import { GRANNY_THEME, GRANNY_THEME_THIRD_ABOVE } from './theme';

/** Bars in half the form: where the second guitar comes in. */
const HALF_FORM = 4;

/** The band's tone: a little dull with a few players, wide open with all fifteen. */
const GARAGE_AIR = { closedHz: 1400, openHz: 16000 } as const;

/** How hard the rhythm and lead guitars hit the amp. */
const RHYTHM_DRIVE = 0.85;
const LEAD_DRIVE = 0.7;

/** The drums are the loudest thing in the band; the snare is the loudest thing in the drums. */
const KICK_LEVEL = 1.15;
const SNARE_LEVEL = 1.05;

/** Accented, ghosted power chords locked to the kick: beats 1 and 3, the pickup before 3, and a palm-muted chug between. */
const CHUG: Bars = [
  'r!+f! r+f? r+f? r!+f! r!+f! r+f? r+f? r+f?',
  'r!+f! r+f? r+f? r!+f! r!+f! r+f? r+f? r+f?',
  'r!+f! r+f? r+f? r!+f! r!+f! r+f? r+f? r+f?',
  'r!+f! r+f? r+f? r!+f! r!+f! r+f? r!+f! r+f?',
];

/** The bass: roots in eighths, accented where the kick lands. */
const BASS_EIGHTHS: Bars = [
  'r! r r r! r! r r r',
  'r! r r r! r! r r r',
  'r! r r r! r! r r r',
  'r! r r o r! r o f',
];

/**
 * Granny's theme as a riff: every note struck on the beat and repeated as a
 * muted ghost, the long ones approached from the step below. Sixteen tokens a
 * bar (A minor: 5 is E, 1' is A, 3' is C).
 */
const RIFF: Bars = [
  "5! 5? . . 3 . 5 . 7 1'! . 1'? 5! . 5? .",
  "7! 7? . . 6 . 5 . 1' 2'! . 2'? 5! . 5? .",
  "3'! 3'? . . 2' . 1' . 6 7! . 7? 6! . 6? .",
  "6! 6? . . 1' . 6 . 5! . 5? . . . . .",
  "5! 5? . . 3 . 5 . 7 1'! . 1'? 3'! . 3'? .",
  "3'! 3'? . . 1' . 7 . 6! . 6? . 5! . 5? .",
  "6! 6? . . 5 . 6 . 7 1'! . 1'? 3'! . 3'? .",
  "2'! 2'? . . 1' . 7 . 1'! . 1'? . . . . .",
];

/** The tune, plain, as the sax and the second guitar double it: Granny's theme with its last bar brought home to A. */
const TUNE: Bars = [...GRANNY_THEME.slice(0, 7), "2' - 1' 7 1' - - -"];

/** What a barely-spinning lead plays of it: two notes a bar, ending on home. */
const TUNE_LIGHT: Bars = ["5 1'", "7 2'", "3' 7", '6 5', "5 1'", "3' 6", "6 1'", "2' 1'"];

/** The clean guitar doubles the tune, in unison and without the amp, through the second half. */
const DOUBLE_UP: Bars = ['.', '.', '.', '.', ...TUNE.slice(HALF_FORM)];

/** The second guitar waits out the first half, then sings the theme a third above the riff. */
const TWIN_HARMONY: Bars = ['.', '.', '.', '.', ...GRANNY_THEME_THIRD_ABOVE.slice(HALF_FORM)];

export const WORKSHOP_SCORE: Score = {
  id: 'workshop',
  bpm: 136,
  tonic: 'A',
  mode: 'minor',
  chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'Em'],
  swing: 0,
  trim: 1.05,
  fx: { fullness: GARAGE_AIR },

  bed: [
    line('ebass', 28, 0.3, ['r . . .']),
    line('hat_closed', 0, 0.2, ['x? x? x? x?']),
    line('organ', 48, 0.12, ['a+c - - -'], true),
  ],

  seats: [
    // ── The band: drums, bass, rhythm guitar, lead guitar ────────────────
    struck(
      'drums',
      'Drum Kit',
      'kick',
      0,
      KICK_LEVEL,
      ['x . . x x . . .', 'x . . x x . . .', 'x . . x x . . .', 'x . . x x . x .'],
      {
        icon: 'drum_kit',
        light: ['x . . . x . . .'],
        with: [
          // The backbeat: snare hard on two and four, a fill every fourth bar.
          line('snare_kit', 0, SNARE_LEVEL, [
            '. . x! . . . x! .',
            '. . x! . . . x! .',
            '. . x! . . . x! .',
            '. . x! . . x x! x!',
          ]),
          line('hat_closed', 0, 0.45, ['x x x x x x x x']),
          // A crash at the top of the form, and again at the top of the second half.
          line('crash', 0, 0.5, [
            'x . . .',
            '. . . .',
            '. . . .',
            '. . . .',
            'x? . . .',
            '. . . .',
            '. . . .',
            '. . . .',
          ]),
        ],
        ornament: line('rimshot', 0, 0.4, ['. . . . . . . x']),
        spray: 'snare_kit',
      },
    ),
    struck('bass', 'Bass Guitar', 'ebass', 28, 0.9, BASS_EIGHTHS, {
      light: ['r . r . r . r .'],
      sprayFloor: 40,
    }),
    struck('rhythm', 'Rhythm Guitar', 'jazz_guitar', 40, 0.45, CHUG, {
      light: ['r+f . . . r+f . . .'],
      drive: RHYTHM_DRIVE,
      ornament: line('jazz_guitar', 52, 0.3, ['o . . o o . . .']),
      sprayFloor: 40,
    }),
    struck('lead', 'Lead Guitar', 'jazz_guitar', 57, 1.1, RIFF, {
      light: TUNE_LIGHT,
      drive: LEAD_DRIVE,
      // At full speed a second guitar joins a third above through the second half.
      ornament: line('jazz_guitar', 57, 0.5, TWIN_HARMONY, false, LEAD_DRIVE),
      sprayFloor: 57,
    }),

    // ── The second wave ──────────────────────────────────────────────────
    held('organ', 'Organ', 'organ', 53, 0.45, ['a+b+c - - - a+b+c - . .'], {
      light: ['a+c -'],
    }),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.59, ['x x? x x? x x? x x?'], {
      light: ['. x . x'],
    }),
    struck('claps', 'Handclaps', 'clap', 0, 0.85, ['. . x . . . x .'], {
      light: ['. x . x'],
    }),
    struck('cowbell', 'Cowbell', 'cowbell', 0, 0.64, ['x . x . x . x .'], {
      light: ['x . . . x . . .'],
    }),
    struck('toms', 'Tom-Toms', 'tom_lo', 0, 0.6, ['. . . .', '. . . . x . x x'], {
      light: ['. . . .', '. . . . . . x .'],
      with: [line('tom_hi', 0, 0.55, ['. . . .', '. . . . . x . .'])],
      spray: 'tom_hi',
    }),
    struck('cymbals', 'Cymbals', 'hat_open', 0, 0.72, ['. . . . . . . x'], {
      light: ['. . . .'],
      with: [line('crash', 0, 0.34, ['x . . .', '. . . .', '. . . .', '. . . .'])],
    }),

    // ── The workshop itself ──────────────────────────────────────────────
    struck('anvil', 'Anvil & Woodblocks', 'claves', 0, 0.77, ['x . x? . x . x? x?'], {
      light: ['x . . . x . . .'],
      with: [line('anvil', 0, 0.34, ['. . . .', '. . x .'])],
    }),

    // ── The soft colours, last ───────────────────────────────────────────
    struck('piano', 'Piano', 'piano', 60, 0.3, ['. a+c . a+c . a+c . a+c'], {
      light: ['. a+c . a+c'],
    }),
    struck('sax', 'Saxophone', 'tenor_stac', 45, 0.6, TUNE, {
      light: TUNE_LIGHT,
    }),
    struck(
      'horns',
      'Horns',
      'trumpet_stac',
      57,
      0.5,
      ['a+c . . a+c . . . .', '. . . . a+c . a+c .'],
      {
        light: ['a+c . . . . . . .', '. . . .'],
        with: [line('trombone_stac', 45, 0.4, ['r . . r . . . .', '. . . . r . r .'])],
      },
    ),
    struck('clean', 'Second Guitar', 'jazz_guitar', 57, 0.35, DOUBLE_UP, {
      light: ['.', '.', '.', '.', "5 1'", "3' 6", "6 1'", "2' 1'"],
    }),
  ],

  lineup: [
    'drums',
    'bass',
    'rhythm',
    'lead',
    'organ',
    'tambourine',
    'claps',
    'cowbell',
    'toms',
    'cymbals',
    'anvil',
    'piano',
    'sax',
    'horns',
    'clean',
  ],

  // The last third: a snare and tom build that climbs every four bars, and the hats open up.
  finale: [
    line('hat_open', 0, 0.4, ['. x . x . x . x']),
    line('snare_kit', 0, 0.6, [
      '. . x . . . x .',
      '. . x . . . x .',
      '. . x . . . x x',
      'x x x x x x x x',
    ]),
    line('tom_lo', 0, 0.6, [
      '. . . . . . . .',
      '. . . . . . . .',
      '. . . . . . x x',
      '. . x x x x x x',
    ]),
    line('tom_hi', 0, 0.55, [
      '. . . . . . . .',
      '. . . . . . . .',
      '. . . . x x . .',
      'x x . . . . . .',
    ]),
  ],

  // Frenzy is the last chorus: a crash on every bar, the kit on four-on-the-floor,
  // and both guitars and the bass in unison on the riff.
  frenzy: [
    line('crash', 0, 0.55, ['x . . .']),
    line('kick', 0, KICK_LEVEL, ['x x x x']),
    line('snare_kit', 0, SNARE_LEVEL, ['. x! . x!']),
    line('hat_open', 0, 0.45, ['. x . x']),
    line('tom_lo', 0, 0.6, ['. . . . . . x x']),
    line('jazz_guitar', 40, 0.45, CHUG, false, RHYTHM_DRIVE),
    line('jazz_guitar', 57, 0.6, RIFF, false, LEAD_DRIVE),
    line('ebass', 28, 1.0, BASS_EIGHTHS),
  ],

  // A dry garage; the band's own kit, organ and guitar play the fanfare, the closing chord and the chimes.
  room: GARAGE_ROOM,
  palette: {
    instruments: {
      roll: 'snare_kit',
      swell: 'hat_open',
      crash: 'crash',
      shimmer: 'hat_open',
      ting: 'hat_closed',
      boom: 'tom_lo',
      thump: 'kick',
      bass: 'ebass',
      sustain: 'organ',
      pad: 'organ',
      lead: 'jazz_guitar',
      pluck: 'piano',
      chime: 'piano',
      tap: 'piano',
      knock: 'jazz_guitar',
    },
    shifts: { pad: -12, lead: -12, pluck: -12, chime: -12, tap: -24 },
    leadDrive: LEAD_DRIVE,
  },
};
