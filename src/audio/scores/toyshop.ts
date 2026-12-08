/**
 * Toy Shop: a music box and an 8-bit console, in C major at 132 BPM.
 *
 * The band is built the way a cartridge soundtrack is built, from four voices
 * on four channels: a triangle-wave bass that bounces from a note to its octave
 * in eighths, a noise channel for the drums, a square-wave channel that runs
 * every chord as a three-note arpeggio (sixteen notes to the bar, which is how
 * a console with no chords fakes them), and a music box carrying the tune. A
 * wind-up key ratchets at the top of every fourth bar, as if the whole shop
 * had just been wound. The whole band goes through a six-bit crusher
 * (`fx.crush`), which is what turns the clean synthesisers into hardware.
 *
 * Granny's theme belongs to the music box, which plays it the way a music box
 * does: each note is plucked from a comb, so every long note is re-struck with
 * a little turn (the written grace notes, in ghost velocity). A square-wave
 * lead doubles the box an octave above once the musician is at full speed, and
 * a second square voice sings the theme a third higher in the second half.
 *
 * The harmony is the one every cartridge uses: C, G, A minor, E minor, F, C,
 * then F and D minor seventh in one bar, and G.
 *
 * One tune, always there (the owner heard an earlier score of this kind and
 * called it chaos): the music box plays all eight bars and is the loudest
 * pitched voice; the square lead, the xylophone and the pulse voice only double
 * it, and the whistle has the one counter-melody, in the bar where the tune
 * holds still. Bass on the beats, one chord held, one off-beat piano.
 *
 * Line-up: bass, noise drums, music box and the arpeggio first, so four
 * musicians are already a game title screen.
 */

import type { Score } from '../orchestra/score.types';
import { TOY_SHOP_ROOM } from './rooms';
import { held, line, struck } from './shared';
import { GRANNY_THEME_LIGHT } from './theme';
import { ARPEGGIOS, HOME_THEME, MUSIC_BOX, SQUARE_HARMONY, WIND_UP } from './toyshop.parts';

/** Crushed to six bits: a clean synth becomes a chip. */
const CHIP_CRUSH = { bits: 6 } as const;
/** Muffled with a few toys awake, the whole shelf with all of them. */
const SHELF = { closedHz: 1400, openHz: 16000 } as const;

