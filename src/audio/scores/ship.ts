/**
 * Pirate Ship: a sea shanty in D dorian, in 6/8 at 100 beats a minute (two
 * beats to a bar, each a dotted quarter, so it rolls like a deck).
 *
 * Dorian is the shanty mode: a minor key whose sixth is bright, so the G major
 * chord lifts like a sail filling. The bass and the stomp go "heave ... ho" on
 * the two beats, the squeezebox pumps the off-beats (oom-pah-pah, oom-pah-pah),
 * the spoons rattle the jig rhythm, and the crew hum the harmony and shout
 * "ho!" at the ends of the lines, "hey!" before the tune comes round again.
 *
 * The fiddle plays Granny's theme re-barred into a jig. In dorian its first
 * line (the fifth, the third, the fifth, the octave) sits squarely on D minor,
 * and its third bar runs down through B natural, the note that makes it sound
 * like the sea and not like sorrow. The tin whistle answers the ends of the
 * first lines, then dances a counter-tune over the second half while a
 * clarinet shadows the fiddle a third below.
 *
 * Until the whole band is playing the chords are suspended
 * (`suspendUntilFull`): open fourths and fifths, the sound of a crew waiting
 * for the wind. Line-up: bass, squeezebox, fiddle and the stomp first.
 */

import type { Bars, Score } from '../orchestra/score.types';
import { DECK_ROOM } from './rooms';
import { held, line, struck } from './shared';
import { GRANNY_THEME_COMPOUND, GRANNY_THEME_COMPOUND_LIGHT } from './theme';

/** Twelve steps to a bar, six to a beat: 6/8. */
const JIG = { stepsPerBar: 12, stepsPerBeat: 6 } as const;

/** The tin whistle: answers the ends of lines two and four, then a counter-tune over the second half. */
const WHISTLE: Bars = [
  '.',
  ". . . 2' 1' 7",
  '.',
  '. . . 5 6 7',
  '5 - 3 5 6 7',
  "1' - 5 4 - 2",
  "4 - 6 1' - 5",
  '7 - - 5 - -',
];

/** The clarinet waits out the first half, then shadows the fiddle a third below. */
const CLARINET_SHADOW: Bars = [
  '.',
  '.',
  '.',
  '.',
  "3 - 1 3 6 1'",
  "1' - 6 5 4 3",
  "4 - 3 4 6 1'",
  '7 - - 6 5 7',
];

/** "Ho!" at the end of every second line, and three of them to bring the verse home. */
const CREW_HO: Bars = [
  '.',
  '. . . x . .',
  '.',
  'x . . x . .',
  '.',
  '. . . x . .',
  '.',
  'x . x x . .',
];
/** "Hey!" on the last eighth before the tune comes round. */
const CREW_HEY: Bars = ['.', '.', '.', '. . . . . x', '.', '.', '.', '. . . . . x'];

/** The surfacing filter: a little muffled with a few hands on deck, open air with the whole crew. */
const SEA_AIR = { closedHz: 900, openHz: 16000 } as const;

