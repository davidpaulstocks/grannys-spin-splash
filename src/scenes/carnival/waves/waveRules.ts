/** The rules of the five waves (pure, unit-tested): which theme stands in which wave, how many things it throws, what a clear pays, which padlock it lights. */

import { LOCK_ROUND_SCALE } from '../arc.data';
import { lockMarks } from '../gardenlen/lockMarks';
import { WAVES_PER_ROUND } from '../carnival.data';
import {
  CLEAR_PAY,
  GENTLE_SPEED,
  LOCK_AFTER_WAVE,
  QUOTA_PER_ROUND,
  WAVE_QUOTA,
  WAVE_SLOTS,
  waveTheme,
  type WaveTheme,
} from './waveThemes.data';
import { themeForPlace } from './placeCastTargets';
import { calmNow, calmSpeed, pick } from '../calm/calmRules';
import { CALM_WAVES } from '../calm/calm.data';
import { nextSlot, paceFor } from './placePace';

/** A small stable number from a place's id, so each place shuffles the slots its own way. */
export function placeSeed(placeId: string): number {
  let h = 17;
  for (let i = 0; i < placeId.length; i++) h = (Math.imul(h, 31) + placeId.charCodeAt(i)) >>> 0;
  return h;
}

/** The five themes of lap `round` (0-based) in `placeId`: never the same theme twice running. */
export function themeSequence(placeId: string, round: number): WaveTheme[] {
  const seed = placeSeed(placeId) + round * 7;
  const out: WaveTheme[] = [];
  WAVE_SLOTS.forEach((slot, i) => {
    let k = (seed + i * 3) % slot.length;
    const prev = out[i - 1]?.id;
    if (slot[k] === prev) k = (k + 1) % slot.length;
    out.push(themeForPlace(waveTheme(slot[k] ?? 'stampede'), placeId));
  });
  return out;
}

/** The theme of wave `inRound` (1 to 5) of lap `round` in `placeId`. */
export function themeFor(placeId: string, inRound: number, round: number): WaveTheme {
  const seq = themeSequence(placeId, round);
  return seq[Math.min(seq.length, Math.max(1, inRound)) - 1] ?? waveTheme('stampede');
}

/** The theme after this one, or null after the last wave the place plays in a lap (the boss comes next). */
export function nextThemeFor(placeId: string, inRound: number, round: number): WaveTheme | null {
  const next = inRound >= WAVES_PER_ROUND ? null : nextSlot(placeId, inRound);
  return next === null ? null : themeFor(placeId, next, round);
}

/** How many things wave `inRound` throws (the lead counts as one); `scale` is the world's pace (`placePace`). */
export function quotaFor(inRound: number, round: number, theme: WaveTheme, scale = 1): number {
  const base = WAVE_QUOTA[Math.min(WAVE_QUOTA.length, Math.max(1, inRound)) - 1] ?? 8;
  return Math.max(3, Math.round(base * theme.quotaScale * scale) + round * QUOTA_PER_ROUND);
}

/** The wave's speed multiplier from its theme and the gentle first wave. */
export function themedSpeed(inRound: number, round: number, theme: WaveTheme): number {
  if (calmNow()) return theme.speedScale * calmSpeed(inRound);
  return theme.speedScale * (inRound === 1 && round === 0 ? GENTLE_SPEED : 1);
}

export type Stars = 1 | 2 | 3;

/** One to three stars: three for every one hit with none gone, two for most, one otherwise. */
export function clearStars(hit: number, escaped: number, quota: number): Stars {
  const spare = pick(0, CALM_WAVES.threeStarGone);
  if (quota > 0 && escaped <= spare && hit >= quota - spare) return 3;
  const two = pick(CLEAR_PAY.twoStarShare, CALM_WAVES.twoStarShare);
  return quota > 0 && hit / quota >= two ? 2 : 1;
}

/** The gold a clear pays: more for a later wave, more for more stars. */
export function clearGold(inRound: number, stars: Stars): number {
  const m =
    stars === 3 ? CLEAR_PAY.threeStars : stars === 2 ? CLEAR_PAY.twoStars : CLEAR_PAY.oneStar;
  return Math.round(CLEAR_PAY.baseGold * (1 + CLEAR_PAY.perWave * (inRound - 1)) * m);
}

/**
 * The padlock progress, held back until the wave that lights each padlock has been cleared (and
 * lifted to its mark the moment it has). A lock therefore lights at a wave's clear, never in the
 * middle of the shooting, so cracking it feels like the wave's prize.
 */
export function gateLockProgress(
  progress: number,
  round: number,
  cleared: number,
  lockAfter: readonly number[] = LOCK_AFTER_WAVE,
): number {
  const marks = lockMarks();
  if (!marks.gateByWaves) return progress;
  const scale = 1 + LOCK_ROUND_SCALE * round;
  let p = progress;
  lockAfter.forEach((wave, i) => {
    const mark = (marks.thresholds[i] ?? Infinity) * scale;
    if (cleared < wave) p = Math.min(p, mark - 0.001);
    else p = Math.max(p, mark);
  });
  return p;
}

/** The wave of this lap that just cleared lights padlock n (0 or 1), or -1. */
export function lockLitByClear(inRound: number, placeId?: string): number {
  return (placeId ? paceFor(placeId).lockAfter : LOCK_AFTER_WAVE).indexOf(inRound);
}

/** The def drawn at slot `i` of a theme's row: its kinds in turn, the big one (its lead, or the wave's featured set piece) in the middle. */
export function rowDef(theme: WaveTheme, i: number, count: number): string {
  const big = theme.lead ?? theme.star;
  if (big && i === Math.floor(count / 2)) return big;
  return theme.pool[i % theme.pool.length] ?? theme.icon;
}

/** What slot `i` of `quota` shows, with `hit` splashed and `escaped` gone. */
export function slotState(
  i: number,
  quota: number,
  hit: number,
  escaped: number,
): 'pending' | 'hit' | 'ghost' {
  if (i < hit) return 'hit';
  return i >= quota - escaped ? 'ghost' : 'pending';
}

/**
 * Whether the chain's quiet clock waits: true while the game itself gives nothing to shoot (a wave's
 * clear, breather, tease and held intro, the calm before the boss and the boss's entrance).
 */
export function chainHeld(
  director: 'waves' | 'calm' | 'boss' | 'results',
  beat: string,
  bossState: string | undefined,
): boolean {
  if (director === 'calm') return true;
  if (director === 'boss') return bossState === 'intro';
  return director === 'waves' && beat !== 'run';
}

/** What a wave's end says: a clear when it was earned; a wave the clock ended with nothing splashed is only over. */
export function clearWord(
  reason: 'quota' | 'time' | undefined,
  hit: number,
): { text: string; earned: boolean } {
  return reason === 'time' && hit <= 0
    ? { text: 'WAVE OVER!', earned: false }
    : { text: 'WAVE CLEAR!', earned: true };
}
