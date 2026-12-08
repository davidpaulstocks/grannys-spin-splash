/**
 * Pirate Ship: a sea shanty in D dorian at 104, stomp on one and three, clap
 * on two and four.
 *
 * Rewritten 2026-12-08 after the owner played the 6/8 version: "I didn't
 * actually hear much of a sea shanty". A jig on fiddle and squeezebox is not a
 * shanty; a shanty is a working song, and what makes one is how it is SUNG:
 *
 *  - Call and response. The shantyman (a voice, doubled by the fiddle) sings a
 *    line; the crew answer it, every time, in stamping unison. Bars 1, 3 and 5
 *    are the call, bars 2, 4 and 6 the answer, and everyone sings the last two.
 *  - The shanty rhythm: long, short-short, long, short-short ("dum da-da dum
 *    da-da") in the call, four square stamps in the answer. The guitar, the
 *    squeezebox and the hand drum all play that same rhythm, like a crew
 *    hauling on one rope.
 *  - Two chords, a tone apart: D minor, then the same thing on C. Dorian is
 *    the shanty mode, a minor key whose sixth is bright.
 *  - Every verse lands on the home note. No clever turnaround.
 *
 * The call is Granny's theme, hammered into that rhythm: its first bar (the
 * fifth, the third, the fifth, the octave) sits on D minor, its second on C,
 * its third runs down through B natural, and its last comes home.
 *
 * Until the whole band is playing the chords are suspended (`suspendUntilFull`).
 * Line-up: bass, the stomp and clap, the shantyman and the crew first, so four
 * musicians are already a shanty.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { DECK_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The shantyman's line: Granny's theme in the shanty rhythm. He sings bars 1, 3, 5 and the last two. */
export const SHANTY_CALL: Bars = [
  "5 - 5 3 5 - 5 1'",
  '.',
  "7 - 7 6 5 - 7 2'",
  '.',
  "3' - 3' 2' 1' - 7 6",
  '.',
  "2' - 2' 1' 7 - 7 2'",
  "1' - - - 1' - . .",
];
/** The crew's answer: four stamps up the chord, then the last line with the shantyman, an octave under him. */
const CREW_ANSWER: Bars = [
  '.',
  "1 - 3 - 5 - 1' -",
  '.',
  '7, - 2 - 4 - 7 -',
  '.',
  '4 - 6 - 5 - 7 -',
  '2 - 2 1 7, - 7, 2',
  '1 - - - 1 - . .',
];
/** "Hey!" on the last off-beat of every answer, and "ho! ho!" on the two home notes. */
const CREW_HEY: Bars = [
  '.',
  '. . . . . . . x',
  '.',
  '. . . . . . . x',
  '.',
  '. . . . . . . x',
  '.',
  '.',
];
const CREW_HO: Bars = ['.', '.', '.', '.', '.', '.', '.', 'x . . . x . . .'];

/** The tin whistle: a run up into each call, then a third above the last line. */
const WHISTLE: Bars = [
  '.',
  ". . . . 5 6 7 1'",
  '.',
  '. . . . 4 5 6 7',
  '.',
  ". . . . 6 7 1' 2'",
  '4 - 4 3 2 - 2 4',
  '3 - - - 5 - . .',
];
/** The clarinet shadows the shantyman a third below, in the second half only. */
const CLARINET_SHADOW: Bars = [
  '.',
  '.',
  '.',
  '.',
  "1' - 1' 7 6 - 5 4",
  '.',
  '7 - 7 6 5 - 5 7',
  '5 - - - 5 - . .',
];
/** The trombone answers with the crew. */
const TROMBONE_ANSWER: Bars = [
  '.',
  '. . r . f . r .',
  '.',
  '. . r . f . r .',
  '.',
  '. . r . f . . .',
  'r . . . r . . .',
  'r . . . . . . .',
];

/** The surfacing filter: a little muffled with a few hands on deck, open air with the whole crew. */
const SEA_AIR = { closedHz: 900, openHz: 16000 } as const;

