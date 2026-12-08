/**
 * In the Car: eighties synth-pop in A major at 104 BPM, the radio up, the
 * windows down.
 *
 * Rewritten 2026-12-08. Synth-pop is a machine playing a song: everything on
 * the grid, nothing out of place, the voice of the song a bright square-wave
 * lead with a dotted-eighth echo behind it.
 *
 *  - ONE tune, eight bars, played right through by the square lead. Its first
 *    bar is the first bar of Granny's theme; it answers falling, comes back a
 *    step lower, climbs through 6 and 7 and lands on the home note. Straight
 *    eighths, which is what the genre sings.
 *  - The same tune is doubled, never split: a saw lead an octave under it, and
 *    in the second half the FM bells a third above.
 *  - The rest is the machine: the FM bass sequenced in eighths (root, root, octave),
 *    a gated snare and clap on two and four with the kick on one and the and-of-three
 *    (the one rhythm part that carries the genre), the indicator ticking every
 *    beat, the brass stabbing on one and the and-of-two, string pad holding the chord,
 *    an FM electric piano on the off-beats, and a two-note car horn (the root and
 *    the fifth) honking once, at the end of the form.
 *  - Production: the lead is echoed a dotted eighth later (`fx.delay`), the
 *    whole band has a slow chorus, and the radio opens up as the band fills.
 *
 * Harmony: A, E, F sharp minor, D; A, E, D to E, and home. Plain chords.
 * Line-up: bass, drums, the lead and the brass first.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { CABIN_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The lead's tune, straight eighths, right through. */
const LEAD_TUNE: Bars = [
  "5 - 3 5 1' - 5 -",
  "1' - 7 6 5 - 3 -",
  '4 - 2 4 6 - 4 -',
  '6 - 5 4 3 - 2 -',
  "5 - 3 5 1' - 3' -",
  "3' - 2' 1' 2' - 1' -",
  "7 - 6 7 1' - 2' -",
  "1' - - - - - - -",
];
/** What a barely-spinning lead plays of it. */
const LEAD_LIGHT: Bars = [
  "5 - - 1'",
  "1' - - 3",
  '4 - - 6',
  '6 - - 2',
  "5 - - 3'",
  "3' - - 1'",
  "7 - - 2'",
  "1' - - -",
];
/** The bells wait out the first half, then double the tune a third above. */
const BELLS_THIRD: Bars = [
  '.',
  '.',
  '.',
  '.',
  "7 - 5 7 3' - 5' -",
  "5' - 4' 3' 4' - 3' -",
  "2' - 1' 2' 3' - 4' -",
  "3' - - - - - - -",
];
/** The car horn: two notes together, once, at the end of the form. */
const HORN: Bars = ['.', '.', '.', '.', '.', '.', '.', '. . . . . . . . r+f - - - - - - -'];
/** The tom fill at the end of bar four, where the tune holds still. */
const TOM_FILL: Bars = ['.', '.', '.', '. . . . . . . . . . . . x x x x', '.', '.', '.', '.'];
/** The riser sweeps up into the second half and the last bar. */
const RISER: Bars = [
  '.',
  '.',
  '.',
  '. . . . . . . . x - - - - - - -',
  '.',
  '.',
  '.',
  '. . . . . . . . x - - - - - - -',
];
/** The indicator: a tick on every beat. */
const INDICATOR = 'x . . . x . . . x . . . x . . .';
/** The wipers, once every four bars. */
const WIPERS: Bars = ['x . . . . . . . . . . . . . . .', '.', '.', '.'];

/** Dotted-eighth echo on the lead; a slow chorus on the band; the radio opens as the band fills. */
const ECHO = { steps: 3, feedback: 0.35, mix: 0.25, seats: ['lead'] } as const;
const CHORUS = { depthMs: 4, rateHz: 0.5, mix: 0.25 } as const;
const RADIO = { closedHz: 1000, openHz: 18000 } as const;

