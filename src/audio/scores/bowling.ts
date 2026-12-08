/**
 * Bowling Alley: fifties rock and roll in E mixolydian at 168 beats a minute,
 * in a 12/8 shuffle (four beats a bar, each a triplet: the first and third
 * step of every beat swing, the middle one is silent).
 *
 * The mode is mixolydian because the music needs the flat seventh: the boogie
 * bass climbs 1 3 5 6 b7 and back, and Granny's tune, which touches its own
 * seventh in its second bar, goes bluesy on the D natural. The form is the
 * twelve-bar blues squeezed into eight: E7, E7, A, E7, a suspended B, A, E7,
 * and E7 turning into the B (the dominant is left suspended because the
 * leading note D sharp is not in the mode, and a B with no third is what a
 * piano player plays when the turnaround should just push on).
 *
 * Act one is four players, and they are the whole genre: a slap bass walking
 * the boogie, a piano hammering triplets high up, a snare on two and four with
 * ghost notes in front of it, and a honking tenor sax. The sax plays Granny's
 * theme, all eight bars with no rest, the way a rock and roll tenor plays
 * anything: every long note chopped into repeated notes ("5 . 5 3 . 5 1' . 1'"),
 * and the last bar lands on the home note. The jukebox bells double it an
 * octave up, and in the second half, at full speed, the guitar rides a third
 * above the sax; otherwise the guitar only chops the backbeat. The pins go
 * over on the first beat of the form (a crash and the anvil), the ball rolls
 * down the toms in the last bar, and the piano slides down the whole
 * keyboard after it.
 *
 * The production is slapback: one step of echo (a hundred and twenty
 * milliseconds), hardly any feedback, on the sax, the guitar and the voices.
 * The room opens as the band fills (`fx.fullness`). Written only for instruments that
 * are already recorded, so it costs no download.
 */

import type { Score } from '../orchestra/score.types';
import {
  BALL,
  BOOGIE,
  BOOGIE_LIGHT,
  GUITAR_CHOP,
  GUITAR_THIRD,
  HONK,
  HONK_LIGHT,
  PIANO_TRIPLETS,
  SLIDE,
  SNARE,
  TRUMPET,
} from './bowling.parts';
import { ALLEY_ROOM } from './rooms';
import { held, line, struck } from './shared';

/** Twelve steps to a bar, three to a beat: 12/8. */
const SHUFFLE = { stepsPerBar: 12, stepsPerBeat: 3 } as const;

/** A slapback echo: one step, hardly any feedback, only on the lead voices. */
const SLAPBACK = {
  steps: 1,
  feedback: 0.1,
  mix: 0.28,
  seats: ['sax', 'guitar', 'doowop'],
} as const;
/** A little muffled with a few players, the whole hall with the whole band. */
const ALLEY_AIR = { closedHz: 1100, openHz: 16000 } as const;

