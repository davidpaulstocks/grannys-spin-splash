/**
 * Desert: an Arabic caravan in D hijaz at 96 beats a minute, in four.
 *
 * Hijaz is the scale of the desert: D, E flat, F sharp, G, A, B flat, C. The
 * second is a half step above the tonic and the third a whole step and a half
 * above it, a crooked stride (the augmented second) that no other scale in
 * the game has. The harmony is the three chords the mode gives: D major, the
 * E flat major a half step above it, and G minor, over a drone on D and A that
 * never moves. Every bar the E flat chord grinds against the drone and every
 * cadence falls from it back to D.
 *
 * Act one is the darbuka playing the maqsum (DUM tek . tek DUM . tek .: the
 * low drum and the rim), the drone, the oud and the ney. The oud and the ney
 * state Granny's theme in unison, an octave apart: the ney blows it with a
 * mordent on its long notes and a turn on the way down, and the oud picks
 * every long note as a tremolo. In the second half the strings sing a third
 * above them. Finger cymbals, the riq, a qanun on the off-beats,
 * a mizmar (the oboe) and a snake-charmer's clarinet fill the rest.
 *
 * One tune, always: the ney has it all eight bars, the oud
 * doubles it, the mizmar and the lantern bells double it too, and the strings
 * sing it a third above in the second half. The snake-charmer's clarinet is the
 * only counter-melody and moves only where the ney holds still; the percussion
 * other than the darbuka just marks the beat. A filter
 * opens over the round (`fx.fullness`), and the dunes are nearly dry.
 * Written for instruments already recorded, so it costs no download.
 */

