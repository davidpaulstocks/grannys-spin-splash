/**
 * Mountains: an Alpine polka in C major at 126 beats a minute, in four felt
 * in two: oom-pah, oom-pah, a tuba on beats one and three and the accordion's
 * chord on two and four, with a snare playing the two-step between.
 *
 * The harmony is the polka's three chords in two-bar phrases: C, G seventh and
 * F, with the G seventh turning the phrase round at the end. The tuba walks
 * root then fifth (oom), the accordion's left hand answers on the off-beat
 * (pah). So the accordion seat is two things at once: barely spinning it
 * plays only the pah, and at full speed the right hand adds the tune.
 *
 * The tune is always there. The accordion plays Granny's theme, all eight
 * bars, ending on the home note; a yodeller breaks the last note of every
 * phrase (the voice sings the note the accordion is holding, then flips up a
 * sixth or an octave), the clarinets sing it a third above and the piccolo an
 * octave up in the second half. Everything else keeps out of its way: tuba and
 * bass drum on the beats, the accordion's left hand and a trumpet on the
 * off-beats, one snare with the two-step, an alphorn holding open notes, and a
 * voice on the far side of the valley echoing the yodel a bar late. Tuned
 * cowbells (a glockenspiel) clonk where they like.
 *
 * The filter over the band opens as the meadow fills.
 */

import type { Score } from '../orchestra/score.types';
import { MEADOW_ROOM } from './rooms';
import { line } from './shared';
import { MOUNTAINS_SEATS } from './mountains.parts';

/** The meadow opens as the band fills. */
const MEADOW_AIR = { closedHz: 900, openHz: 16000 } as const;
/** An echo off the far side of the valley: about a second. */
const VALLEY_ECHO = {
  steps: 8,
  feedback: 0.3,
  mix: 0.18,
  seats: ['yodel', 'echo', 'alphorn'],
} as const;

export const MOUNTAINS_SCORE: Score = {
  id: 'mountains',
  bpm: 126,
  tonic: 'C',
  mode: 'major',
  chords: ['C', 'C G7', 'C', 'G7', 'C', 'F C', 'G7', 'G7 C'],
  swing: 0,
  // Levelled against the Garden's band by offline render.
  trim: 1.35,
  fx: { delay: VALLEY_ECHO, fullness: MEADOW_AIR },

  bed: [
    line('horn_sus', 36, 0.1, ['r+f - - - - - - -'], true),
    line('bass_drum', 0, 0.2, ['x . . . x . . .']),
    line('sleighbells', 0, 0.08, ['. . x? . . . x? .']),
  ],

  seats: MOUNTAINS_SEATS,

  lineup: [
    'tuba',
    'accordion',
    'clarinet',
    'yodel',
    'snare',
    'bassdrum',
    'alphorn',
    'trombone',
    'cowbells',
    'zither',
    'trumpet',
    'guitar',
    'tambourine',
    'fiddle',
    'piccolo',
    'echo',
    'clap',
    'sleigh',
  ],

  // The last third: a faster oom-pah, the tuba on every half beat and the accordion running up to each bar.
  finale: [
    line('tuba_stac', 36, 0.45, ['z . z . z . z .']),
    line('syn_accordion', 60, 0.3, ['a . c . a . c .']),
    line('snare', 0, 0.35, ['x x? x x? x x? x x?']),
  ],
  // The hall-of-the-mountain finish: the yodel leaps over the whole band, the trumpets call and the drums gallop.
  frenzy: [
    line('syn_vox_ooh', 60, 0.5, ["1 5 3' 5' 3' 5 1 5"]),
    line('trumpet_stac', 62, 0.55, ['r . . . f . o .', 'o . f . r . . .']),
    line('bass_drum', 0, 0.8, ['x . x . x . x .']),
    line('snare', 0, 0.4, ['x x x x x x x x x x x x x! x! x! x!']),
    line('horn_sus', 48, 0.45, ["1 - - - 5 - 1' -"], true),
    line('glock', 79, 0.3, ['a c b d a c b d']),
  ],

  // A mountain meadow, wide open, with a clean echo off the peaks; the village band plays the set pieces.
  room: MEADOW_ROOM,
  palette: {
    instruments: {
      roll: 'snare_roll',
      swell: 'cymbal_swell',
      crash: 'cymbal_crash',
      shimmer: 'sleighbells',
      ting: 'triangle',
      boom: 'bass_drum',
      thump: 'bass_drum',
      bass: 'tuba_stac',
      sustain: 'syn_accordion',
      pad: 'syn_accordion',
      lead: 'syn_accordion',
      pluck: 'harp',
      chime: 'glock',
      tap: 'glock',
      knock: 'clarinet_stac',
    },
  },
};