export const SHIP_SCORE: Score = {
  id: 'ship',
  bpm: 100,
  ...JIG,
  tonic: 'D',
  mode: 'dorian',
  chords: ['Dm', 'C', 'Dm G', 'G Am', 'Dm', 'Dm C', 'G Dm', 'C Am'],
  swing: 0,
  suspendUntilFull: true,
  fx: { fullness: SEA_AIR },

  bed: [
    line('cello_sus', 38, 0.12, ['r+f - - - - -'], true),
    line('bass_drum', 0, 0.25, ['x . . . . .']),
    line('shaker', 0, 0.12, ['x? . . x? . .']),
  ],

  seats: [
    struck('bass', 'Double Bass', 'bass_pizz', 38, 0.9, ['z . . f . .', 'z . . f . z'], {
      light: ['z .'],
      ornament: line('cello_pizz', 50, 0.38, ['. . z . . f']),
      sprayFloor: 50,
    }),
    held('squeezebox', 'Squeezebox', 'syn_accordion', 53, 0.7, ['. a+c a+c . b+c b+c'], {
      icon: 'accordion',
      light: ['a+c - - b+c - -'],
    }),
    held('fiddle', 'Fiddle', 'violin_sus', 62, 0.85, GRANNY_THEME_COMPOUND, {
      light: GRANNY_THEME_COMPOUND_LIGHT,
      ornament: line('violin_pizz', 62, 0.3, ['. a c . b c']),
    }),
    struck('stomp', 'Stomp and Clap', 'bass_drum', 0, 1.1, ['x . . . . .', 'x . . . . x'], {
      icon: 'bass_drum',
      light: ['x .'],
      with: [line('syn_clap', 0, 0.5, ['. . . x . .'])],
      spray: 'syn_clap',
    }),
    held('crew', 'The Crew', 'syn_vox_ooh', 57, 0.5, ['b - - c - -', 'b - - - - -'], {
      icon: 'speaking_trumpet',
      light: ['b -'],
      with: [line('syn_shout_ho', 0, 0.8, CREW_HO), line('syn_shout_hey', 0, 0.8, CREW_HEY)],
    }),
    struck('snare', 'Snare and Tambourine', 'snare', 0, 0.7, ['x . x? x . x?'], {
      light: ['x x'],
      with: [line('tambourine', 0, 0.38, ['. x? x . x? x'])],
      spray: 'tambourine',
    }),
    held('whistle', 'Tin Whistle', 'syn_whistle', 74, 0.6, WHISTLE, {
      icon: 'tin_whistle',
      light: ['.', ". 2'", '.', '. 5', '5 5', "1' 4", "4 1'", '7 5'],
    }),
    struck('guitar', 'Guitar', 'jazz_guitar', 50, 0.55, ['a+b+c . a+b+c a+b+c . a+b+c'], {
      icon: 'banjo',
      light: ['a+b+c a+b+c'],
    }),
    struck('tuba', 'Tuba', 'tuba_stac', 38, 1.0, ['z . . . . f', 'z . . f . .'], {
      light: ['z .'],
      sprayFloor: 50,
    }),
    struck('spoons', 'Spoons', 'claves', 0, 0.5, ['x x? x x x? x'], {
      icon: 'spoons',
      light: ['x x'],
    }),
    struck('bell', "Ship's Bell", 'glock', 74, 0.5, ['c . . . . .', '.', 'c . . c . .', '.'], {
      icon: 'ships_bell',
      light: ['c .', '.'],
    }),
    held('cello', 'Cello', 'cello_sus', 38, 0.6, ['r+f - - - - -'], {
      light: ['r -'],
    }),
    held('clarinet', 'Clarinet', 'clarinet_sus', 62, 0.5, CLARINET_SHADOW, {
      light: ['.', '.', '.', '.', '3 6', "1' 5", '4 6', '7 6'],
    }),
    struck('trombone', 'Trombone', 'trombone_stac', 50, 0.6, ['. . r . f .', '. . t . r .'], {
      light: ['. r'],
    }),
    struck('harp', 'Harp', 'harp', 62, 0.5, ["r f o t' o f r f o t' o f"], {
      light: ['r o'],
    }),
    held('horn', 'French Horn', 'horn_sus', 50, 0.5, ['b - - - - -', 'b - - c - -'], {
      light: ['b -'],
    }),
    struck('cannon', 'Cannon Drum', 'timpani', 38, 0.9, ['r . . . . .', '.', '.', '. . . f . r'], {
      icon: 'bass_drum',
      light: ['r .', '.', '.', '.'],
    }),
    struck('shaker', 'Shaker', 'shaker', 0, 0.45, ['x x? x? x x? x?'], {
      light: ['x x'],
    }),
  ],

  lineup: [
    'bass',
    'squeezebox',
    'fiddle',
    'stomp',
    'crew',
    'snare',
    'whistle',
    'guitar',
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

  // The last third: the fiddles break into running sixteenths and the cannon drum drives the two beats.
  finale: [
    line('violin_spic', 62, 0.4, ['a c b c a c b c a c b c']),
    line('timpani', 38, 0.5, ['r . . r . .']),
    line('tambourine', 0, 0.3, ['x x? x? x x? x?']),
  ],
  // All hands: the trumpet calls, the crew shout on every beat and the whole deck stamps.
  frenzy: [
    line('trumpet_stac', 62, 0.6, ['r . r f . f', "o . o f' . ."]),
    line('glock', 74, 0.34, ['a b c d c b a b c d c b']),
    line('snare', 0, 0.4, ['x x? x? x x? x? x x? x? x x x']),
    line('bass_drum', 0, 0.8, ['x . . x . .']),
    line('syn_shout_hey', 0, 0.6, ['x . . x . .']),
    line('timpani', 38, 0.55, ['r . . f, . .']),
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