import type { Score } from '../orchestra/score.types';
import { DUM, NEY, NEY_LIGHT, pickedFrom, SNAKE, STRINGS, TEK, TUNE_PLAIN } from './desert.parts';
import { DUNES_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** The bars in half the form: where the second voice comes in. */
const HALF_FORM = 4;

/** A dusty tone that clears as the caravan gathers. */
const DUNE_AIR = { closedHz: 800, openHz: 15000 } as const;

export const DESERT_SCORE: Score = {
  id: 'desert',
  bpm: 96,
  tonic: 'D',
  mode: 'hijaz',
  chords: ['D', 'D', 'Eb', 'D', 'Gm', 'Eb D', 'Gm', 'Eb D'],
  swing: 0,
  trim: 1.12,
  fx: { fullness: DUNE_AIR },

  bed: [
    line('cello_sus', 38, 0.14, ['1+5'], true),
    line('conga', 0, 0.2, ['x! . . . x? . . .']),
    line('triangle', 0, 0.06, ['. . x? .']),
  ],

  seats: [
    // ── Act one: the darbuka, the drone, the oud and the ney ─────────────
    struck('darbuka', 'Darbuka', 'conga', 0, 1.0, DUM, {
      icon: 'congas',
      light: ['x . x .'],
      with: [line('rimshot', 0, 0.5, TEK)],
      spray: 'rimshot',
    }),
    held('drone', 'Drone', 'cello_sus', 38, 0.55, ['1+5'], {
      icon: 'cello',
      light: ['1'],
    }),
    struck('oud', 'Oud', 'jazz_guitar', 50, 0.7, pickedFrom(NEY), {
      icon: 'acoustic_guitar',
      light: NEY_LIGHT,
      // The oud's low open course, plucked on the beat.
      with: [line('jazz_guitar', 38, 0.35, ['1 . . . 5 . . .'])],
      sprayFloor: 50,
    }),
    held('ney', 'Ney', 'flute_sus', 62, 1.1, NEY, {
      icon: 'flute',
      light: NEY_LIGHT,
      // At full speed a second flute, staccato, doubles the ney an octave up through the second half.
      ornament: line('flute_stac', 74, 0.25, ['.', '.', '.', '.', ...NEY.slice(HALF_FORM)]),
    }),

    // ── The second wave ──────────────────────────────────────────────────
    struck('zills', 'Finger Cymbals', 'triangle', 0, 0.4, ['x . . . x . . .'], {
      icon: 'cymbal',
      light: ['x . . .'],
    }),
    struck('bass', 'Dum Bass', 'bass_pizz', 38, 0.7, ['z . . . z . . f?', 'z . . . z . z? .'], {
      light: ['z . z .'],
      sprayFloor: 38,
    }),
    struck('riq', 'Riq', 'tambourine', 0, 0.3, ['x? . x? .'], { light: ['x . . .'] }),
    held('strings', 'Violins', 'violin_sus', 62, 0.4, STRINGS, {
      light: ['c - - -'],
    }),
    struck('qanun', 'Qanun', 'harp', 50, 0.4, ['. b+c . b+c . b+c . b+c'], {
      icon: 'harp',
      light: ['. b+c . .'],
    }),
    held('mizmar', 'Mizmar', 'oboe_sus', 62, 0.5, TUNE_PLAIN, {
      icon: 'clarinet',
      light: ['1 -'],
    }),
    struck('camelbells', 'Camel Bells', 'cowbell', 0, 0.3, ['x . . .'], {
      light: ['x . . .'],
    }),
    struck('sand', 'Sand Shaker', 'shaker', 0, 0.3, ['x? x? x? x?'], {
      light: ['. x . x'],
    }),
    held('horn', 'Alphorn', 'horn_sus', 50, 0.35, ['a - - - - - - -', 'a - - - b - - -'], {
      icon: 'french_horn',
      light: ['a -'],
    }),
    struck('lantern', 'Lantern Bells', 'glock', 74, 0.35, TUNE_PLAIN, {
      icon: 'glockenspiel',
      light: NEY_LIGHT,
    }),
    struck('bassoon', 'Bassoon', 'bassoon_stac', 38, 0.45, ['z . . .'], {
      light: ['z . . .'],
    }),
    struck('coins', 'Coin Bells', 'sleighbells', 0, 0.25, ['. x? . x?'], {
      icon: 'tambourine',
      light: ['. x . x'],
    }),
    struck('snake', 'Snake Clarinet', 'clarinet_stac', 50, 0.45, SNAKE, {
      icon: 'clarinet',
      light: ['.', '.', '.', '. . 3 2', '.', '.', '.', '3 . 2 .'],
    }),
    struck('claydrum', 'Clay Drum', 'conga', 0, 0.3, ['x? . . . x? . . .'], {
      icon: 'congas',
      light: ['x . . .'],
    }),
  ],

  lineup: [
    'darbuka',
    'drone',
    'oud',
    'ney',
    'zills',
    'bass',
    'riq',
    'strings',
    'qanun',
    'mizmar',
    'camelbells',
    'sand',
    'horn',
    'lantern',
    'bassoon',
    'coins',
    'snake',
    'claydrum',
  ],

  // The last third: the caravan breaks into a trot, the drums doubling the maqsum and the violins riding the beat.
  finale: [
    line('violin_spic', 62, 0.4, ['1 . 3 . 5 . 3 . 1 . 3 . 5 . 6 5']),
    line('tom_lo', 0, 0.45, ['x! . . x x . x . x! . . x x . x x?']),
    line('tambourine', 0, 0.3, ['x x? x! x? x x? x! x?']),
  ],
  // The oasis: the ney's tune high on the staccato flute, the war drums beating the maqsum, brass on the drone, the harp running.
  frenzy: [
    line('flute_stac', 74, 0.45, NEY),
    line('trumpet_stac', 62, 0.5, ['1 . 1 . 5 . 1 .', '1 . 1 . 2 . 1 .']),
    line('conga', 0, 0.6, DUM),
    line('rimshot', 0, 0.45, TEK),
    line('tom_lo', 0, 0.5, ['x . . . x . . .', 'x . . x x . . .']),
    line('timpani', 38, 0.55, ['1 . . . 5 . . .']),
    line('harp', 50, 0.35, ['. b+c . b+c . b+c . b+c']),
    line('tambourine', 0, 0.35, ['x! x x x! x x x! x']),
  ],

  // Open sand under a big sky, nearly dry; the caravan's own drums, bells, flute and oud play the set pieces.
  room: DUNES_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      swell: 'cymbal_swell',
      crash: 'cymbal_crash',
      shimmer: 'sleighbells',
      ting: 'triangle',
      boom: 'timpani',
      thump: 'conga',
      bass: 'bass_pizz',
      sustain: 'cello_sus',
      pad: 'violin_sus',
      lead: 'flute_sus',
      pluck: 'harp',
      chime: 'glock',
      tap: 'xylo',
      knock: 'jazz_guitar',
    },
  },
};