export const CAR_SCORE: Score = {
  id: 'car',
  bpm: 104,
  tonic: 'A',
  mode: 'major',
  chords: ['A', 'E', 'F#m', 'D', 'A', 'E', 'D E', 'A'],
  swing: 0,
  trim: 1.4,
  fx: { delay: ECHO, chorus: CHORUS, fullness: RADIO },

  bed: [
    line('syn_pad', 45, 0.1, ['a+c - - - - - - -'], true),
    line('syn_kick_909', 0, 0.12, ['x . . . x . . .']),
  ],

  seats: [
    struck(
      'bass',
      'FM Bass',
      'syn_bass_fm',
      33,
      0.84,
      ["z z z' z z z' z z", "z z z' z z z' z z'"],
      {
        icon: 'keytar',
        light: ['z . . .'],
        sprayFloor: 45,
      },
    ),
    struck('drums', 'Gated Snare', 'syn_snare', 0, 0.96, ['. . . . x! . . . . . . . x! . . .'], {
      icon: 'drum_machine',
      light: ['. . x .'],
      with: [line('syn_kick_909', 0, 0.6, ['x . . . . . . . x . . . . . x .'])],
    }),
    held('lead', 'Square Lead', 'syn_lead_square', 57, 1.0, LEAD_TUNE, {
      icon: 'keytar',
      light: LEAD_LIGHT,
      ornament: line('syn_chip_square', 69, 0.25, LEAD_TUNE, true),
    }),
    struck(
      'brass',
      'Brass Stabs',
      'syn_brass',
      57,
      0.6,
      ['a!+b+c . . . . . a!+b+c . . . . . . . . .'],
      {
        icon: 'trumpet',
        light: ['a+b+c . . .'],
      },
    ),
    struck('tick', 'Indicator', 'syn_tick', 0, 0.42, [INDICATOR], {
      icon: 'clappers',
      light: ['x . . .'],
    }),
    held('pad', 'String Pad', 'syn_strings', 57, 0.42, ['a+b+c - - - - - - -'], {
      icon: 'synthesiser',
      light: ['a+c - - -'],
    }),
    struck('keys', 'FM Piano', 'syn_keys_fm', 57, 0.48, ['. a+b+c . a+b+c . a+b+c . a+b+c'], {
      icon: 'electric_piano',
      light: ['. a+c . .'],
    }),
    held('lead2', 'Saw Lead', 'syn_lead_saw', 45, 0.6, LEAD_TUNE, {
      icon: 'synthesiser',
      light: ['.'],
    }),
    struck('bells', 'FM Bells', 'syn_bell_fm', 69, 0.48, BELLS_THIRD, {
      icon: 'glockenspiel',
      light: ['.'],
    }),
    struck('clap', 'Handclap', 'syn_clap', 0, 0.6, ['. . . . x . . . . . . . x . . .'], {
      icon: 'clappers',
      light: ['. . . . x . . .'],
    }),
    struck('hat', 'Hi-hat', 'syn_hat', 0, 0.36, ['x? . x? . x? . x? . x? . x? . x? . x? .'], {
      icon: 'drum_machine',
      light: ['x . . .'],
    }),
    struck('tom', 'Electric Toms', 'syn_tom', 45, 0.6, TOM_FILL, {
      icon: 'tom_toms',
      light: ['.'],
    }),
    struck('wipers', 'Wipers', 'syn_whip', 0, 0.36, WIPERS, {
      icon: 'turntable',
      light: ['.'],
    }),
    struck('sub', 'Sub Bass', 'syn_bass_sub', 33, 0.54, ['z - - - - - - -'], {
      icon: 'keytar',
      light: ['z - - -'],
    }),
    held(
      'choir',
      'Radio Choir',
      'syn_vox_aah',
      57,
      0.36,
      [
        '.',
        '.',
        '.',
        '.',
        'r - - - - - - -',
        'r - - - - - - -',
        'r - - - - - - -',
        'r - - - - - - -',
      ],
      {
        icon: 'robot_singer',
        light: ['.'],
      },
    ),
    struck('glock', 'Glockenspiel', 'glock', 81, 0.36, ['c . . . . . . .', '.'], {
      light: ['.'],
    }),
    struck('riser', 'Sweep', 'syn_riser', 0, 0.36, RISER, {
      icon: 'turntable',
      light: ['.'],
    }),
    held('horn', 'Car Horn', 'syn_organ', 57, 0.72, HORN, {
      icon: 'speaking_trumpet',
      light: ['.'],
    }),
  ],

  lineup: [
    'bass',
    'drums',
    'lead',
    'brass',
    'tick',
    'pad',
    'keys',
    'lead2',
    'bells',
    'clap',
    'hat',
    'tom',
    'wipers',
    'sub',
    'choir',
    'glock',
    'riser',
    'horn',
  ],

  // The last third: the sequencer climbs the chord in sixteenth pluck and the kick drives every beat.
  finale: [
    line('syn_pluck', 69, 0.3, ['a c b c a c b c a c b c a c b c']),
    line('syn_kick_909', 0, 0.4, ['x . . . x . . . x . . . x . . .']),
  ],
  // The chorus: the square lead shouts the hook an octave up over a four-on-the-floor kick, snare and brass.
  frenzy: [
    line('syn_lead_square', 69, 0.45, LEAD_TUNE, true),
    line('syn_kick_909', 0, 0.7, ['x . . . x . . . x . . . x . . .']),
    line('syn_snare', 0, 0.5, ['. . . . x! . . . . . . . x! . x x']),
    line('syn_brass', 57, 0.5, ['a!+b+c . . . a!+b+c . . . a!+b+c . . . a!+b+c . . .']),
    line('syn_hat_open', 0, 0.3, ['. . x . . . x . . . x . . . x .']),
  ],

  // Inside a car: tiny, nearly dry, bright from the first second.
  room: CABIN_ROOM,
  palette: {
    instruments: {
      roll: 'syn_tom',
      swell: 'syn_riser',
      crash: 'crash',
      shimmer: 'syn_hat_open',
      ting: 'syn_tick',
      boom: 'syn_kick_808',
      thump: 'syn_kick_909',
      bass: 'syn_bass_fm',
      sustain: 'syn_strings',
      pad: 'syn_pad',
      lead: 'syn_lead_square',
      pluck: 'syn_pluck',
      chime: 'syn_bell_fm',
      tap: 'syn_keys_fm',
      knock: 'syn_chip_square',
    },
  },
};
