/**
 * What the `simple` arm keeps on screen (pure, unit-tested; docs/CARNIVAL_VERB_DESIGN.md "Simplicity
 * audit"). The game is one verb and one goal: a floating word survives only if it is a number, the
 * one celebration word is FREE!, and a wave runs straight into the next with no ceremony between.
 */

import { WAVE_BEATS } from '../waves/waveThemes.data';
import { WASH } from '../waves/waveWash.data';

/** A coin pop or a chain count: '+12', '-30', 'x7'. Everything else that floats is an English word. */
const NUMBER = /^[+\-x]\d[\d,]*(\.\d)?[KMBT]?$/;
/**
 * The one word that survives: FREE!, the celebration of the goal reached. PERFECT!, BOSS DOWN! and
 * "It got away!" went too (the owner, 2026-12-22: all of the design's cuts): a villain falling off
 * the stage and a cage still locked are pictures, and nothing here needs reading to be played.
 */
/** LEVEL n stays (docs/UPLIFT_2026-12-25.md package 2): a level-up is the player's own milestone, a number is all it says. */
const KEPT_BANNERS = /^(FREE|LEVEL \d)/;

/** Whether a floating word still shows when the screen is kept simple. */
export function keepWord(text: string): boolean {
  return NUMBER.test(text);
}

/** Whether a big banner still shows; the empty text (which clears a banner) always passes. */
export function keepBanner(text: string): boolean {
  return text === '' || KEPT_BANNERS.test(text);
}

/** The beats between two waves, ms. */
export interface FlowBeats {
  readonly introHoldMs: number;
  readonly clearMs: number;
  readonly breatherMs: number;
  readonly teaseMs: number;
}

/** Today's ceremony: a stamp, a breather, a tease and a held intro (about four seconds with nothing to splash). */
export const CEREMONY_BEATS: FlowBeats = {
  introHoldMs: WAVE_BEATS.introHoldMs,
  clearMs: WAVE_BEATS.clearMs,
  breatherMs: WAVE_BEATS.breatherMs,
  teaseMs: WAVE_BEATS.teaseMs,
};

/** Kept simple: the leftovers are washed away, the wall stands empty for a beat and the next wave begins (no stamp, no tease). */
export const FLOWING_BEATS: FlowBeats = {
  introHoldMs: 0,
  clearMs: WASH.sweepMs + 150,
  breatherMs: WASH.freshStartMs,
  teaseMs: 0,
};

/** The beats a wave uses. */
export function flowBeats(simple: boolean): FlowBeats {
  return simple ? FLOWING_BEATS : CEREMONY_BEATS;
}

/** The longest the wall may stand with nothing to splash between two waves, ms (the beats plus the settle before a clear). */
export function gapBetweenWaves(beats: FlowBeats): number {
  return WAVE_BEATS.settleMs + beats.clearMs + beats.breatherMs + beats.teaseMs + beats.introHoldMs;
}
