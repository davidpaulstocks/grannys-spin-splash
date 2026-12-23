/**
 * The floating words' glyphs, drawn ahead in the warm-up (`words/WordFace.ts`): the coin pops and
 * chain numbers in their colours, and the letters of the words a hit throws, a few characters a job,
 * so the first "+24" or "Splat!" of a session swaps pictures instead of drawing them in the hit's frame.
 */

import type Phaser from 'phaser';

import { bakeGlyphs } from '../../../ui/GlyphRow';
import { juiceWordSets } from '../juice/juiceWarm';
import { REACTION_WORDS } from '../reactions.data';
import { COMEBACK_WORDS } from '../splash.data';
import { WORD_STROKE, WORD_TIER } from '../words/WordFace';
import type { WarmJob } from './warmQueue';
import { chunk, uniqueChars } from './wordWarmRules';

// The compact big numbers ("+12.4K", "+3.4M", "+1.2B") and thousands separators too (hitpay/hitPayRules.ts).
const DIGITS = '+x0123456789,.KMB';
/** The characters each colour of floating word needs first: pops and chain counts, then the hit words. */
const WORD_SETS: readonly (readonly [string, string])[] = [
  ['#F5F2E8', DIGITS],
  ['#FFC93C', DIGITS + 'PERFCTBULSY!'],
  ['#FF6BA8', DIGITS],
  ['#7FD9A8', [...Object.values(REACTION_WORDS).flat(), ...COMEBACK_WORDS].join('')],
];
/** Characters baked in one warm-up job (a slow phone takes about a millisecond a character). */
const PER_JOB = 6;

/** The warm-up jobs that draw the floating words' glyphs. */
export function wordGlyphJobs(scene: Phaser.Scene): WarmJob[] {
  return [...WORD_SETS, ...juiceWordSets()].flatMap(([colour, text]) =>
    chunk(uniqueChars(text), PER_JOB).map((chars) => ({
      name: `word glyphs ${chars}`,
      run: () => bakeGlyphs(scene, WORD_TIER, colour, WORD_STROKE, chars),
    })),
  );
}
