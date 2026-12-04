/**
 * Space Station: electronic pop in A lydian at 124 BPM. No synthesiser is
 * recorded, so this is built the way early synth records were: a bass that
 * pulses on every eighth note like a sequencer, an electric piano playing a
 * broken chord over and over in sixteenths, a soft four-on-the-floor kick,
 * and over it all a vibraphone tune of long notes and wide leaps that leans
 * on lydian's raised fourth (D sharp), the note that makes a major key feel
 * like it has left the ground. Glockenspiel blips tap out a signal.
 *
 * Written for instruments already recorded, so the band costs no download.
 * Line-up: bass, electric piano and vibraphone first (a root, a harmony and a tune).
 */

import type { Bars, Score } from '../orchestra/score.types';
import { STATION_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The vibraphone's tune, in scale degrees of A lydian (A B C# D# E F# G#). */
const ORBIT: Bars = [
  "5 - - - 7 - 3' -",
  "2' - - - 4 - - -",
  "3' - 2' - 7 - 5 -",
  '6 - - - 4 - 2 -',
  "1' - - - 3' - 5' -",
  "6' - - - 5' - 3' -",
  "4' - 2' - 7 - 6 -",
  '5 - - - - - . .',
];

export const SPACE_SCORE: Score = {
  id: 'space',
  bpm: 124,
  tonic: 'A',
  mode: 'lydian',
  chords: ['Amaj7', 'B', 'C#m7', 'B', 'Amaj7', 'F#m7', 'B', 'Amaj7'],
  swing: 0,

  bed: [
    line('epiano', 57, 0.12, ['a . c .']),
    line('ebass', 33, 0.28, ['r . r .']),
    line('hat_closed', 0, 0.1, ['. x? . x?']),
  ],

  seats: [
    struck('bass', 'Pulse Bass', 'ebass', 33, 0.9, ['r r r o r r o r'], {
      light: ['r . r .'],
      sprayFloor: 45,
    }),
    struck('arp', 'Electric Piano', 'epiano', 57, 0.7, ['a c b d a c b d a c b d c b a .'], {
      light: ['a c b d'],
    }),
    struck('vibes', 'Vibraphone', 'vibes', 69, 0.8, ORBIT, {
      light: [
        '5 - 7 -',
        "2' - 4 -",
        "3' - 7 -",
        '6 - 4 -',
        "1' - 3' -",
        "6' - 5' -",
        "4' - 7 -",
        '5 - - -',
      ],
      ornament: line('glock', 81, 0.25, ['. . . . . . c .']),
    }),
    struck('kick', 'Kick Drum', 'kick', 0, 1, ['x . x . x . x .'], {
      icon: 'bass_drum',
      light: ['x . x .'],
    }),
    struck(
      'hats',
      'Hi-Hats',
      'hat_closed',
      0,
      0.45,
      ['x? x? x x? x? x? x x? x? x? x x? x? x? x x?'],
      {
        light: ['. x . x'],
      },
    ),
    struck('clap', 'Claps', 'clap', 0, 0.7, ['. . x . . . x x?'], {
      light: ['. x . x'],
    }),
    struck(
      'blips',
      'Signal Blips',
      'glock',
      81,
      0.45,
      ['c . . c . . . . . . c . . . . .', '. . . . . . c . c . . . . . . .'],
      {
        icon: 'glockenspiel',
        light: ['c . . .', '. . c .'],
      },
    ),
    struck('clav', 'Clavinet', 'clav', 57, 0.5, ['. . a+c . . a+c . . . . a+c . . a+c a+c .'], {
      light: ['. a+c . a+c'],
    }),
    held('strings', 'Star Strings', 'violin_sus', 69, 0.45, ['a+c - - - - - - -'], {
      light: ['a -'],
    }),
    struck('marimba', 'Moon Marimba', 'marimba', 57, 0.5, ['a . . b . . c .', 'd . . c . . b .'], {
      light: ['a . . b', 'd . . c'],
    }),
    struck('robot', 'Robot Bassoon', 'bassoon_stac', 45, 0.55, ['r . r r . r . .'], {
      icon: 'bassoon',
      light: ['r . r .'],
    }),
    struck('satellite', 'Satellite Ping', 'flute_stac', 81, 0.45, ['. . . . c . c? .', '.'], {
      icon: 'flute',
      light: ['. . c .', '.'],
    }),
    held(
      'theremin',
      'Theremin',
      'oboe_sus',
      69,
      0.45,
      ['.', '.', '.', '4 - - - 6 - - -', '.', '.', '.', "3' - - - 1' - - -"],
      {
        icon: 'clarinet',
        light: ['.', '.', '.', '4 - 6 -', '.', '.', '.', "3' - 1' -"],
      },
    ),
    struck('shaker', 'Stardust Shaker', 'shaker', 0, 0.4, ['x x? x x? x x? x! x?'], {
      light: ['x . x .'],
    }),
    struck(
      'toms',
      'Asteroid Toms',
      'tom_hi',
      0,
      0.55,
      ['.', '.', '.', '.', '.', '.', '.', '. . . . x x . .'],
      {
        icon: 'tom_toms',
        light: ['.', '.', '.', '.', '.', '.', '.', '. . x .'],
        with: [line('tom_lo', 0, 0.5, ['.', '.', '.', '.', '.', '.', '.', '. . . . . . x x'])],
      },
    ),
    held('horn', 'Comet Horn', 'horn_sus', 57, 0.45, ['. . . . . . b -', 'c - - - . . . .'], {
      light: ['. . . b', 'c - . .'],
    }),
    struck('boom', 'Rocket Boom', 'timpani', 33, 0.8, ['r . . . . . . .', '.', '.', '.'], {
      icon: 'bass_drum',
      light: ['r . . .', '.', '.', '.'],
    }),
    struck('crash', 'Crash Cymbal', 'crash', 0, 0.45, ['x . . . . . . .', '.', '.', '.'], {
      light: ['x . . .', '.', '.', '.'],
    }),
  ],

  lineup: [
    'bass',
    'arp',
    'vibes',
    'kick',
    'hats',
    'clap',
    'blips',
    'clav',
    'strings',
    'marimba',
    'robot',
    'satellite',
    'theremin',
    'shaker',
    'toms',
    'horn',
    'boom',
    'crash',
  ],

  // The last third: the sequence doubles and the bass jumps octaves.
  finale: [
    line('epiano', 69, 0.4, ['d c a c d c a c d b a b d b a b']),
    line('ebass', 33, 0.5, ['r o r o r o r o']),
    line('hat_open', 0, 0.25, ['. x . x . x x x']),
  ],
  // Lift-off: a call that climbs a step every beat, a countdown that speeds up, full chord.
  frenzy: [
    line('trumpet_stac', 57, 0.5, ["r . . . f . . . o . . . f' . . ."]),
    line('glock', 81, 0.35, ['c . c . c . c . c c c c c c c c']),
    line('snare_kit', 0, 0.4, ['. . x . . . x . . . x . x x x x']),
    line('kick', 0, 0.8, ['x . x . x . x x']),
    line('ebass', 33, 0.5, ['r r o o r r o o']),
    line('epiano', 57, 0.3, ['a+b+c+d - - - - - - -'], true),
  ],

  // A metal station, crisp and a little ringing, bright from the first second; its own kit and keys play the set pieces.
  room: STATION_ROOM,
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
      chime: 'vibes',
      tap: 'epiano',
      knock: 'clav',
    },
    shifts: { chime: -12, pluck: -12, tap: -24 },
  },
};
