/**
 * Wild West: a spaghetti western in D minor at 100 BPM.
 *
 * The sound is Morricone's, and it is made of a few things that never change.
 * A horse gallops: long, short, short, long, short, short (the toms, "x . x x"
 * four times a bar). A baritone guitar, twangy and drenched in tremolo, plays a
 * low riff that mostly leaves space. A choir sings "aah" in stabs, a bell tolls
 * far off, a whip cracks on beat four of every other bar, and everything echoes
 * off an enormous empty canyon (a long reverb and a slow delay).
 *
 * ONE tune, eight bars, whistled right through by the lone whistle. Its first
 * bar is the first bar of Granny's theme (fifth, third, fifth, octave); then it
 * falls by steps, comes back to the same opening on bar three, rises to the
 * high D and walks down home. Everyone who carries a tune carries THAT tune: the
 * mariachi trumpet sings it a third under the whistle in the second half (trumpets
 * in a mariachi band travel in pairs), the harmonica sighs it an octave below.
 * Everybody else keeps out of its way: bass on the beats, strings holding the
 * chord, the guitar and the piano on the gaps, the toms galloping.
 *
 * The harmony is the western's: D minor, B flat, C, back to D minor, with G minor
 * for the dark corner. Line-up: the toms, the guitar, the whistle and the choir
 * first, so four players are already a showdown.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { shiftDegrees } from './degreeShift';
import { SALOON_ROOM } from './rooms';
import { held, line, struck } from './shared';

const GALLOP = 'x! . x? x? x . x? x? x . x? x? x . x? x?';
/** The gallop with a drum roll across the last beat or two, into the next phrase. */
const GALLOP_FILL = 'x! . x? x? x . x? x? x . x? x? x x x x';
const GALLOP_ROLL = 'x! . x? x? x . x? x? x x x x x x x x';

/** The tune: sung right through by the whistle, never a bar of rest. */
const TUNE: Bars = [
  "5 - 3 5 1' - 5 -",
  '6 - 5 4 3 - - -',
  "5 - 3 5 1' - 5 -",
  '6 - 5 4 5 - - -',
  "1' - 7 6 5 - 3 -",
  '6 - 5 4 3 - 4 -',
  '5 - 4 3 2 - 3 -',
  '1 - - - - - - -',
];
/** What a barely-spinning whistler plays of it: the shape, two or three notes a bar. */
const OUTLINE: Bars = ["5 1'", '6 3', "5 1'", '6 5', "1' 5", '6 4', '5 2', '1 -'];
/** The second half only: a third under the whistle, for the second trumpet of the pair. */
const SECOND_HALF: Bars = ['.', '.', '.', '.', ...shiftDegrees(TUNE, -2).slice(4)];
/** The harmonica sighs the second half an octave below the whistle. */
const SIGH: Bars = ['.', '.', '.', '.', ...shiftDegrees(TUNE, -7).slice(4)];

/** The baritone guitar's riff: low notes and long silences, a fifth and an octave answering the root. */
const TWANG: Bars = [
  'z . . . . . . z . . f . . . o .',
  'z . . . . . . z . . f . . . t .',
  'z . . . . . . z . . f . . . o .',
  'z . . . . . . z . . f . f . o .',
  'z . . . . . . z . . f . . . o .',
  'z . . z . . f . . . z . . . o .',
  'z . . . . . . . z . . . . . f .',
  'z . . . . . . . . . . . z . . .',
];

/** How long the canyon holds the echo: a dotted quarter, and a little of each repeat comes back. */
const CANYON_ECHO = {
  steps: 6,
  feedback: 0.42,
  mix: 0.3,
  seats: ['whistle', 'guitar', 'trumpet', 'bell'],
} as const;
const OPENING = { closedHz: 1100, openHz: 16000 } as const;
const GUITAR_TREMOLO = { rateHz: 5.5, depth: 0.4 } as const;
const STRINGS_TREMOLO = { rateHz: 7, depth: 0.45 } as const;
const GUITAR_DRIVE = 0.45;
/** The piano is a little out of tune, as saloon pianos are. */
const HONKY_CENTS = 22;
const OFFBEAT_CHORD = '. . . a+c . . . . . . a+c . . . . .';