export const SHIP_SCORE: Score = {
  id: 'ship',
  bpm: 104,
  tonic: 'D',
  mode: 'dorian',
  chords: ['Dm', 'Dm', 'C', 'C', 'Dm G', 'G Am', 'C', 'Dm'],
  swing: 0,
  suspendUntilFull: true,
  fx: { fullness: SEA_AIR },

  bed: [
    line('cello_sus', 38, 0.12, ['r+f - - - - - - -'], true),
    line('bass_drum', 0, 0.25, ['x . . . x . . .']),
    line('shaker', 0, 0.12, ['. x? . x?']),
  ],

  seats: [
    struck('bass', 'Double Bass', 'bass_pizz', 38, 0.9, ['z . . . f . . .', 'z . . . f . z .'], {
      light: ['z . . .'],
      ornament: line('cello_pizz', 50, 0.38, ['. . z . . . f .']),
      sprayFloor: 50,
    }),
    struck('stomp', 'Stomp and Clap', 'bass_drum', 0, 1.1, ['x . . . x . . .'], {
      light: ['x . x .'],
      with: [line('syn_clap', 0, 0.6, ['. . x . . . x .'])],
      spray: 'syn_clap',
    }),
    held('shantyman', 'The Shantyman', 'violin_sus', 62, 1.0, SHANTY_CALL, {
      light: ['5 - 5 -', '.', '7 - 5 -', '.', "3' - 1' -", '.', "2' - 7 -", "1' - - -"],
      with: [line('syn_vox_aah', 50, 0.75, SHANTY_CALL, true)],
    }),
    held('crew', 'The Crew', 'syn_vox_ooh', 50, 0.9, CREW_ANSWER, {
      icon: 'speaking_trumpet',
      light: ['.', '1 - 5 -', '.', '7, - 4 -', '.', '4 - 5 -', '2 - 7, -', '1 - - -'],
      with: [
        line('syn_vox_ooh', 38, 0.4, CREW_ANSWER, true),
        line('syn_shout_hey', 0, 0.8, CREW_HEY),
        line('syn_shout_ho', 0, 0.8, CREW_HO),
      ],
    }),
    held('squeezebox', 'Squeezebox', 'syn_accordion', 53, 0.65, ['a+c - a+c a+c a+c - a+c a+c'], {
      icon: 'accordion',
      light: ['a+c - - -'],
    }),
    struck(
      'guitar',
      'Guitar',
      'jazz_guitar',
      50,
      0.55,
      ['a+b+c . a+b+c a+b+c a+b+c . a+b+c a+b+c'],
      { icon: 'banjo', light: ['a+b+c . . .'] },
    ),
    struck('snare', 'Hand Drum', 'snare', 0, 0.7, ['x! . x? x x! . x? x'], {
      light: ['x . x .'],
      with: [line('tambourine', 0, 0.38, ['. . x . . . x .'])],
      spray: 'tambourine',
    }),
    held('whistle', 'Tin Whistle', 'syn_whistle', 74, 0.6, WHISTLE, {
      icon: 'tin_whistle',
      light: ['.', '. . 5 7', '.', '. . 4 6', '.', ". . 6 1'", '4 - 2 -', '3 - - -'],
    }),
    struck('tuba', 'Tuba', 'tuba_stac', 38, 1.0, ['z . . . . . f .', 'z . . . f . . .'], {
      light: ['z . . .'],
      sprayFloor: 50,
    }),
    struck('spoons', 'Spoons', 'claves', 0, 0.5, ['x? x x? x x? x x? x'], {
      icon: 'spoons',
      light: ['. x . x'],
    }),
    struck('bell', "Ship's Bell", 'glock', 74, 0.5, ['c . . . . . . .', '.', '.', '.'], {
      icon: 'ships_bell',
      light: ['c . . .', '.', '.', '.'],
    }),
    held('cello', 'Cello', 'cello_sus', 38, 0.6, ['r+f - - - - - - -'], {
      light: ['r - - -'],
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 62, 0.5, CLARINET_SHADOW, {
      light: ['.', '.', '.', '.', "1' - 6 -", '.', '7 - 5 -', '5 - - -'],
    }),
    struck('trombone', 'Trombone', 'trombone_stac', 50, 0.6, TROMBONE_ANSWER, {
      light: ['.', '. . r .', '.', '. . r .', '.', '. . r .', 'r . r .', 'r . . .'],
    }),
    struck('harp', 'Harp', 'harp', 62, 0.5, ["r f o t' o f r f o t' o f r f o f"], {
      light: ['r . o .'],
    }),
    held('horn', 'French Horn', 'horn_sus', 50, 0.5, ['b - - - - - - -', 'b - - - c - - -'], {
      light: ['b - - -'],
    }),
    struck(
      'cannon',
      'Cannon Drum',
      'timpani',
      38,
      0.9,
      ['.', '.', '.', '.', '.', '.', '. . . . . . r r', 'r . . . . . . .'],
      { icon: 'bass_drum', light: ['.', '.', '.', '.', '.', '.', '.', 'r . . .'] },
    ),
    struck('shaker', 'Shaker', 'shaker', 0, 0.45, ['x x? x x? x x? x x?'], {
      light: ['x . x .'],
    }),
  ],

  lineup: [
    'bass',
    'stomp',
    'shantyman',
    'crew',
    'squeezebox',
    'guitar',
    'snare',
    'whistle',
    'tuba',
    'spoons',
    'bell',
    'cello',
    'clarinet',
    'trombone',
    'harp',
    'horn',
    'cannon',
    'shaker',
  ],

  // The last third: the fiddles break into running sixteenths and the cannon drum joins the stomp.
  finale: [
    line('violin_spic', 62, 0.4, ['a c b c a c b c a c b c a c b c']),
    line('timpani', 38, 0.5, ['r . . . r . . .']),
    line('tambourine', 0, 0.3, ['x x? x x? x x? x x?']),
  ],
  // All hands: the trumpet calls in the shanty rhythm, the crew shout on the stamps and the whole deck joins in.
  frenzy: [
    line('trumpet_stac', 62, 0.6, ['r . r r f . f f', "o . o o f' . . ."]),
    line('glock', 74, 0.34, ['a b c d c b a b c d c b a b c d']),
    line('snare', 0, 0.4, ['x! . x x x! . x x x! . x x x! x x x']),
    line('bass_drum', 0, 0.8, ['x x x x']),
    line('syn_shout_hey', 0, 0.6, ['x . . . x . . .']),
    line('timpani', 38, 0.55, ['r . . . f, . . .']),
  ],

  // An open deck with the wind taking the sound away; the ship's own band plays the set pieces.
  room: DECK_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      shimmer: 'sleighbells',
      ting: 'tambourine',
      boom: 'timpani',
      thump: 'bass_drum',
      bass: 'bass_pizz',
      sustain: 'horn_sus',
      pad: 'syn_accordion',
      lead: 'violin_sus',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
      knock: 'marimba',
    },
  },
};
