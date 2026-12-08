/**
 * Space Station: French house in A minor at 124 BPM, all of it synthesised.
 *
 * The recipe is the one the genre is built on. A kick drum on every beat, and
 * everything else in the band dips each time it lands, so the whole track
 * pumps. An open hi-hat on every off-beat and a clap on two and four. A bass
 * that bounces between a note and its octave. A filter over the whole band that
 * is nearly shut when a couple of musicians are playing and opens as the band
 * fills, so the music surfaces from underwater (`fx.fullness`). And a robot
 * voice singing Granny's theme, which in A minor over F major seventh turns
 * wistful: its first long note is the major seventh of the chord.
 *
 * The harmony goes F major seventh, G, A minor seventh, D minor seventh, and
 * the second time round ends on G to E minor so it falls back to F. Until the
 * whole band is playing every chord is suspended (`suspendUntilFull`), so the
 * last musician to join is the one who lets it resolve.
 *
 * Line-up: bass, kick and the robot first (a root, a pulse and the tune), then
 * the hats, so the first act already sounds like a record starting.
 */

import type { Score } from '../orchestra/score.types';
import { STATION_ROOM } from './rooms';
import { held, line, struck } from './shared';
import { GRANNY_THEME, GRANNY_THEME_LIGHT, GRANNY_THEME_THIRD_ABOVE } from './theme';

/** The second voice waits out the first half, then sings a third above the robot. */
const LEAD_HARMONY = ['.', '.', '.', '.', ...GRANNY_THEME_THIRD_ABOVE.slice(4)];

/** How far the band dips under each kick, and how fast it comes back: the pump. */
const PUMP = { seats: ['kick', 'floor'], depth: 0.45, attackMs: 4, releaseMs: 170 } as const;
/** A dotted-eighth echo on the voice and the sparkle. */
const ECHO = { steps: 3, feedback: 0.35, mix: 0.22, seats: ['robot', 'bells', 'zaps'] } as const;
const SHIMMER = { depthMs: 3, rateHz: 0.6, mix: 0.25 } as const;
/** Nearly shut with two musicians playing, wide open with the whole band. */
const SURFACING = { closedHz: 420, openHz: 18000 } as const;

