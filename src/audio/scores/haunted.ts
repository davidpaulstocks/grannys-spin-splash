/**
 * Haunted House: a spooky waltz in D harmonic minor, 138 beats a minute in
 * three-four, with a theremin singing the tune.
 *
 * The recipe for a haunted-house waltz is a graveyard polka: a plucked bass
 * that tiptoes (one, two, three, one, two, three), a pipe organ playing
 * oom-pah-pah over it, and a tune that can only be a theremin, wavering about
 * its notes (`tremolo`) the way a hand waves in the air. The mode does most of
 * the haunting: harmonic minor puts a raised seventh, C sharp, under the
 * tonic, and the gap between its sixth (B flat) and that seventh is an
 * augmented second, the sound of every film mansion. The chords add a
 * diminished chord (C sharp diminished) before the dominant, and the dominant
 * is a major chord, so every phrase leans on the same shiver.
 *
 *  - ONE tune, eight bars, sung right through by the theremin. It opens with
 *    Granny's first bar (A, F, A, D); the second bar falls D, C sharp, B flat,
 *    A through the augmented second; the fifth bar brings the opening back; a
 *    falling diminished arpeggio (G, E, C sharp, A) leads to the home note.
 *  - The celesta, a music box in a nursery, doubles the tune an octave up all
 *    the way through. In the second half the clarinet sings a third under it
 *    and the oboe sings with it. Nobody else plays a melody.
 *  - Everyone else keeps out of the way: the bass tiptoes on the beat, the
 *    organ plays pah-pah, strings tremble on the chord, the bones tick on the
 *    last beat, and the rattles, creaks and bells are bar-long accents.
 *
 * Harmony: D minor, D minor, G minor, A seventh, D minor, B flat, C sharp
 * diminished to A seventh, D minor.
 *
 * Line-up: the bass, the organ, the theremin and the bones, so four
 * musicians are already a waltz in the dark.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { MANSION_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The tune, six eighth-notes to a bar, in scale degrees of D harmonic minor. */
const GHOST_TUNE: Bars = [
  "5 - 3 5 1' -",
  "1' - 7 6 5 -",
  '4 - 6 5 4 -',
  "2' - 1' 7 5 -",
  "5 - 3 5 1' -",
  "3' - 2' 1' 7 6",
  '4 - 2 7 - 5',
  "1' - - - - -",
];
/** A note a beat: what a barely-spinning theremin hums of it. */
const GHOST_OUTLINE: Bars = [
  "5 3 1'",
  "1' 7 5",
  '4 6 4',
  "2' 7 5",
  "5 3 1'",
  "3' 1' 6",
  '4 7 5',
  "1' - -",
];
/** The clarinet a third under the tune, from the fifth bar. */
const CLARINET_THIRD: Bars = [
  '.',
  '.',
  '.',
  '.',
  '3 - 1 3 6 -',
  "1' - 7 6 5 4",
  '2 - 7, 5 - 3',
  '1 - - - - -',
];
/** The oboe sings with the theremin in the second half. */
const OBOE_UNISON: Bars = ['.', '.', '.', '.', ...GHOST_TUNE.slice(4)];

/** The theremin's hand wavers. */
const THEREMIN_WAVER = { rateHz: 5.2, depth: 0.28 } as const;
/** The violins tremble on the chord. */
const VIOLIN_SHIVER = { rateHz: 7, depth: 0.45 } as const;
/** Dark with a few ghosts about, open with the whole house. */
const MANSION_AIR = { closedHz: 1100, openHz: 14000 } as const;

