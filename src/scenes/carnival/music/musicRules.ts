/**
 * The Carnival's music rules (pure, unit-tested): how many musicians a world seats, what the music is doing,
 * how loud and how bright the band is for how much of it plays, and where a splash's size moves its register.
 * The band's layers are `layerRules.ts`; the player's tune `themeRules.ts`.
 */

import { BRIGHT } from './build.data';
import { BAND_TRIM, BOSS_PHASE_SHARES, LOW_POWER_BAND, RESERVED_SHARE, SPLAT } from './music.data';

/** How many musicians a world seats in all, and how many of them play before the end (the rest are held back for the burst). */
export interface SeatPlan {
  readonly total: number;
  readonly cap: number;
}

/** The plan for a band of `lineup` musicians; a handheld plays at most ten. */
export function seatPlan(lineup: number, lowPower: boolean): SeatPlan {
  const total = Math.max(1, lowPower ? Math.min(lineup, LOW_POWER_BAND) : lineup);
  const reserved = Math.max(1, Math.round(total * RESERVED_SHARE));
  return { total, cap: Math.max(1, total - reserved) };
}

/** Whether the boss fight is in its last phase (all of the band, the finale lines). */
export function bossLastPhase(healthShare: number): boolean {
  return healthShare <= BOSS_PHASE_SHARES[1];
}

/** What the music is doing at the moment (read from the waves and the boss). */
export type MusicMode = 'play' | 'calm' | 'boss' | 'burst';

/** The band's level for `playing` of `cap` seats: quieter while the band is small, a step down under the boss's drums, full at the burst. */
export function bandTrim(playing: number, cap: number, mode: MusicMode): number {
  if (mode === 'burst') return 1;
  const level = BAND_TRIM.floor + BAND_TRIM.span * Math.min(1, playing / Math.max(1, cap));
  return mode === 'boss' ? level * BAND_TRIM.boss : level;
}

/**
 * How far the band's tone has opened, 0 to 1: bright from the start (a phone's speaker plays little but the
 * middle) and brighter as more of it plays, kept under the finale's mark in play; the boss's last phase is the
 * finale, the burst wide open.
 */
export function roundProgress(
  mode: MusicMode,
  mask: readonly boolean[],
  total: number,
  bossShare: number,
): number {
  if (mode === 'burst') return 1;
  if (mode === 'boss' && bossLastPhase(bossShare)) return 0.75;
  const playing = mask.filter(Boolean).length;
  return Math.min(BRIGHT.top, BRIGHT.floor + BRIGHT.span * (playing / Math.max(1, total)));
}

/** How far a thing's size moves its register, in semitones: big things sound lower. */
export function sizeShift(size: number): number {
  if (size >= SPLAT.bigPx) return SPLAT.bigShift;
  if (size <= SPLAT.smallPx) return SPLAT.smallShift;
  return 0;
}
