/**
 * The win and the wheel as pure rules (no Phaser, unit-tested; docs/WIN_AND_WHEEL_PLAN_2026-12-31.md):
 * which beat a time falls in, what a press does there, what a charge changes, what a slow phone or a
 * reduced-motion player sees, the flash budget, and which words the banner may show in play.
 */

import {
  CHARGE,
  FIRST_TIMES,
  FLASH,
  LATER_TIMES,
  LITE_BELOW_FPS,
  PARTICLE_CAP,
  PLAY_BANNERS,
  PRESS,
  type RewardTimes,
} from './reward.data';

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

export const timesFor = (first: boolean): RewardTimes => (first ? FIRST_TIMES : LATER_TIMES);

/** The beats, in order. `arrive` is only what is left of the wheel's arrival once the Big Win's tail is over. */
export type RewardBeat = 'win' | 'arrive' | 'ready' | 'spin' | 'pop' | 'fuse' | 'flight' | 'done';

/** What the player's own presses made of the sequence (left out: untouched). */
export interface RewardActual {
  /** When the wheel was up, on the sequence's clock (a hurried Big Win: `hurriedWheelUpAt`). */
  readonly wheelUpMs?: number;
  /** How long the wheel waited before the pull was let go. */
  readonly readyMs?: number;
  /** How long the spin ran. */
  readonly spinMs?: number;
  /** How long the fuse ran before the claim. */
  readonly fuseMs?: number;
  readonly flightMs?: number;
}

export interface BeatWindow {
  readonly beat: RewardBeat;
  readonly fromMs: number;
  readonly toMs: number;
}

/** Every beat's window on the sequence's clock. */
export function beatWindows(first: boolean, a: RewardActual = {}): BeatWindow[] {
  const t = timesFor(first);
  const up = a.wheelUpMs ?? t.wheelUpMs;
  const lengths: [RewardBeat, number][] = [
    ['win', Math.min(t.winMs, up)],
    ['arrive', Math.max(0, up - t.winMs)],
    ['ready', a.readyMs ?? t.readyMs],
    ['spin', a.spinMs ?? t.spinMs],
    ['pop', t.popMs],
    ['fuse', a.fuseMs ?? t.fuseMs],
    ['flight', a.flightMs ?? t.flightMs],
  ];
  let at = 0;
  return lengths.map(([beat, ms]) => ({ beat, fromMs: at, toMs: (at += ms) }));
}

/** From the killing blow to the next world's first frame. */
export function totalMs(first: boolean, a: RewardActual = {}): number {
  return beatWindows(first, a).at(-1)?.toMs ?? 0;
}

/** The beat at `tMs`, how far into it, and that as a share. */
export function beatAt(
  tMs: number,
  first: boolean,
  a: RewardActual = {},
): { beat: RewardBeat; intoMs: number; k: number } {
  const w = beatWindows(first, a).find((b) => tMs < b.toMs);
  if (!w) return { beat: 'done', intoMs: tMs - totalMs(first, a), k: 1 };
  const intoMs = Math.max(0, tMs - w.fromMs);
  return { beat: w.beat, intoMs, k: intoMs / (w.toMs - w.fromMs) };
}

/** What a press does: `hurryWin` lands the prizes at once, `pull` starts the pull, `landWheel` runs the last easing, `claim` ends the fuse, `hurryFlight` shortens the flight. */
export type PressAct = 'nothing' | 'hurryWin' | 'pull' | 'landWheel' | 'claim' | 'hurryFlight';

/** The press ladder: a press (pointer down, Space or Enter) `intoMs` into `beat`. Hurrying twice is the caller's to ignore. */
export function pressAct(beat: RewardBeat, intoMs: number): PressAct {
  switch (beat) {
    case 'win':
      return intoMs < PRESS.winGuardMs ? 'nothing' : 'hurryWin';
    case 'ready':
      return 'pull';
    case 'spin':
      return intoMs < PRESS.spinGuardMs ? 'nothing' : 'landWheel';
    case 'fuse':
      return 'claim';
    case 'flight':
      return 'hurryFlight';
    default:
      return 'nothing';
  }
}

