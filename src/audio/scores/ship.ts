/**
 * Pirate Ship: a sea shanty in D dorian at 104, stomp on one and three, clap
 * on two and four.
 *
 * Third version, 2026-12-08. The 6/8 jig "didn't sound much like a sea shanty";
 * the call-and-response version that replaced it had, in the owner's words,
 * "zero tune, it just sounds like chaos". What went wrong there, as far as it
 * can be told without ears: the tune was split between two musicians who each
 * sang only every other bar, so it vanished whenever either was not spinning;
 * a dozen instruments each played a busy figure of their own; and the chords
 * were held suspended against a tune that sings the third.
 *
 * So this one is built the way a shanty band plays:
 *  - ONE tune, eight bars, sung right through by the shantyman (a fiddle with
 *    a voice on the same notes). It never stops while he is playing.
 *  - The tune is a shanty tune: a bar on D minor in the shanty rhythm (long,
 *    short-short, long, long) and a falling answer, then the very same two
 *    bars a tone lower on C, then up to the top note and home to D. Its first
 *    bar is the first bar of Granny's theme (fifth, third, fifth, octave).
 *  - Everyone who can carry a tune carries THAT tune: the tin whistle an
 *    octave above, the crew an octave below on the answers and the last line,
 *    the clarinet a third under it in the second half.
 *  - Everyone else keeps out of its way: bass and tuba on the beats, the
 *    squeezebox holding the chord, the guitar on the off-beats, one hand drum
 *    with the shanty rhythm. Plain chords from the first note (no suspension).
 *
 * Line-up: bass, the stomp and clap, the shantyman and the crew first.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { DECK_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The shanty: sung right through by the shantyman. Bars 3 and 4 are bars 1 and 2 a tone lower. */
export const SHANTY_TUNE: Bars = [
  "5 - 5 3 5 - 1' -",
  "1' - 7 6 5 - 3 -",
  '4 - 4 2 4 - 7 -',
  '7 - 6 5 4 - 2 -',
  "5 - 5 3 5 - 1' -",
  "1' - 2' 3' 2' - 1' -",
  '7 - 7 6 5 - 4 5',
  '5 - 3 - 1 - - -',
];
/** What a barely-spinning shantyman sings of it. */
const SHANTY_OUTLINE: Bars = [
  "5 - 5 1'",
  "1' - 5 3",
  '4 - 4 7',
  '7 - 4 2',
  "5 - 5 1'",
  "1' 3' 2' 1'",
  '7 - 5 4',
  '5 3 1 -',
];
/** The crew join in on the answers (bars 2 and 4) and the last two bars: the same tune, an octave under him. */
const CREW_LINES: Bars = [
  '.',
  SHANTY_TUNE[1] as string,
  '.',
  SHANTY_TUNE[3] as string,
  '.',
  '.',
  SHANTY_TUNE[6] as string,
  SHANTY_TUNE[7] as string,
];
/** "Hey!" after each answer, and "ho!" on the home note. */
const CREW_HEY: Bars = ['.', '. . . . . . . x', '.', '. . . . . . . x', '.', '.', '.', '.'];
const CREW_HO: Bars = ['.', '.', '.', '.', '.', '.', '.', '. . . . x . . .'];

/** The clarinet waits out the first half, then sings a third under the tune. */
const CLARINET_SHADOW: Bars = [
  '.',
  '.',
  '.',
  '.',
  '3 - 3 1 3 - 6 -',
  "6 - 7 1' 7 - 6 -",
  '5 - 5 4 3 - 2 3',
  '3 - 1 - 5, - - -',
];
/** The trombone marks the ends of the answers and the last line. */
const TROMBONE_ANSWER: Bars = [
  '.',
  '. . . . r . f .',
  '.',
  '. . . . r . f .',
  '.',
  '.',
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
    held('shantyman', 'The Shantyman', 'violin_sus', 62, 1.0, SHANTY_TUNE, {
      light: SHANTY_OUTLINE,
      with: [line('syn_vox_aah', 50, 0.7, SHANTY_TUNE, true)],
    }),
    held('crew', 'The Crew', 'syn_vox_ooh', 50, 0.85, CREW_LINES, {
      icon: 'speaking_trumpet',
      light: ['.', "1' - 5 3", '.', '7 - 4 2', '.', '.', '7 - 5 4', '5 3 1 -'],
      with: [line('syn_shout_hey', 0, 0.7, CREW_HEY), line('syn_shout_ho', 0, 0.7, CREW_HO)],
    }),
    held('squeezebox', 'Squeezebox', 'syn_accordion', 53, 0.55, ['a+c - - - a+c - - -'], {
      icon: 'accordion',
      light: ['a+c - - -'],
    }),
    struck('guitar', 'Guitar', 'jazz_guitar', 50, 0.4, ['. a+b+c . a+b+c . a+b+c . a+b+c'], {
      icon: 'banjo',
      light: ['. a+b+c . a+b+c'],
    }),
    struck('snare', 'Hand Drum', 'snare', 0, 0.7, ['x! . x? x x! . x? x'], {
      light: ['x . x .'],
      with: [line('tambourine', 0, 0.38, ['. . x . . . x .'])],
      spray: 'tambourine',
    }),
    held('whistle', 'Tin Whistle', 'syn_whistle', 74, 0.45, SHANTY_TUNE, {
      icon: 'tin_whistle',
      light: SHANTY_OUTLINE,
    }),
    struck('tuba', 'Tuba', 'tuba_stac', 38, 1.0, ['z . . . . . f .', 'z . . . f . . .'], {
      light: ['z . . .'],
      sprayFloor: 50,
    }),
    struck('spoons', 'Spoons', 'claves', 0, 0.35, ['. x . x . x . x'], {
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
      light: ['.', '.', '.', '.', '3 - 3 6', '6 - 7 6', '5 - 3 2', '3 1 5, -'],
    }),
    struck('trombone', 'Trombone', 'trombone_stac', 50, 0.45, TROMBONE_ANSWER, {
      light: ['.', '. . r .', '.', '. . r .', '.', '.', 'r . r .', 'r . . .'],
    }),
    struck('harp', 'Harp', 'harp', 62, 0.35, ['r . f . o . f .'], {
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
    struck('shaker', 'Shaker', 'shaker', 0, 0.3, ['x x? x x? x x? x x?'], {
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