export const SPACE_SCORE: Score = {
  id: 'space',
  bpm: 124,
  tonic: 'A',
  mode: 'minor',
  chords: ['Fmaj7', 'G', 'Am7', 'Dm7', 'Fmaj7', 'Am7', 'Dm7', 'G Em7'],
  swing: 0,
  suspendUntilFull: true,
  fx: { duck: PUMP, delay: ECHO, chorus: SHIMMER, fullness: SURFACING },

  bed: [
    line('syn_pad', 57, 0.14, ['a+c - - - - - - -'], true),
    { ...line('syn_kick_909', 0, 0.3, ['x . . . x . . .']), id: 'floor' },
    line('shaker', 0, 0.12, ['. x? . x?']),
  ],

  seats: [
    struck('bass', 'Synth Bass', 'syn_bass_saw', 33, 0.9, ["z . z' . z . z' z"], {
      icon: 'keytar',
      light: ['z . . .'],
      ornament: line('syn_bass_sub', 33, 0.4, ['z - - - - - - -'], true),
      sprayFloor: 45,
    }),
    struck('kick', 'Drum Machine', 'syn_kick_909', 0, 1.0, ['x x x x'], {
      icon: 'drum_machine',
      light: ['x x x x'],
      spray: 'syn_tom',
    }),
    held('robot', 'Robot Singer', 'syn_robot', 57, 0.85, GRANNY_THEME, {
      icon: 'robot_singer',
      light: GRANNY_THEME_LIGHT,
    }),
    struck('hats', 'Hi-hats', 'syn_hat', 0, 0.55, ['x? x? x x? x? x? x x? x? x? x x? x? x? x x?'], {
      icon: 'cymbal',
      light: ['. x . x . x . x'],
      with: [line('syn_hat_open', 0, 0.5, ['. . x . . . x . . . x . . . x .'])],
    }),
    held('pad', 'Synthesiser', 'syn_pad', 57, 0.55, ['a+b+c - - - - - - -'], {
      icon: 'synthesiser',
      light: ['a+c - - -'],
    }),
    struck('clap', 'Handclaps', 'syn_clap', 0, 0.8, ['. x . x'], {
      icon: 'clappers',
      light: ['. x . x'],
      with: [line('syn_snare', 0, 0.35, ['. x . x'])],
    }),
    struck('arp', 'Sequencer', 'syn_pluck', 69, 0.55, ['a c b d c b a c b d c b a c b d'], {
      icon: 'synthesiser',
      light: ['a . c . b . d .'],
    }),
    struck(
      'stabs',
      'Electric Piano',
      'syn_keys_fm',
      57,
      0.6,
      ['. . a+b+c . . a+b+c . . . . a+b+c . . a+b+c . .'],
      { icon: 'electric_piano', light: ['. a+b+c . a+b+c'] },
    ),
    held(
      'strings',
      'Disco Strings',
      'violin_sus',
      69,
      0.5,
      ['c - - - d - c -', 'c - - - - - b -'],
      {
        light: ['c -'],
      },
    ),
    struck('cowbell', 'Cowbell', 'syn_cowbell', 0, 0.45, ['. x . . . x . x'], {
      light: ['. x . x'],
    }),
    held('lead', 'Keytar', 'syn_lead_saw', 69, 0.6, LEAD_HARMONY, {
      icon: 'keytar',
      light: ['.', '.', '.', '.', '7 -', "5' -", "1' -", "4' -"],
    }),
    struck('bells', 'Star Bells', 'syn_bell_fm', 81, 0.45, ['c . . . . . a .', '. . d . . . . .'], {
      icon: 'glockenspiel',
      light: ['c . . .', '.'],
    }),
    struck('clav', 'Clavinet', 'clav', 57, 0.5, ['r . r? . . r . r? r . . r? . r . .'], {
      light: ['r . . .'],
    }),
    held('choir', 'Space Choir', 'syn_vox_aah', 60, 0.45, ['c - - - - - - -', 'b - - - - - - -'], {
      icon: 'robot_singer',
      light: ['c -'],
    }),
    struck(
      'toms',
      'Electric Toms',
      'syn_tom',
      45,
      0.6,
      ['.', '.', '.', ". . . . . . . . . . r' r' f f r r"],
      { icon: 'tom_toms', light: ['.', '.', '.', '. . . r'] },
    ),
    struck('zaps', 'Lasers', 'syn_zap', 0, 0.4, ['.', 'x . . . . . . .', '.', '. . . . x . . .'], {
      icon: 'turntable',
      light: ['.', 'x . . .', '.', '.'],
    }),
    struck('shaker', 'Shaker', 'shaker', 0, 0.45, ['x? x x? x x? x x? x'], {
      light: ['. x . x'],
    }),
    held(
      'theremin',
      'Theremin',
      'syn_theremin',
      69,
      0.5,
      [
        "5 - - - - - 1' -",
        '7 - - - - - - -',
        "3' - - - - - 2' -",
        "1' - - - - - - -",
        "3' - - - - - 5' -",
        "3' - - - - - - -",
        "4' - - - 3' - - -",
        "2' - - - - - - -",
      ],
      { icon: 'theremin', light: ['5 -', '7 -', "3' -", "1' -", "3' -", "3' -", "4' -", "2' -"] },
    ),
  ],

  lineup: [
    'bass',
    'kick',
    'robot',
    'hats',
    'pad',
    'clap',
    'arp',
    'stabs',
    'strings',
    'cowbell',
    'lead',
    'bells',
    'clav',
    'choir',
    'toms',
    'zaps',
    'shaker',
    'theremin',
  ],

  // The last third: the sequencer doubles, the bass never stops, and a riser sweeps into every fourth bar.
  finale: [
    line('syn_pluck', 81, 0.35, ['d c a c d c a c d b a b d b a b']),
    line('syn_bass_saw', 33, 0.5, ["z z' z z' z z' z z'"]),
    line('syn_riser', 0, 0.3, ['.', '.', '.', 'x - - - - - - -'], true),
  ],
  // The drop: the keytar shouts the first notes of the theme in octaves over the full machine.
  frenzy: [
    line('syn_lead_saw', 69, 0.5, ["5 . 5 3 . 3 5 . 5 1' . 1' 5 . 5 ."]),
    line('syn_snare', 0, 0.4, ['. . . . x . . . . . . . x . x x']),
    { ...line('syn_kick_909', 0, 0.85, ['x x x x']), id: 'floor' },
    line('syn_bass_saw', 33, 0.55, ["z z' z z' z z' z z'"]),
    line('syn_pad', 57, 0.3, ['a+b+c+d - - - - - - -'], true),
    line('syn_hat_open', 0, 0.3, ['. x . x . x . x']),
    line('syn_zap', 0, 0.25, ['x . . . . . . .']),
  ],

  // A metal station, crisp and a little ringing; its own machines play the set pieces.
  room: STATION_ROOM,
  palette: {
    instruments: {
      roll: 'syn_tom',
      swell: 'syn_riser',
      crash: 'crash',
      ting: 'syn_hat',
      boom: 'syn_kick_808',
      thump: 'syn_kick_909',
      bass: 'syn_bass_saw',
      sustain: 'syn_pad',
      pad: 'syn_pad',
      lead: 'syn_lead_saw',
      pluck: 'syn_pluck',
      chime: 'syn_bell_fm',
      tap: 'syn_keys_fm',
      knock: 'syn_cowbell',
    },
  },
};