/** When the wheel is up after a press at `pressMs` hurried the Big Win (never later than untouched). */
export function hurriedWheelUpAt(pressMs: number, first: boolean): number {
  return Math.min(pressMs + PRESS.hurriedWheelUpMs, timesFor(first).wheelUpMs);
}

/** The charge of a press held `heldMs`: a plain tap or click has the self-pull's. */
export function chargeOf(heldMs: number): number {
  return heldMs < CHARGE.tapMs ? CHARGE.tap : clamp01(heldMs / CHARGE.fullMs);
}

export interface SpinLook {
  readonly turns: number;
  readonly spinMs: number;
  /** Pegs throw sparks and the crowd says "ooh". */
  readonly sparks: boolean;
}

/** What `charge` (0 to 1) makes of the spin. It is never given the result, and cannot change it. */
export function spinLook(charge: number, first: boolean, reduced = false): SpinLook {
  const c = clamp01(charge);
  const later =
    c < CHARGE.tap
      ? lerp(CHARGE.slowestMs, LATER_TIMES.spinMs, c / CHARGE.tap)
      : lerp(LATER_TIMES.spinMs, CHARGE.longestMs, (c - CHARGE.tap) / (1 - CHARGE.tap));
  return {
    turns: reduced ? CHARGE.reducedTurns : Math.round(lerp(CHARGE.minTurns, CHARGE.maxTurns, c)),
    // A first spin is longer by the same amount at every charge.
    spinMs: Math.round(later + timesFor(first).spinMs - LATER_TIMES.spinMs),
    sparks: !reduced && c >= CHARGE.sparksFrom,
  };
}

/** How the sequence is drawn for this player. */
export interface RewardMode {
  /** The lite wheel: one card that flips, no arc. */
  readonly lite: boolean;
  readonly reduced: boolean;
  readonly confetti: boolean;
  /** The jet over the map, a cross-fade (reduced motion), or straight into the card (lite). */
  readonly flight: 'map' | 'fade' | 'none';
  /** Hit-stop, shake and slow motion. */
  readonly jolts: boolean;
  readonly buzz: boolean;
  readonly particles: number;
}

/** `fps`: the average of the world just played (0 when not known); `light`: `lightFx()`; `reduced`: `prefers-reduced-motion`. */
export function liteFor(fps: number, light: boolean, reduced: boolean): RewardMode {
  const lite = light || (fps > 0 && fps < LITE_BELOW_FPS);
  return {
    lite,
    reduced,
    confetti: !lite && !reduced,
    flight: reduced ? 'fade' : lite ? 'none' : 'map',
    jolts: !reduced,
    buzz: !reduced,
    particles: lite ? PARTICLE_CAP.light : PARTICLE_CAP.full,
  };
}

/** Whether a full-screen flash may play when `shown` have played since the killing blow. */
export const flashAllowed = (shown: number): boolean => shown < FLASH.perSequence;

/** Whether the screen's brightness may change at `atMs`, given when it changed before. */
export function brightnessAllowed(changesMs: readonly number[], atMs: number): boolean {
  const recent = changesMs.filter((c) => c <= atMs && atMs - c < FLASH.windowMs).length;
  return recent + 1 < FLASH.changesUnder;
}

/** Whether the big banner may show `text` between a world's first wave and its Big Win. `villain` is his name as the banner writes it ('BOSS!' for a world with none). Empty text clears the banner and is always allowed. */
export function bannerAllowedInPlay(text: string, villain: string | null = null): boolean {
  const said = text.trim().toUpperCase();
  return said === '' || PLAY_BANNERS.includes(said) || said === villain?.trim().toUpperCase();
}
