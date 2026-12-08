/**
 * What a running show is doing, in one plain object the scene and its helpers share: the phase,
 * the act, the wetness, and whether Poki has been told gameplay is live. Starting and stopping
 * Poki's gameplay goes through here so that two starts or two stops can never follow each other.
 */

import * as poki from '../../poki';
import { WETNESS_START } from './showRules';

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
  /** Milliseconds into the act being played (the sun gets hotter). */
  actMs: number;
  wetness: number;
  drainScale: number;
  firstShow: boolean;
  /** The Grand Finale: a celebration that cannot dry out, with no visitors and no Dry-lings. */
  celebration: boolean;
  /** The saved coins when the show began, and the number the bank shows (it never drops). */
  bank: number;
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
  /** The coins of this show already put in the save (the end card banks them once; an Encore resumes the show). */
  bankedCoins: number;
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
    wetness: WETNESS_START,
    drainScale: 1,
    firstShow: false,
    celebration: false,
    bank: 0,
    shownCoins: 0,
    dryMs: 0,
    progress: 0,
    lastBonusAt: -Infinity,
    driedOut: false,
    encoreUsed: false,
    bankedCoins: 0,
  };
}

/** True while the water is live and blasts count: after GO, in an act, a wave or the finale's Frenzy. */
export function isPlaying(state: ShowState): boolean {
  return state.started && ['play', 'wave', 'frenzy'].includes(state.phase);
}

/** Tells Poki gameplay has begun, once. */
export function startPlay(state: ShowState): void {
  if (state.live) return;
  state.live = true;
  poki.gameplayStart();
}

/** Tells Poki gameplay has stopped, once, and only if it had begun. */
export function stopPlay(state: ShowState): void {
  if (!state.live) return;
  state.live = false;
  poki.gameplayStop();
}

/** What `debugState` reports. */
export interface ShowDebugState {
  readonly phase: ShowPhase;
  readonly act: number;
  readonly actsDone: number;
  readonly wetness: number;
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
  /** The Dry-lings on stage, and whether Sir Blowdry has been soaked away. */
  readonly drylings: readonly {
    readonly kind: string;
    readonly x: number;
    readonly y: number;
    readonly health: number;
  }[];
  readonly bossDefeated: boolean;
  /** The bandleader beside the stage: whether its colour is all back, how much of the sketch still shows, and where it stands. */
  readonly leader: {
    readonly freed: boolean;
    readonly sketchAlpha: number;
    readonly x: number;
    readonly footY: number;
    readonly height: number;
  } | null;
}