export const TOYSHOP_SCORE: Score = {
  id: 'toyshop',
  bpm: 132,
  tonic: 'Eb',
  mode: 'major',
  chords: ['Eb', 'Bb', 'Cm', 'Gm', 'Ab', 'Eb', 'Ab Fm7', 'Bb'],
  swing: 0,
  trim: 1.4,
  fx: { crush: CHIP_CRUSH, fullness: SHELF },

  bed: [
    line('syn_chip_tri', 39, 0.14, ['r . . . . . . .']),
    line('syn_glass', 63, 0.1, ['a+c - - - - - - -'], true),
    line('syn_tick', 0, 0.14, ['x . . . x . . .']),
  ],

  seats: [
    // ── Act one: the four channels of the console ────────────────────────
    struck(
      'bass',
      'Triangle Bass',
      'syn_chip_tri',
      39,
      1.33,
      ['r o r o r o r o', 'r o r o r o r o', 'r o r o r o r o', 'r o r o f o t f'],
      { icon: 'keytar', light: ['r . o .'], sprayFloor: 51 },
    ),
    struck(
      'drums',
      'Noise Drums',
      'syn_chip_noise',
      0,
      1.16,
      ['x! . x? . x . x? . x! . x? . x . x? x'],
      {
        icon: 'drum_machine',
        light: ['x . x? .'],
        spray: 'syn_tick',
      },
    ),
    struck('musicbox', 'Music Box', 'syn_musicbox', 63, 2.0, MUSIC_BOX, {
      icon: 'glockenspiel',
      light: GRANNY_THEME_LIGHT,
      ornament: line('syn_chip_square', 75, 0.5, HOME_THEME),
    }),
    struck('arp', 'Square Arpeggio', 'syn_chip_square', 63, 0.7, ARPEGGIOS, {
      icon: 'synthesiser',
      light: ['a b c b'],
    }),

    // ── The shop fills out: everyone keeps out of the tune's way ──────────
    struck('windup', 'Wind-up Key', 'syn_rattle', 0, 1.0, WIND_UP, {
      icon: 'clappers',
      light: ['.', '.', '.', 'x . . .', '.', '.', '.', 'x . . .'],
    }),
    held('harmony', 'Pulse Voice', 'syn_lead_square', 63, 0.83, SQUARE_HARMONY, {
      icon: 'keytar',
      light: ['.', '.', '.', '.', '7 -', "5' -", "1' -", "3' -"],
    }),
    struck('xylo', 'Toy Xylophone', 'xylo', 63, 0.75, HOME_THEME, {
      icon: 'marimba',
      light: GRANNY_THEME_LIGHT,
    }),
    struck(
      'glock',
      'Glockenspiel',
      'glock',
      82,
      0.59,
      ['c . . . . . . .', '.', 'd . . . . . . .', '.'],
      {
        light: ['c . . .'],
      },
    ),
    struck('piano', 'Toy Piano', 'syn_pluck', 63, 0.67, ['. a+c . a+c . a+c . a+c'], {
      icon: 'piano',
      light: ['. a+c . .'],
    }),
    held(
      'whistle',
      'Toy Whistle',
      'syn_whistle',
      75,
      0.67,
      ['.', '.', '.', '. . . . 3 . 5 .', '.', '.', '.', '.'],
      { icon: 'tin_whistle', light: ['.', '.', '.', '. . 3 .', '.', '.', '.', '.'] },
    ),
    struck('tin', 'Tin Drum', 'snare', 0, 0.59, ['. . x . . . x .'], {
      light: ['. . x .'],
    }),
    struck('jingle', 'Jingle Bells', 'sleighbells', 0, 0.49, ['x . x . x . x .'], {
      light: ['x . . .'],
    }),
    held('dolls', 'Choir of Dolls', 'syn_vox_ooh', 58, 0.67, ['a+b+c - - - - - - -'], {
      icon: 'speaking_trumpet',
      light: ['b -'],
    }),
    struck(
      'laser',
      'Ray Gun',
      'syn_zap',
      0,
      0.49,
      ['.', 'x . . . . . . .', '.', '. . . . . . x .'],
      {
        icon: 'turntable',
        light: ['.', 'x . . .', '.', '.'],
      },
    ),
    struck('triangle', 'Triangle', 'triangle', 0, 0.49, ['x . x .'], {
      light: ['x . . .'],
    }),
    struck('popgun', 'Pop Gun', 'syn_whip', 0, 0.59, ['.', '.', '.', '. . . . . . x .'], {
      icon: 'clappers',
      light: ['.', '.', '.', '. . . x'],
    }),
    struck('rubber', 'Rubber Band', 'syn_bass_fm', 51, 0.59, ['r . . . f . . .'], {
      icon: 'keytar',
      light: ['r . . .'],
    }),
    struck(
      'trumpet',
      'Toy Trumpet',
      'syn_lead_saw',
      63,
      0.49,
      [
        '.',
        '.',
        '.',
        '.',
        'r . . . r . . .',
        'f . . . r . . .',
        'r . . . f . . .',
        'r . . . . . . .',
      ],
      { icon: 'trumpet', light: ['.', '.', '.', '.', 'r . . .', 'f . . .', 'r . . .', 'r . . .'] },
    ),
  ],

  lineup: [
    'bass',
    'drums',
    'musicbox',
    'arp',
    'windup',
    'harmony',
    'xylo',
    'glock',
    'piano',
    'whistle',
    'tin',
    'jingle',
    'dolls',
    'laser',
    'triangle',
    'popgun',
    'rubber',
    'trumpet',
  ],

  // The last third: the console runs the arpeggios an octave up and the bass bounces on every eighth.
  finale: [
    line('syn_chip_square', 75, 0.28, ['a c b c a c b c a c b c a c b c']),
    line('syn_chip_noise', 0, 0.3, ['x? x x? x x? x x? x']),
    line('syn_chip_tri', 39, 0.5, ['r r o r r r o f']),
  ],
  // The high score: the music box and the square lead shout the theme's opening together over the full machine.
  frenzy: [
    line('syn_musicbox', 63, 0.8, ["5 . 3 5 1' . 5 . 3 5 1' 3' 5' . . ."]),
    line('syn_chip_square', 75, 0.4, ["5 . 3 5 1' . 5 . 3 5 1' 3' 5' . . ."]),
    line('syn_chip_noise', 0, 0.45, ['x! . x x x! . x x']),
    line('syn_chip_tri', 39, 0.55, ['r o r o r o r o']),
    line('syn_zap', 0, 0.3, ['x . . . . . . . x . . . . . . .']),
    line('syn_rattle', 0, 0.4, ['x . . . . . . .']),
  ],

  // A cosy shop of wood and shelves: a little reverb, a touch dark until the round opens it up.
  room: TOY_SHOP_ROOM,
  palette: {
    instruments: {
      roll: 'syn_chip_noise',
      swell: 'syn_riser',
      crash: 'syn_hat_open',
      shimmer: 'syn_rattle',
      ting: 'syn_tick',
      boom: 'syn_tom',
      thump: 'syn_kick_808',
      bass: 'syn_chip_tri',
      sustain: 'syn_glass',
      pad: 'syn_glass',
      lead: 'syn_musicbox',
      pluck: 'syn_chip_square',
      chime: 'syn_musicbox',
      tap: 'syn_bell_fm',
      knock: 'syn_keys_fm',
    },
  },
};