export const SALOON_SCORE: Score = {
  id: 'saloon',
  bpm: 100,
  tonic: 'D',
  mode: 'minor',
  chords: ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Gm', 'Bb C', 'Dm'],
  swing: 0,
  trim: 1.1,
  fx: { delay: CANYON_ECHO, fullness: OPENING },

  bed: [
    line('cello_sus', 38, 0.12, ['r - - - - - - -'], true),
    line('tom_lo', 0, 0.18, ['x . . . . . . . x . . . . . . .']),
    line('sleighbells', 0, 0.08, ['. x? . x?']),
  ],

  seats: [
    struck(
      'toms',
      'Galloping Toms',
      'tom_lo',
      0,
      1.0,
      [GALLOP, GALLOP, GALLOP, GALLOP_FILL, GALLOP, GALLOP, GALLOP, GALLOP_ROLL],
      {
        light: ['x . . . x . . .', 'x . . . x . x x'],
        spray: 'tom_hi',
      },
    ),
    struck('guitar', 'Baritone Guitar', 'jazz_guitar', 38, 0.7, TWANG, {
      icon: 'electric_guitar',
      drive: GUITAR_DRIVE,
      tremolo: GUITAR_TREMOLO,
      light: ['z . . .'],
      sprayFloor: 50,
    }),
    held('whistle', 'The Lone Whistle', 'syn_whistle', 62, 1.0, TUNE, {
      light: OUTLINE,
      ornament: line('syn_whistle', 74, 0.3, TUNE, true),
    }),
    held(
      'choir',
      'Choir',
      'syn_vox_aah',
      57,
      0.5,
      [
        'a+c - - - . . . . . . . . . . . .',
        '.',
        'a+c - - - . . . . . . . . . . . .',
        '.',
        'a+c - - - . . . . . . . . . . . .',
        '.',
        'a+c - - - . . . . . . . . . . . .',
        '.',
      ],
      { icon: 'speaking_trumpet', light: ['a - - -', '.'] },
    ),
    struck(
      'bass',
      'Upright Bass',
      'jazz_bass',
      33,
      0.85,
      ['z . . . . . . z . . z . . . f .', 'z . . . . . . z . . f . . . o .'],
      { light: ['z . . .'], sprayFloor: 45 },
    ),
    held('trumpet', 'Mariachi Trumpet', 'trumpet_stac', 62, 0.6, SECOND_HALF, {
      light: ['.', '.', '.', '.', '3 1', '4 2', '3 1', '6, -'],
    }),
    struck('piano', 'Honky-Tonk Piano', 'piano', 50, 0.4, [OFFBEAT_CHORD], {
      detuneCents: HONKY_CENTS,
      light: ['. . . a+c'],
    }),
    struck('spurs', 'Spurs', 'sleighbells', 0, 0.4, ['. x? . x? . x? . x?'], {
      icon: 'tambourine',
      light: ['. x . x'],
    }),
    struck(
      'whip',
      'Whip Crack',
      'syn_whip',
      0,
      0.7,
      [
        '.',
        '. . . . . . . . . . . . x! . . .',
        '.',
        '. . . . . . . . . . . . x! . . .',
        '.',
        '. . . . . . . . . . . . x! . . .',
        '.',
        '. . . . . . . . . . . . x! . . x',
      ],
      { light: ['.', '. . . x'] },
    ),
    struck(
      'bell',
      'Tolling Bell',
      'syn_bell_fm',
      50,
      0.5,
      [
        'r . . . . . . .',
        '.',
        'r . . . . . . .',
        '.',
        'r . . . . . . .',
        '.',
        'r . . . . . . .',
        '.',
      ],
      { icon: 'ships_bell', light: ['r . . .', '.'] },
    ),
    held('harmonica', 'Harmonica', 'syn_harmonica', 57, 0.5, SIGH, {
      light: ['.', '.', '.', '.', '1 -', '6, -', '5, -', '1 -'],
    }),
    struck('banjo', 'Picked Banjo', 'syn_banjo', 50, 0.35, ['a . . . c . . . b . . . c . . .'], {
      light: ['a . . .'],
    }),
    held('strings', 'Tremolo Strings', 'violin_sus', 62, 0.4, ['c - - - - - - -'], {
      tremolo: STRINGS_TREMOLO,
      light: ['c -'],
    }),
    struck('snare', 'Rim Snare', 'snare', 0, 0.45, ['x . . . . . . . x . . . . . . .'], {
      light: ['x . . .'],
      spray: 'tambourine',
    }),
    held('horn', 'French Horn', 'horn_sus', 50, 0.4, ['a - - - - - - -'], {
      light: ['a - - -'],
    }),
    struck(
      'vihuela',
      'Vihuela',
      'jazz_guitar',
      55,
      0.35,
      ['. . . . . . a+b+c . . . . . . . a+b+c .'],
      { icon: 'acoustic_guitar', light: ['. . a+c .'] },
    ),
    held('cello', 'Cello', 'cello_sus', 38, 0.5, ['r - - - - - - -', 'r - - - f - - -'], {
      light: ['r -'],
    }),
    struck(
      'timpani',
      'Kettle Drum',
      'timpani',
      38,
      0.7,
      [
        'r . . . . . . . r . . . . . . .',
        'r . . . . . . . r . . . . . . .',
        'r . . . . . . . r . . . . . . .',
        'r . . . r . . . r . . . r r r r',
      ],
      { light: ['r . . .'] },
    ),
  ],

  lineup: [
    'toms',
    'guitar',
    'whistle',
    'choir',
    'bass',
    'trumpet',
    'piano',
    'spurs',
    'whip',
    'bell',
    'harmonica',
    'banjo',
    'strings',
    'snare',
    'horn',
    'vihuela',
    'cello',
    'timpani',
  ],

  // The last third: the horses speed up, the choir holds the chord and the kettle drums beat the gallop too.
  finale: [
    line('timpani', 38, 0.5, ['r . r r r . r r r . r r r . r r']),
    line('syn_vox_aah', 57, 0.3, ['a+c - - - - - - -'], true),
  ],
  // The showdown: the trumpets call the tune's opening in thirds over the gallop, the whip and the choir.
  frenzy: [
    line('trumpet_stac', 62, 0.6, ["5 . 3 5 1' . . . 5 . 3 5 1' . . ."]),
    line('trumpet_stac', 62, 0.4, ['3 . 1 3 5 . . . 3 . 1 3 5 . . .']),
    line('tom_lo', 0, 0.8, [GALLOP]),
    line('syn_whip', 0, 0.6, ['x . . . . . . . x . . . x . . .']),
    line('syn_vox_aah', 57, 0.45, ['a+c+d - - - a+c+d - - - a+c+d - - - a+c+d - - -'], true),
    line('timpani', 38, 0.55, ['r . . . . . . . r . . . . . . .']),
  ],

  room: SALOON_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      swell: 'cymbal_swell',
      crash: 'cymbal_crash',
      shimmer: 'sleighbells',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'jazz_bass',
      sustain: 'horn_sus',
      pad: 'syn_vox_aah',
      lead: 'syn_whistle',
      pluck: 'harp',
      chime: 'syn_bell_fm',
      tap: 'syn_banjo',
      knock: 'syn_banjo',
    },
  },
};