export const HAUNTED_SCORE: Score = {
  id: 'haunted',
  bpm: 138,
  stepsPerBar: 12,
  stepsPerBeat: 4,
  tonic: 'D',
  mode: 'harmonic',
  chords: ['Dm', 'Dm', 'Gm', 'A7', 'Dm', 'Bb', 'C#dim A7', 'Dm'],
  swing: 0,
  fx: { fullness: MANSION_AIR },

  bed: [
    line('cello_sus', 38, 0.12, ['r+f'], true),
    line('bass_pizz', 26, 0.2, ['z . .']),
    line('syn_wind', 0, 0.1, ['x', '.']),
  ],

  seats: [
    // ── Act one: the waltz in the dark ──────────────────────────────────
    struck(
      'bass',
      'Plucked Bass',
      'bass_pizz',
      26,
      0.95,
      ['z . f', 'z . f', 'z . f', 'z . z', 'z . f', 'z . f', 'z . z', 'z . .'],
      {
        light: ['z . .'],
        sprayFloor: 38,
      },
    ),
    held('organ', 'Pipe Organ', 'organ', 50, 0.6, ['. a+b+c a+b+c'], {
      light: ['. . a+c'],
    }),
    held('theremin', 'Theremin', 'syn_theremin', 62, 1.3, GHOST_TUNE, {
      icon: 'theremin',
      light: GHOST_OUTLINE,
      tremolo: THEREMIN_WAVER,
      ornament: line('syn_theremin', 50, 0.4, GHOST_TUNE, true),
    }),
    struck(
      'bones',
      'Bones',
      'xylo',
      74,
      0.5,
      ['. . r', '. . r', '. . r', '. . f', '. . r', '. . r', '. . f', '. . r'],
      {
        icon: 'marimba',
        light: ['. . r'],
      },
    ),

    // ── The house wakes up ──────────────────────────────────────────────
    struck('celesta', 'Celesta', 'glock', 74, 0.55, GHOST_TUNE, {
      light: GHOST_OUTLINE,
    }),
    struck(
      'rattle',
      'Rattling Chains',
      'syn_rattle',
      0,
      0.5,
      ['.', 'x', '.', '.', '.', 'x', '.', '.'],
      {
        icon: 'clappers',
        light: ['.', 'x', '.', '.', '.', '.', '.', '.'],
      },
    ),
    struck(
      'creak',
      'Creaking Door',
      'syn_wind',
      0,
      0.45,
      ['x', '.', '.', '.', '.', '.', 'x', '.'],
      {
        light: ['x', '.', '.', '.', '.', '.', '.', '.'],
      },
    ),
    held('violins', 'Trembling Violins', 'violin_sus', 62, 0.4, ['a+c a+c'], {
      tremolo: VIOLIN_SHIVER,
      light: ['c -'],
    }),
    held('cello', 'Cello', 'cello_sus', 38, 0.5, ['r f'], {
      light: ['r -'],
    }),
    struck('harp', 'Harp', 'harp', 50, 0.35, ['r f o'], {
      light: ['r . .'],
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 62, 0.55, CLARINET_THIRD, {
      light: ['.', '.', '.', '.', '3 1 3', "1' 7 6", '2 7, 5', '1 - -'],
    }),
    held('oboe', 'Oboe', 'oboe_sus', 62, 0.5, OBOE_UNISON, {
      light: ['.', '.', '.', '.', "5 3 1'", "3' 1' 6", '4 7 5', "1' - -"],
    }),
    struck(
      'timpani',
      'Distant Thunder',
      'timpani',
      38,
      0.7,
      ['.', '.', '.', 'r . .', '.', '.', '.', 'r . .'],
      {
        light: ['.', '.', '.', 'r . .', '.', '.', '.', 'r . .'],
      },
    ),
    held(
      'horn',
      'French Horn',
      'horn_sus',
      50,
      0.4,
      ['b - -', 'b - -', 'b - -', 'c - -', 'b - -', 'b - -', 'b - c', 'b - -'],
      {
        light: ['b - -'],
      },
    ),
    held(
      'ghosts',
      'Ghost Choir',
      'syn_vox_ooh',
      55,
      0.35,
      ['a+b+c', '.', 'a+b+c', '.', 'a+b+c', '.', 'a+b+c', 'a+b+c'],
      {
        icon: 'speaking_trumpet',
        light: ['b', '.', 'b', '.', 'b', '.', 'b', 'b'],
      },
    ),
    struck('clock', 'Grandfather Clock', 'syn_tick', 0, 0.45, ['x . .'], {
      light: ['x . .'],
    }),
    struck(
      'bells',
      'Tolling Bells',
      'bell_tree',
      0,
      0.35,
      ['.', '.', '.', 'x . .', '.', '.', '.', 'x . .'],
      {
        icon: 'ships_bell',
        light: ['.', '.', '.', 'x . .', '.', '.', '.', 'x . .'],
      },
    ),
    struck('bassoon', 'Bassoon', 'bassoon_stac', 38, 0.4, ['r . .'], {
      light: ['r . .'],
    }),
  ],

  lineup: [
    'bass',
    'organ',
    'theremin',
    'bones',
    'celesta',
    'rattle',
    'creak',
    'violins',
    'cello',
    'harp',
    'clarinet',
    'oboe',
    'timpani',
    'horn',
    'ghosts',
    'clock',
    'bells',
    'bassoon',
  ],

  // The last third: a heartbeat on the timpani and a shiver of violins climbing the chord.
  finale: [
    line('violin_spic', 62, 0.35, ['a b c b c b']),
    line('timpani', 38, 0.5, ['r . r']),
    line('syn_wind', 0, 0.3, ['x', '.']),
  ],
  // The ghosts come out: the theremin screams the opening of the tune at double speed over the pipe organ's full chord.
  frenzy: [
    line('syn_theremin', 62, 0.7, ["5 3 5 1' 5 3 5 1' 3' 2' 1' 7"], true),
    line('organ', 50, 0.6, ['a+b+c a+b+c a+b+c'], true),
    line('timpani', 38, 0.6, ['r r r']),
    line('cymbal_crash', 0, 0.3, ['x . .']),
    line('syn_rattle', 0, 0.45, ['x . x']),
    line('bell_tree', 0, 0.3, ['. . x']),
  ],

  // A big empty mansion with a long echo; its own instruments play the set pieces.
  room: MANSION_ROOM,
  palette: {
    instruments: {
      roll: 'timpani_roll',
      swell: 'syn_wind',
      crash: 'cymbal_crash',
      shimmer: 'bell_tree',
      ting: 'syn_tick',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      sustain: 'horn_sus',
      pad: 'syn_vox_ooh',
      lead: 'syn_theremin',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
      knock: 'marimba',
    },
  },
};