export const BOWLING_SCORE: Score = {
  id: 'bowling',
  bpm: 168,
  ...SHUFFLE,
  tonic: 'E',
  mode: 'mixolydian',
  chords: ['E7', 'E7', 'A', 'E7', 'Bsus4', 'A', 'E7', 'E7 Bsus4'],
  swing: 0,
  trim: 1.1,
  fx: { delay: SLAPBACK, fullness: ALLEY_AIR },

  bed: [
    line('jazz_bass', 40, 0.26, ['r . f .']),
    line('piano', 64, 0.08, ['. . . a+c']),
    line('hat_closed', 0, 0.1, ['. . x? . . x? . . x? . . x?']),
  ],

  seats: [
    // ── Act one: the slap bass, the piano, the snare and the sax ─────────
    struck('bass', 'Slap Bass', 'jazz_bass', 40, 0.8, BOOGIE, {
      icon: 'double_bass',
      light: BOOGIE_LIGHT,
      // At full speed the slap: an octave pop on two and four.
      ornament: line('jazz_bass', 40, 0.3, ["z'? . . z'! . . . . . z'! . ."]),
      sprayFloor: 52,
    }),
    struck('piano', 'Boogie Piano', 'piano', 72, 0.5, PIANO_TRIPLETS, {
      light: ['b+c . b+c .'],
      // The left hand doubles the bass, boogie-woogie style.
      ornament: line('piano', 40, 0.3, BOOGIE),
    }),
    struck('snare', 'Snare Drum', 'snare_kit', 0, 0.85, SNARE, {
      icon: 'snare_drum',
      light: ['. x . x'],
    }),
    struck('sax', 'Honking Sax', 'tenor_stac', 52, 1.1, HONK, {
      icon: 'saxophone',
      light: HONK_LIGHT,
    }),

    // ── The second wave ──────────────────────────────────────────────────
    struck('guitar', 'Rock and Roll Guitar', 'jazz_guitar', 52, 0.55, GUITAR_CHOP, {
      icon: 'electric_guitar',
      drive: 0.2,
      light: ['. . . a+c'],
      ornament: line('jazz_guitar', 52, 0.45, GUITAR_THIRD),
      sprayFloor: 52,
    }),
    struck(
      'kick',
      'Kick Drum',
      'kick',
      0,
      1.0,
      [
        'x . . . . . x . . . . .',
        'x . . . . . x . . x? . .',
        'x . . . . . x . . . . .',
        'x . . . . x? x . . x . x?',
      ],
      { icon: 'bass_drum', light: ['x . x .'] },
    ),
    struck('ride', 'Ride Cymbal', 'ride', 0, 0.45, ['x . x x! . x x . x x! . x'], {
      icon: 'cymbal',
      light: ['x . x .'],
    }),
    struck(
      'claps',
      'Hand Claps',
      'clap',
      0,
      0.8,
      ['. . . x . . . . . x . .', '. . . x . . . . . x x? .'],
      {
        light: ['. x . x'],
      },
    ),
    held(
      'doowop',
      'Doo-Wop Singers',
      'syn_vox_ooh',
      57,
      0.4,
      ['b - c -', 'c - b -', 'b - a -', 'a - b -'],
      {
        icon: 'speaking_trumpet',
        light: ['b - - -'],
      },
    ),
    struck('trumpet', 'Trumpets', 'trumpet_stac', 64, 0.55, TRUMPET, {
      light: ['. . . a+c'],
    }),
    struck(
      'trombone',
      'Trombone',
      'trombone_stac',
      40,
      0.55,
      ['z . . .', 'z . z .', 'z . . z', 'z . z z'],
      {
        light: ['z . . .'],
      },
    ),
    struck('tambourine', 'Tambourine', 'tambourine', 0, 0.45, ['. . x . . x . . x . . x'], {
      light: ['. x . x'],
    }),
    struck('jukebox', 'Jukebox Bells', 'glock', 76, 0.4, HONK, {
      icon: 'glockenspiel',
      light: HONK_LIGHT,
    }),
    held('organ', 'Rink Organ', 'organ', 48, 0.35, ['a+b+c - - -', 'a+c - - -'], {
      light: ['a+c - - -'],
    }),

    // ── The alley itself ─────────────────────────────────────────────────
    struck('ball', 'Rolling Ball', 'tom_lo', 0, 0.6, BALL, {
      icon: 'tom_toms',
      light: ['.', '.', '.', '.', '.', '.', '.', 'x x x x'],
    }),
    struck(
      'pins',
      'Crashing Pins',
      'cymbal_crash',
      0,
      0.5,
      ['x . . .', '.', '.', '.', 'x? . . .', '.', '.', '.'],
      {
        icon: 'cymbal',
        light: ['x . . .', '.', '.', '.', '.', '.', '.', '.'],
        with: [line('anvil', 0, 0.45, ['x . . .', '.', '.', '.', '.', '.', '.', '.'])],
      },
    ),
    struck(
      'strike',
      'Tumbling Pins',
      'claves',
      0,
      0.5,
      ['. x? x x . x? x . x? x x? x', '.', '.', '.'],
      {
        icon: 'clappers',
        light: ['x x . .', '.', '.', '.'],
      },
    ),
    struck('gliss', 'Piano Slide', 'piano', 64, 0.45, SLIDE, {
      icon: 'piano',
      light: ['.', '.', '.', '.', '.', '.', '.', "1' 5 1 ."],
    }),
  ],

  lineup: [
    'bass',
    'piano',
    'snare',
    'sax',
    'guitar',
    'kick',
    'ride',
    'claps',
    'doowop',
    'trumpet',
    'trombone',
    'tambourine',
    'jukebox',
    'organ',
    'ball',
    'pins',
    'strike',
    'gliss',
  ],

  // The last third: the kit goes to a train beat in triplets and the piano pounds the boogie in octaves.
  finale: [
    line('snare_kit', 0, 0.5, ['x? x? x x? x? x x? x? x x? x? x']),
    line('piano', 40, 0.4, [
      '1 . 1 1 . 1 1 . 1 1 . 1',
      '1 . 1 1 . 1 1 . 1 1 . 1',
      '4 . 4 4 . 4 4 . 4 4 . 4',
      '1 . 1 1 . 1 5 . 5 5 . 5',
    ]),
    line('tom_lo', 0, 0.45, ['.', '.', '.', 'x x x x']),
  ],
  // STRIKE: the sax honks the tune again over the pounding piano, the kick stamps every beat.
  frenzy: [
    line('tenor_stac', 52, 0.7, HONK),
    line('piano', 72, 0.4, ['a+c a+c a+c a+c a+c a+c a+c a+c a+c a+c a+c a+c']),
    line('trumpet_stac', 64, 0.5, ['a+c . . . . . a+c . . a+c a+c .']),
    line('snare_kit', 0, 0.45, ['. . x? x! . . . . x? x! . x!']),
    line('kick', 0, 0.9, ['x . . x . . x . . x . .']),
    line('crash', 0, 0.5, ['x . . .', '.', '.', '.']),
    line('tom_lo', 0, 0.4, ['x? x? x x? x? x x? x? x . . .']),
  ],

  // A big hard-walled alley, bright and a little boomy; the band's own kit, keys and horns play the set pieces.
  room: ALLEY_ROOM,
  palette: {
    instruments: {
      roll: 'tom_hi',
      swell: 'hat_open',
      crash: 'crash',
      shimmer: 'tambourine',
      ting: 'hat_closed',
      boom: 'tom_lo',
      thump: 'kick',
      bass: 'jazz_bass',
      sustain: 'trombone_sus',
      pad: 'organ',
      lead: 'tenor_stac',
      pluck: 'piano',
      chime: 'vibes',
      tap: 'glock',
      knock: 'piano',
    },
    shifts: { pad: -12, lead: -12, pluck: -12, chime: -12 },
  },
};
