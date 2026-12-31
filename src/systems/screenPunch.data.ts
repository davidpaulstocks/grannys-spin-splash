/**
 * The screen punch's numbers (docs/COMBAT_FEEL_2026-12-30.md, U5, U6, U13 and the table of section 5.1).
 * Lengths are css px, times real ms, shares 0 to 1.
 */

import { SCREEN_FLASH_GAP_MS } from './screenFlashGate';

/** The kill switch; `?punch=0` in a test link does the same for one page load. */
export const PUNCH_ON = true;

export type PunchKind =
  | 'hit'
  | 'kill'
  | 'bullseye'
  | 'bossBody'
  | 'bossWeak'
  | 'bossHeart'
  | 'bossBig'
  | 'bossLast';

export interface ZoomSpec {
  /** How far in: 0.03 is 3%. */
  readonly by: number;
  readonly inMs: number;
  readonly holdMs: number;
  readonly outMs: number;
}

export interface FlashSpec {
  /** Its width as a share of the picture's short side; 0 covers the whole screen. */
  readonly size: number;
  readonly peak: number;
  readonly ms: number;
}

export interface PunchSpec {
  readonly kickPx: number;
  readonly kickMs: number;
  readonly flash: FlashSpec;
  /** How much everything but the hit darkens; 0 leaves the scene as it is. */
  readonly dim: number;
  readonly zoom?: ZoomSpec;
}

export const PUNCHES: Readonly<Record<PunchKind, PunchSpec>> = {
  hit: { kickPx: 4.5, kickMs: 100, flash: { size: 0.44, peak: 0.66, ms: 80 }, dim: 0 },
  kill: { kickPx: 5, kickMs: 120, flash: { size: 0.5, peak: 0.7, ms: 80 }, dim: 0.12 },
  bullseye: { kickPx: 8, kickMs: 140, flash: { size: 0.58, peak: 0.75, ms: 90 }, dim: 0.12 },
  bossBody: { kickPx: 5, kickMs: 120, flash: { size: 0.4, peak: 0.45, ms: 80 }, dim: 0 },
  bossWeak: {
    kickPx: 9,
    kickMs: 150,
    flash: { size: 0.56, peak: 0.65, ms: 90 },
    dim: 0,
    zoom: { by: 0.03, inMs: 50, holdMs: 40, outMs: 180 },
  },
  bossHeart: { kickPx: 9, kickMs: 150, flash: { size: 0.64, peak: 0.7, ms: 90 }, dim: 0.25 },
  // Every hit on the Garden's scarecrow (`carnival/scarebig/`).
  bossBig: {
    kickPx: 13,
    kickMs: 160,
    flash: { size: 0.85, peak: 0.8, ms: 110 },
    dim: 0.25,
    zoom: { by: 0.05, inMs: 50, holdMs: 80, outMs: 220 },
  },
  bossLast: {
    kickPx: 14,
    kickMs: 160,
    flash: { size: 0, peak: 0.85, ms: 100 },
    dim: 0.25,
    zoom: { by: 0.07, inMs: 90, holdMs: 240, outMs: 400 },
  },
};

/** The kick's course: out at once, held a frame, a small swing back, still. `at` is a share of its time. */
export const KICK_COURSE: readonly { readonly at: number; readonly k: number }[] = [
  { at: 0, k: 0 },
  { at: 0.12, k: 1 },
  { at: 0.3, k: 1 },
  { at: 0.72, k: -0.22 },
  { at: 1, k: 0 },
];

export const PUNCH = {
  /** Kicks that overlap add up to no more than this many times the strongest of them. */
  sumOver: 1.35,
  /** And never to more than this, px: the largest single kick. */
  maxPx: 14,
  /** Zooms that overlap add up to no more than this. */
  maxZoom: 0.08,
  /** A little more overscan than the sum asks for, px, so rounding never shows the page. */
  sparePx: 0.75,
  /** The gap between the plan's keyframes at the finest, ms, and the most keyframes in one plan. */
  sampleMs: 8,
  maxFrames: 60,
} as const;

export const FLASH_LIMIT = {
  /** A second small flash this soon after the last is left out: the first one is still bright. */
  smallGapMs: 60,
  /** No whole-screen flash within this of the last. */
  screenGapMs: SCREEN_FLASH_GAP_MS,
  /** With reduced motion asked for a flash is this share as bright, and none covers the screen. */
  reduced: 0.5,
  /** A flash is at its peak for this share of its time, then fades. */
  peakShare: 0.4,
} as const;

export const DIM = {
  holdMs: 120,
  edgeMs: 24,
  /** Kills closer together than this hold the dim down between them instead of blinking it. */
  streakMs: 500,
  /** The dim comes down at most once in this long, which keeps it under three changes a second. */
  startGapMs: 1000,
} as const;

/** The layers' own size in css px (index.html's `.punch`); everything larger is their transform. */
export const LAYER_PX = 256;
