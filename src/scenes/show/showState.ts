/**
 * What a running show is doing, in one plain object the scene and its helpers share: the phase,
 * the act, the act clock (the water bar), and whether Poki has been told gameplay is live. Starting and stopping
 * Poki's gameplay goes through here so that two starts or two stops can never follow each other.
 */

import * as poki from '../../poki';
import type { ClimaxBeat } from './climax/climaxRules';

/** Where the show is: playing an act, the splash wave between acts, the finale's Frenzy, the Big Finish, winding down after drying out, or the end card. */
export type ShowPhase = 'play' | 'wave' | 'frenzy' | 'finish' | 'dried' | 'card';

export interface ShowState {
  phase: ShowPhase;
  /** GO has happened. */
  started: boolean;
  /** Poki has been told gameplay is live (and not yet that it stopped). */
  live: boolean;
  /** Whether it was live when the scene was paused, so resuming restores it. */
  wasLive: boolean;
  /** The scene is on its way somewhere else. */
  leaving: boolean;
  /** The act being played, 0-based, and how many are complete. */
  act: number;
  actsDone: number;
  /** Milliseconds into the act being played. */
  actMs: number;
  firstShow: boolean;
  /** The Grand Finale: a celebration that cannot dry out, with no visitors and no Dry-lings. */
  celebration: boolean;
  /** The HUD counter's number: this show's haul only, from 0. */
  shownCoins: number;
  /** Milliseconds since the place dried out. */
  dryMs: number;
  /** How far the act being played is from won, 0 to 1 (rises while the band plays, falls slowly when it does not). */
  progress: number;
  /** The scene time of the last full-band bonus, or -Infinity. */
  lastBonusAt: number;
  /** True once the show has dried out, and once its Encore has been used (one a show). */
  driedOut: boolean;
  encoreUsed: boolean;
  /** The act clock, which the water bar shows: milliseconds left in the act being played, its limit, and the limits' scale (1.5 in a first show, 1.25 when eased). Infinity: no clock. */
  timeLeftMs: number;
  limitMs: number;
  timeScale: number;
  /** The star fills this many times as fast as the plain rate: quick in the first places of the journey, slow in the last (`journeyRamp`). */
  fillScale: number;
  /** The journey ramp's share of `fillScale`, before the blaster's (so the dev tools can try other blasters). */
  rampFill: number;
  /** The time the clock waits at (the first show's floor), ms, or 0. */
  floorMs: number;
  /** The whole second last ticked in the act's last seconds. */
  lastSecond: number;
  /** The coins of this show already put in the save (the end card banks them once; an Encore resumes the show). */
  bankedCoins: number;
  /** The in-play "next blaster affordable" cue has played this show (once a show). */
  affordCued: boolean;
}

/** A show about to begin. */
export function newShowState(): ShowState {
  return {
    phase: 'play',
    started: false,
    live: false,
    wasLive: false,
    leaving: false,
    act: 0,
    actsDone: 0,
    actMs: 0,
    firstShow: false,
    celebration: false,
    shownCoins: 0,
    dryMs: 0,
    progress: 0,
    lastBonusAt: -Infinity,
    driedOut: false,
    encoreUsed: false,
    bankedCoins: 0,
    affordCued: false,
    timeLeftMs: Infinity,
    limitMs: Infinity,
    timeScale: 1,
    rampFill: 1,
    fillScale: 1,
    floorMs: 0,
    lastSecond: -1,
  };
}

/** True while the water is live and blasts count: after GO, in an act, a wave or the finale's Frenzy. */
export function isPlaying(state: ShowState): boolean {
  return state.started && ['play', 'wave', 'frenzy'].includes(state.phase);
}

/** Tells Poki gameplay has begun, once. */
export function startPlay(state: { live: boolean }): void {
  if (state.live) return;
  state.live = true;
  poki.gameplayStart();
}

/** Tells Poki gameplay has stopped, once, and only if it had begun. */
export function stopPlay(state: { live: boolean }): void {
  if (!state.live) return;
  state.live = false;
  poki.gameplayStop();
}

/** What `debugState` reports. */
export interface ShowDebugState {
  readonly phase: ShowPhase;
  /** Which beat of a padlock moment or the climax is playing. */
  readonly climax: ClimaxBeat;
  readonly act: number;
  readonly actsDone: number;
  /** The water bar's share, 0 to 1 (the act's time left over its limit). */
  readonly water: number;
  readonly mean: number;
  readonly onStage: number;
  readonly coins: number;
  readonly started: boolean;
  readonly bloom: boolean;
  /** The act's progress toward a win, 0 to 1. */
  readonly progress: number;
  /** Each musician on stage: seat, instrument, gesture, charge (0 to 1). */
  readonly musicians: readonly {
    readonly seat: number;
    readonly instrument: string;
    readonly gesture: string;
    readonly charge: number;
  }[];
  readonly combo: number;
  /** The visitors on stage, by id. */
  readonly visitors: readonly string[];
  readonly encoreUsed: boolean;
  /** Seconds left on the act clock (Infinity when there is no clock), and its limit. */
  readonly timeLeft: number;
  readonly timeLimit: number;
  /** The Dry-lings on stage, and whether Sir Blowdry has been soaked away. */
  readonly drylings: readonly {
    readonly kind: string;
    readonly x: number;
    readonly y: number;
    readonly health: number;
  }[];
  readonly bossDefeated: boolean;
  /** What each harmful creature on stage holds of the show's coins, and what has been lost for good. */
  readonly menaces: readonly { readonly kind: string; readonly held: number }[];
  readonly menaceLost: number;
  /** The bandleader beside the stage: whether its colour is all back, how much of the sketch still shows, and where it stands. */
  readonly leader: {
    readonly freed: boolean;
    readonly sketchAlpha: number;
    /** Whether it is still locked in its cage, and how many padlocks are still on. */
    readonly caged: boolean;
    readonly padlocks: number;
    readonly x: number;
    readonly footY: number;
    readonly height: number;
  } | null;
}
