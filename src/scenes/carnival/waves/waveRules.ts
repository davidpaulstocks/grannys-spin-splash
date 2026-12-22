/** The rules of the five waves (pure, unit-tested): which theme stands in which wave, how many things it throws, what a clear pays, which padlock it lights. */

import { LOCK_ROUND_SCALE, LOCK_THRESHOLDS } from '../arc.data';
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
    out.push(waveTheme(slot[k] ?? 'stampede'));
  });
  return out;
}

/** The theme of wave `inRound` (1 to 5) of lap `round` in `placeId`. */
export function themeFor(placeId: string, inRound: number, round: number): WaveTheme {
  const seq = themeSequence(placeId, round);
  return seq[Math.min(seq.length, Math.max(1, inRound)) - 1] ?? waveTheme('stampede');
}

/** The theme after this one, or null after the last wave of the lap (the boss comes next). */
export function nextThemeFor(placeId: string, inRound: number, round: number): WaveTheme | null {
  return inRound >= WAVES_PER_ROUND ? null : themeFor(placeId, inRound + 1, round);
}

/** How many things wave `inRound` throws (the lead counts as one). */
export function quotaFor(inRound: number, round: number, theme: WaveTheme): number {
  const base = WAVE_QUOTA[Math.min(WAVE_QUOTA.length, Math.max(1, inRound)) - 1] ?? 8;
  return Math.max(3, Math.round(base * theme.quotaScale) + round * QUOTA_PER_ROUND);
}

/** The wave's speed multiplier from its theme and the gentle first wave. */
export function themedSpeed(inRound: number, round: number, theme: WaveTheme): number {
  return theme.speedScale * (inRound === 1 && round === 0 ? GENTLE_SPEED : 1);
}

export type Stars = 1 | 2 | 3;

/** One to three stars: three for every one hit with none gone, two for most, one otherwise. */
export function clearStars(hit: number, escaped: number, quota: number): Stars {
  if (quota > 0 && escaped === 0 && hit >= quota) return 3;
  return quota > 0 && hit / quota >= CLEAR_PAY.twoStarShare ? 2 : 1;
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
export function gateLockProgress(progress: number, round: number, cleared: number): number {
  const scale = 1 + LOCK_ROUND_SCALE * round;
  let p = progress;
  LOCK_AFTER_WAVE.forEach((wave, i) => {
    const mark = (LOCK_THRESHOLDS[i] ?? Infinity) * scale;
    if (cleared < wave) p = Math.min(p, mark - 0.001);
    else p = Math.max(p, mark);
  });
  return p;
}

/** The wave of this lap that just cleared lights padlock n (0 or 1), or -1. */
export function lockLitByClear(inRound: number): number {
  return LOCK_AFTER_WAVE.indexOf(inRound);
}

/** The def drawn at slot `i` of a theme's row: its kinds in turn, the lead (the big one) in the middle. */
export function rowDef(theme: WaveTheme, i: number, count: number): string {
  if (theme.lead && i === Math.floor(count / 2)) return theme.lead;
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
